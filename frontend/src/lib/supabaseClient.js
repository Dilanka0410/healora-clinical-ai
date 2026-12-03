import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://oddrwhdqmzeruouezudm.supabase.co';
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const hasValidConfig =
  Boolean(supabaseUrl && supabaseAnonKey) &&
  /^https?:\/\//i.test(supabaseUrl) &&
  supabaseAnonKey !== 'your-supabase-anon-key';

let initializedClient = null;
if (hasValidConfig) {
  try {
    initializedClient = createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    console.error('[Supabase] Failed to initialize client:', err);
    initializedClient = null;
  }
} else if (!supabaseAnonKey) {
  console.error(
    '[Supabase] VITE_SUPABASE_ANON_KEY is missing. Direct frontend Supabase persistence is disabled.'
  );
}

export const isSupabaseConfigured = Boolean(initializedClient);
export const supabase = initializedClient;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

/**
 * Resolve the currently logged-in Supabase user's ID, checking Supabase Auth first
 * and falling back to the active app session user's ID or email.
 */
export async function resolveActiveSupabaseUserId(fallbackUser = null) {
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data?.user?.id) {
        return data.user.id;
      }
    } catch {
      // Ignore auth lookup errors when using custom session IDs
    }
  }
  const fallbackId = fallbackUser?.id || fallbackUser?.email || null;
  return typeof fallbackId === 'string' && fallbackId.trim() ? fallbackId.trim() : null;
}

/**
 * Insert a completed prediction record directly into the Supabase `scans` table.
 */
