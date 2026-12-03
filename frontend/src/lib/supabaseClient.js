import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const hasValidConfig =
  Boolean(supabaseUrl && supabaseAnonKey) &&
  /^https?:\/\//i.test(supabaseUrl) &&
  !supabaseUrl.includes('your-project-ref') &&
  supabaseAnonKey !== 'your-supabase-anon-key';

let initializedClient = null;
if (hasValidConfig) {
  try {
    initializedClient = createClient(supabaseUrl, supabaseAnonKey);
  } catch {
    initializedClient = null;
  }
}

export const isSupabaseConfigured = Boolean(initializedClient);
export const supabase = initializedClient;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

/**
 * Resolve the currently logged-in Supabase user's ID, checking Supabase Auth first
 * and falling back to the active app session user's ID.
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
  clinicalNotes = '',
  age,
  sex,
  loc,
  duration,
}) {
  if (!supabase || !predictionData?.prediction) {
    return { saved: false, record: null, error: null };
  }

  const userId = await resolveActiveSupabaseUserId(user);
  if (!userId) {
    console.warn('[Supabase] Skipped scans insert: no logged-in user_id or email available.');
    return { saved: false, record: null, error: 'Missing user_id' };
  }

  const pred = predictionData.prediction;
  const probabilities = Array.isArray(predictionData.class_probabilities)
    ? predictionData.class_probabilities
    : [];
  const abcdeFlags = Array.isArray(predictionData.clinical_red_flags)
    ? predictionData.clinical_red_flags
    : [];
  const gradcamImage =
    predictionData.gradcam_image_url || predictionData.heatmap_overlay || null;

  const trimmedNotes = (clinicalNotes || '').trim();
  const autoNotes = [
    loc ? `Site: ${loc}` : null,
    duration ? `Duration: ${duration}` : null,
    age !== undefined && age !== null ? `Age: ${age}` : null,
    sex ? `Sex: ${sex}` : null,
  ]
    .filter(Boolean)
    .join(', ');

  const scanRecord = {
    user_id: userId,
    predicted_class: pred.diagnosis || pred.code || 'Unknown',
    confidence: Number(pred.confidence ?? 0),
    probabilities,
    risk_level: pred.risk_level || 'Low (Benign)',
    abcde_flags: abcdeFlags,
    gradcam_image: gradcamImage,
    clinical_notes: trimmedNotes || autoNotes || '',
    created_at: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from('scans')
      .insert([scanRecord])
      .select()
      .single();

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
 * Fetch scan history rows for a user directly from Supabase `scans` table.
 */
export async function fetchUserScansFromSupabase(fallbackUser = null) {
  if (!supabase) {
    return { rows: null, error: null };
  }

  const userId = await resolveActiveSupabaseUserId(fallbackUser);
  if (!userId) {
    return { rows: null, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('scans')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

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
    originalImageUrl: row?.original_image_url || null,
    gradcamImageUrl: gradcamImage,
    imagePreview: row?.original_image_url || gradcamImage,
    heatmapOverlay: gradcamImage,
  };
}