export async function saveScanToSupabase({
  user,
  predictionData,
  scanCode = null,
  originalImageUrl = null,
  clinicalNotes = '',
  age = 45,
  sex = 'unknown',
  loc = 'unknown',
  duration = 'Less than 1 month',
  isEvolving = false,
  isBleeding = false,
  isItchy = false,
}) {
  if (!supabase || !predictionData?.prediction) {
    return { saved: false, record: null, error: null };
  }

  const userId = (await resolveActiveSupabaseUserId(user)) || 'guest';
  const pred = predictionData.prediction;
  const probabilities = Array.isArray(predictionData.class_probabilities)
    ? predictionData.class_probabilities
    : [];
  const abcdeFlags = Array.isArray(predictionData.clinical_red_flags)
    ? predictionData.clinical_red_flags
    : [];
  const gradcamImage =
    predictionData.gradcam_image_url || predictionData.heatmap_overlay || null;
  const origImage = predictionData.original_image_url || originalImageUrl || null;
  const resolvedScanCode =
    scanCode ||
    predictionData.scan_code ||
    `HLR-${Date.now().toString(36).toUpperCase()}`;

  const trimmedNotes = (clinicalNotes || '').trim();
  const autoNotes = [
    loc ? `Site: ${loc}` : null,
    duration ? `Duration: ${duration}` : null,
    age !== undefined && age !== null ? `Age: ${age}` : null,
    sex ? `Sex: ${sex}` : null,
  ]
    .filter(Boolean)
    .join(', ');
  const summaryText = trimmedNotes || autoNotes || '';
  const createdAt = new Date().toISOString();
  const confScore = Number(pred.confidence ?? 0);
  const topDiagnosis = pred.diagnosis || pred.code || 'Unknown';
  const riskValue = pred.risk_level || 'Low (Benign)';

  const frontendRecord = {
    user_id: userId,
    predicted_class: topDiagnosis,
    confidence: confScore,
    probabilities,
    risk_level: riskValue,
    abcde_flags: abcdeFlags,
    gradcam_image: gradcamImage,
    clinical_notes: summaryText,
    created_at: createdAt,
  };

  const backendRecord = {
    user_id: userId,
    scan_code: resolvedScanCode,
    anatomical_site: String(loc || 'unknown'),
    duration: String(duration || 'Less than 1 month'),
    symptoms: {
      age: Number(age ?? 45),
      sex: String(sex || 'unknown'),
      isEvolving: Boolean(isEvolving),
      isBleeding: Boolean(isBleeding),
      isItchy: Boolean(isItchy),
      code: String(pred.code || 'nv'),
      class_probabilities: probabilities.slice(0, 5),
    },
    original_image_url: origImage,
    gradcam_image_url: gradcamImage,
    top_condition: topDiagnosis,
    confidence_score: confScore,
    risk_tier: riskValue,
    abcde_flags: abcdeFlags,
    clinical_summary: summaryText,
    created_at: createdAt,
  };

  const unifiedRecord = { ...backendRecord, ...frontendRecord };

  const tryInsert = async (payload) => {
    const { data, error } = await supabase
      .from('scans')
      .insert([payload])
      .select()
      .single();
    return { data, error };
  };

  try {
    let { data, error } = await tryInsert(unifiedRecord);

    // Retry with narrower schema subsets if table has only frontend or only backend columns
    if (error && (error.code === 'PGRST204' || /column/i.test(error.message || ''))) {
      console.error('[Supabase] Unified scans insert schema mismatch, retrying frontend subset:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      ({ data, error } = await tryInsert(frontendRecord));

      if (error && (error.code === 'PGRST204' || /column/i.test(error.message || ''))) {
        console.error('[Supabase] Frontend scans subset mismatch, retrying backend subset:', {
          message: error.message,
          code: error.code,
        });
        ({ data, error } = await tryInsert(backendRecord));
      }
    }

    if (error) {
      console.error('[Supabase] Failed to insert into scans:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      return { saved: false, record: null, error: error.message };
    }

    return { saved: true, record: data, error: null };
  } catch (err) {
    console.error('[Supabase] Exception inserting into scans:', err);
    return { saved: false, record: null, error: err?.message || 'Insert failed' };
  }
}

/**
 * Fetch scan history rows directly from Supabase `scans` table.
 */
export async function fetchUserScansFromSupabase(
  fallbackUser = null,
  { includeAll = false } = {}
) {
  if (!supabase) {
    return { rows: null, error: null };
  }

  const userId = await resolveActiveSupabaseUserId(fallbackUser);
  if (!includeAll && !userId) {
    return { rows: null, error: null };
  }

  try {
    let query = supabase
      .from('scans')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (!includeAll && userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[Supabase] Failed to fetch from scans:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      return { rows: null, error: error.message };
    }

    return { rows: Array.isArray(data) ? data : [], error: null };
  } catch (err) {
    console.error('[Supabase] Exception fetching from scans:', err);
    return { rows: null, error: err?.message || 'Fetch failed' };
  }
}

/**
 * Delete a scan record from Supabase `scans` table with structured error logging.
 */
export async function deleteScanFromSupabase(scanId) {
  if (!supabase || !isValidUuid(scanId)) {
    return { deleted: false, error: null };
  }

  try {
    const { error } = await supabase
      .from('scans')
      .delete()
      .eq('id', scanId);

    if (error) {
      console.error('[Supabase] Failed to delete from scans:', {
        scanId,
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      return { deleted: false, error: error.message };
    }

    return { deleted: true, error: null };
  } catch (err) {
    console.error('[Supabase] Exception deleting from scans:', err);
    return { deleted: false, error: err?.message || 'Delete failed' };
  }
}

/**
 * Normalize a Supabase `scans` row (supporting both direct frontend schema
 * and legacy backend columns) into the UI's scan history entry shape.
 */
export function normalizeSupabaseScanRow(row, userEmail = 'guest') {
  const symptoms = row?.symptoms && typeof row.symptoms === 'object' ? row.symptoms : {};
  const probabilities = Array.isArray(row?.probabilities)
    ? row.probabilities
    : Array.isArray(symptoms.class_probabilities)
      ? symptoms.class_probabilities
      : [];
  const abcdeFlags = Array.isArray(row?.abcde_flags) ? row.abcde_flags : [];
  const createdRaw = row?.created_at || '';
  const createdMs = createdRaw ? new Date(createdRaw).getTime() : Date.now();
  const formattedTimestamp = createdRaw
    ? Number.isNaN(createdMs)
      ? String(createdRaw).replace('T', ' ').slice(0, 19)
      : new Date(createdMs).toLocaleString()
    : '';

  const predictedClass = row?.predicted_class || row?.top_condition || 'Skin Lesion Assessment';
  const topCode =
    symptoms.code ||
    probabilities[0]?.code ||
    (typeof predictedClass === 'string' && predictedClass.length <= 5
      ? predictedClass.toLowerCase()
      : 'nv');
  const gradcamImage = row?.gradcam_image || row?.gradcam_image_url || null;
  const clinicalNotes = row?.clinical_notes || row?.clinical_summary || '';

  return {
    id: row?.id,
    scanId: row?.id,
    userId: row?.user_id,
    refId: row?.scan_code || row?.id,
    scan_code: row?.scan_code || row?.id,
    date: createdRaw ? String(createdRaw).slice(0, 10) : '',
    formattedTimestamp,
    timestamp: Number.isNaN(createdMs) ? Date.now() : createdMs,
    createdAt: createdRaw,
    age: symptoms.age ?? 45,
    sex: symptoms.sex || 'unknown',
    loc: row?.anatomical_site || 'unknown',
    duration: row?.duration || 'Less than 1 month',
    symptoms: {
      isEvolving: Boolean(symptoms.isEvolving),
      isBleeding: Boolean(symptoms.isBleeding),
      isItchy: Boolean(symptoms.isItchy),
    },
    userEmail,
    diagnosis: predictedClass,
    code: topCode,
    confidence: Number(row?.confidence ?? row?.confidence_score ?? 0),
    risk: row?.risk_level || row?.risk_tier || 'Low (Benign)',
    clinicalRedFlags: abcdeFlags,
    classProbabilities: probabilities,
    clinicalNotes,
    clinicalSummary: clinicalNotes,
    clinicianAudit: row?.clinician_audit || symptoms?.clinician_audit || null,
    originalImageUrl: row?.original_image_url || null,
    gradcamImageUrl: gradcamImage,
    imagePreview: row?.original_image_url || gradcamImage,
    heatmapOverlay: gradcamImage,
  };
}

/**
 * Extract ONLY a raw uploaded lesion image URL/data-URI (never a Grad-CAM heatmap overlay).
 */
export function getRawScanImageUrl(scan) {
  if (!scan) return null;
  const heatmapSet = new Set(
    [
      scan.gradcamImageUrl,
      scan.gradcam_image_url,
      scan.gradcam_image,
      scan.heatmapOverlay,
      scan.heatmap_overlay,
    ]
      .filter((v) => typeof v === 'string' && v.trim())
      .map((v) => v.trim())
  );

  const candidates = [
    scan.rawImageUrl,
    scan.originalImageUrl,
    scan.original_image_url,
    scan.imagePreview,
  ];

  for (const cand of candidates) {
    if (typeof cand === 'string' && cand.trim() && !heatmapSet.has(cand.trim())) {
      return cand.trim();
    }
  }
  return null;
}

/**
 * Compute model malignant risk probability (mel + bcc + akiec sum, 0..100%)
 * from class probabilities, or return null if unrecorded.
 */
export function computeScanRiskScore(scan) {
  if (!scan) return null;
  const probs = Array.isArray(scan.classProbabilities)
    ? scan.classProbabilities
    : Array.isArray(scan.class_probabilities)
      ? scan.class_probabilities
      : Array.isArray(scan.probabilities)
        ? scan.probabilities
        : [];

  if (probs.length > 0) {
    const malignantCodes = new Set(['mel', 'bcc', 'akiec']);
    const hasMalignantEntries = probs.some((item) =>
      malignantCodes.has(String(item?.code || '').toLowerCase())
    );
    if (hasMalignantEntries || probs.length >= 3) {
      const sum = probs.reduce((acc, item) => {
        const code = String(item?.code || '').toLowerCase();
        return malignantCodes.has(code) ? acc + Number(item?.probability ?? 0) : acc;
      }, 0);
      return Number(Math.min(100, Math.max(0, sum)).toFixed(1));
    }
  }

  const conf = Number(scan.confidence ?? scan.confidence_score);
  if (!Number.isFinite(conf) || conf <= 0) return null;

  const topCode = String(scan.code || '').toLowerCase();
  const riskStr = String(scan.risk || scan.risk_level || scan.risk_tier || '');
  if (['mel', 'bcc', 'akiec'].includes(topCode) || /high|critical|malignant/i.test(riskStr)) {
    return Number(Math.min(100, Math.max(0, conf)).toFixed(1));
  }
  return Number(Math.min(100, Math.max(0, 100 - conf)).toFixed(1));
}

/**
 * Deterministic risk tier mapping matching backend/main.py MALIGNANCY_OVERRIDE_THRESHOLD (0.45):
 * >= 45.0% combined malignant probability -> High Risk
 * 25.0%..44.9% borderline elevated risk  -> Moderate Risk
 * < 25.0%                                -> Low Risk
 */
export function computeConsistentRiskTier(riskScore) {
  if (riskScore === null || riskScore === undefined || !Number.isFinite(Number(riskScore))) {
    return 'Unknown';
  }
  const score = Number(riskScore);
  if (score >= 45.0) return 'High Risk';
  if (score >= 25.0) return 'Moderate Risk';
  return 'Low Risk';
}

/**
 * Fetch real previous scans for the same patient/lesion directly from Supabase
 * (excluding the current scan ID/code and stripping Grad-CAM heatmap images).
 */
export async function fetchPriorScansForComparison({
  fallbackUser = null,
  currentScanId = null,
  currentScanCode = null,
  anatomicalSite = null,
  includeAll = false,
} = {}) {
  if (!supabase) {
    return { priors: [], error: null };
  }

  const userId = await resolveActiveSupabaseUserId(fallbackUser);
  if (!includeAll && !userId) {
    return { priors: [], error: null };
  }

  try {
    let query = supabase
      .from('scans')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (!includeAll && userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;
    if (error) {
      console.error('[Supabase] Failed to fetch prior scans for comparison:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      return { priors: [], error: error.message };
    }

    const normalizedSite = String(anatomicalSite || '').trim().toLowerCase();
    const excludeId = currentScanId ? String(currentScanId).trim() : null;
    const excludeCode = currentScanCode ? String(currentScanCode).trim() : null;

    const userEmail = fallbackUser?.email || 'guest';
    const priors = (Array.isArray(data) ? data : [])
      .map((row) => {
        const norm = normalizeSupabaseScanRow(row, userEmail);
        const rawImageUrl = getRawScanImageUrl({
          ...norm,
          original_image_url: row?.original_image_url,
          gradcam_image_url: row?.gradcam_image_url,
          gradcam_image: row?.gradcam_image,
        });
        return {
          ...norm,
          rawImageUrl,
          imagePreview: rawImageUrl,
          riskScore: computeScanRiskScore(norm),
        };
      })
      .filter((item) => {
        if (excludeId && String(item.id || '') === excludeId) return false;
        if (excludeCode && String(item.scan_code || item.refId || '') === excludeCode) return false;
        if (
          normalizedSite &&
          normalizedSite !== 'unknown' &&
          item.loc &&
          String(item.loc).trim().toLowerCase() !== 'unknown' &&
          String(item.loc).trim().toLowerCase() !== normalizedSite
        ) {
          return false;
        }
        return true;
      });

    return { priors, error: null };
  } catch (err) {
    console.error('[Supabase] Exception fetching prior scans for comparison:', err);
    return { priors: [], error: err?.message || 'Fetch failed' };
  }
}

/**
 * Log a Medical Officer triage audit decision ("Agree" or "Disagree - Override")
 * directly onto an existing Supabase `scans` row with schema-resilient fallbacks.
 */
export async function updateScanClinicianAudit({
  scanId = null,
  scanCode = null,
  fallbackUser = null,
  decision,
  decisionLabel,
  reviewerName = '',
  existingNotes = '',
  existingSymptoms = null,
}) {
  const reviewedAt = new Date().toISOString();
  const cleanReviewer =
    (reviewerName || '').trim() ||
    fallbackUser?.name ||
    fallbackUser?.email ||
    'Medical Officer';

  const auditMetadata = {
    decision,
    label: decisionLabel,
    reviewer: cleanReviewer,
    reviewed_at: reviewedAt,
  };

  if (!supabase) {
    return { updated: false, record: null, audit: auditMetadata, error: 'Supabase not configured' };
  }

  const useUuid = isValidUuid(scanId);
  const cleanCode = typeof scanCode === 'string' && scanCode.trim() ? scanCode.trim() : null;
  if (!useUuid && !cleanCode) {
    return { updated: false, record: null, audit: auditMetadata, error: 'Missing scan identifier' };
  }

  const auditStamp = `[Medical Officer Audit: ${decisionLabel} by ${cleanReviewer} at ${reviewedAt}]`;
  const cleanedBaseNotes = (existingNotes || '')
    .split('\n')
    .filter((line) => !line.trim().startsWith('[Medical Officer Audit:'))
    .join('\n')
    .trim();
  const combinedNotes = cleanedBaseNotes ? `${cleanedBaseNotes}\n${auditStamp}` : auditStamp;

  const baseSymptoms =
    existingSymptoms && typeof existingSymptoms === 'object' ? existingSymptoms : {};
  const mergedSymptoms = {
    ...baseSymptoms,
    clinician_audit: auditMetadata,
  };

  const fullPayload = {
    clinician_audit: auditMetadata,
    clinician_decision: decisionLabel,
    clinical_notes: combinedNotes,
    clinical_summary: combinedNotes,
    symptoms: mergedSymptoms,
  };

  const standardPayload = {
    clinical_notes: combinedNotes,
    clinical_summary: combinedNotes,
    symptoms: mergedSymptoms,
  };

  const minimalPayload = {
    clinical_notes: combinedNotes,
  };

  const runUpdate = async (payload) => {
    let query = supabase.from('scans').update(payload);
    query = useUuid ? query.eq('id', scanId.trim()) : query.eq('scan_code', cleanCode);
    const { data, error } = await query.select();
    return { data, error };
  };

  try {
    let { data, error } = await runUpdate(fullPayload);

    if (error && (error.code === 'PGRST204' || /column/i.test(error.message || ''))) {
      ({ data, error } = await runUpdate(standardPayload));
      if (error && (error.code === 'PGRST204' || /column/i.test(error.message || ''))) {
        ({ data, error } = await runUpdate(minimalPayload));
      }
    }

    if (error) {
      console.error('[Supabase] Failed to update clinician audit on scans:', {
        scanId,
        scanCode: cleanCode,
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      return { updated: false, record: null, audit: auditMetadata, error: error.message };
    }

    const updatedRow = Array.isArray(data) && data.length > 0 ? data[0] : null;
    if (!updatedRow) {
      console.error('[Supabase] Clinician audit update matched 0 rows:', {
        scanId,
        scanCode: cleanCode,
      });
      return {
        updated: false,
        record: null,
        audit: auditMetadata,
        error: 'Scan audit row not matched or blocked by RLS policy.',
      };
    }

    return { updated: true, record: updatedRow, audit: auditMetadata, error: null };
  } catch (err) {
    console.error('[Supabase] Exception updating clinician audit on scans:', err);
    return {
      updated: false,
      record: null,
      audit: auditMetadata,
      error: err?.message || 'Audit update failed',
    };
  }
}
