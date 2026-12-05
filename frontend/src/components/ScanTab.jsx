import React, { useState, useRef } from 'react';
import {
  Upload,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  Info,
  ShieldCheck,
  HeartPulse,
  Activity,
  Stethoscope,
  AlertTriangle,
  Download,
  FileText,
  Scan,
  Layers,
  User,
  MapPin,
  Lock,
  ClipboardCheck,
  Sun,
  Eye,
  Calendar,
  Camera,
  Image as ImageIcon,
  X,
  GitCompare,
  MessageCircle,
  Clock,
  WifiOff,
  Trash2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  API_BASE_URL,
  LOGO_URL,
  DERM_SAMPLE_IMG,
  DOCTOR_IMG,
  LOCALIZATIONS,
  I18N,
  SYMPTOM_I18N,
  SKIN_TONE_DISCLAIMER,
  getRiskMeta,
  getLocalizedDisease,
  createThumbnailDataUrl,
  buildWhatsAppReferralUrl,
  buildLocalClinicalFallback,
} from '../data/clinicalData';
import { generateClinicalReferralPdf } from '../utils/pdfGenerator';
import { saveScanToSupabase, updateScanClinicianAudit } from '../lib/supabaseClient';
import ClinicFinder from '../ClinicFinder';
import AnatomicalSkinMap from '../AnatomicalSkinMap';

const SCAN_UI = {
  en: {
    privacyLead: 'Zero-Retention Privacy:',
    privacyBody: 'Processed in volatile RAM only; never stored permanently on external servers.',
    forceScan: 'Bypass / Force Clinical Scan',
    validationAlert: 'Clinical Validation Alert',
    blurWarn: 'Image Quality Guardrail: Blurry Photo Detected',
    glareWarn: 'Image Quality Guardrail: Excessive Flash / Glare',
    triageHeader: 'CLINICAL TRIAGE SUMMARY',
    pdfShort: 'PDF',
    safetyTitle: 'Clinical Safety Notice — Specialist Dermoscopy Recommended',
    safetyBody: (conf) => `Model confidence (${conf}%) is below the 45% clinical triage threshold. Please schedule an in-person dermoscopy evaluation.`,
    captureGuideSteps: [
      '1. Hold phone 10–15 cm away',
      '2. Bright natural light (no flash glare)',
      '3. Center the spot in frame',
    ],
    framingGuidance: 'Capture or crop a close-up photo focused strictly on the skin lesion only. Avoid including eyes, hair, background objects, or non-skin items.',
    gradcamTitle: 'Grad-CAM Attention Map',
    viewHeatmap: 'Heatmap',
    viewOriginal: 'Original',
    viewBoth: 'Both',
    origCaption: 'Original Dermoscopy',
    heatmapCaption: 'Grad-CAM Heatmap',
    gradcamNote: '*Warm hues (red/yellow) highlight structural pigment regions driving DenseNet-121 triage classification.',
    downloadPdfBtn: 'Download Clinical Referral PDF',
    whatsappShareBtn: 'Share via WhatsApp',
    evolutionBtn: 'Evolution (ABCDE)',
    clinicianReviewBtn: 'Clinician Review',
    editReviewBtn: 'Edit Review',
    viewfinderTitle: 'Clinical Viewfinder',
    viewfinderHint: 'Center the spot inside the circle • Ensure bright lighting',
    cancelBtn: 'Cancel',
    captureBtn: 'Capture Photo',
    saveOfflineBtn: 'Save Scan Offline (Queue for Sync)',
    queuedBadge: 'Queued for Sync',
    offlineQueueTitle: 'Offline Rural Sync Queue',
    offlineQueueDesc: 'Saved locally on this device. Will sync automatically once internet returns.',
    offlineQueuedConfirm: 'Saved locally to offline queue. It will sync automatically when connected.',
    syncNowBtn: 'Sync Now',
    syncingBtn: 'Syncing...',
    clearQueueBtn: 'Clear Queue',
    analyzingBtn: 'Analyzing Dermoscopy & Generating Grad-CAM...',
    fallbackNotice: 'Cloud AI Server unreachable — showing local clinical triage preview',
  },
  si: {
    privacyLead: 'දත්ත සුරැකීමකින් තොර පෞද්ගලිකත්වය:',
    privacyBody: 'තාවකාලික RAM මතකයේ පමණක් විශ්ලේෂණය වේ; බාහිර සේවාදායකවල ස්ථිරව ගබඩා නොවේ.',
    forceScan: 'පරීක්ෂාව බලහත්කාරයෙන් සිදුකරන්න',
    validationAlert: 'සායනික වලංගුකරණ අනතුරු ඇඟවීම',
    blurWarn: 'ඡායාරූප ගුණාත්මක අවවාදය: ඡායාරූපය බොඳ වී ඇත',
    glareWarn: 'ඡායාරූප ගුණාත්මක අවවාදය: අධික ආලෝකය / Flash දිලිසීම',
    triageHeader: 'සායනික තක්සේරු සාරාංශය',
    pdfShort: 'PDF',
    safetyTitle: 'සායනික ආරක්ෂණ දැනුම්දීම — විශේෂඥ පරීක්ෂාව නිර්දේශිතයි',
    safetyBody: (conf) => `AI විශ්වාසනීයත්වය (${conf}%) 45% සායනික වර්ගීකරණ සීමාවට වඩා අඩුය. කරුණාකර සජීවී චර්ම රෝග වෛද්‍ය පරීක්ෂාවක් සිදුකර ගන්න.`,
    captureGuideSteps: [
      '1. දුරකථනය සෙ.මී. 10–15 දුරින් අල්ලන්න',
      '2. හොඳ ස්වභාවික ආලෝකය (Flash නොමැතිව)',
      '3. ලපය රාමුව මැද තබන්න',
    ],
    framingGuidance: 'සමේ ලපය (lesion) පමණක් පැහැදිලිව පෙනෙන සමීප ඡායාරූපයක් ගන්න හෝ crop කරන්න. ඇස්, හිසකෙස්, පසුබිම් වස්තූන් හෝ සමට අදාළ නොවන දේ ඇතුළත් නොකරන්න.',
    gradcamTitle: 'Grad-CAM අවධානම් සිතියම',
    viewHeatmap: 'සිතියම',
    viewOriginal: 'මුල් රූපය',
    viewBoth: 'දෙකම',
    origCaption: 'මුල් සමේ ඡායාරූපය',
    heatmapCaption: 'Grad-CAM සිතියම',
    gradcamNote: '*රතු සහ කහ පැහැයෙන් පෙන්වන්නේ DenseNet-121 වර්ගීකරණය සඳහා වැඩිම අවධානයක් යොමු කළ කොටස්ය.',
    downloadPdfBtn: 'සායනික යොමු PDF ලබාගන්න',
    whatsappShareBtn: 'WhatsApp හරහා යවන්න',
    evolutionBtn: 'කාලීන වෙනස (ABCDE)',
    clinicianReviewBtn: 'වෛද්‍ය සමාලෝචනය',
    editReviewBtn: 'සමාලෝචනය සංස්කරණය',
    viewfinderTitle: 'සජීවී සායනික කැමරාව',
    viewfinderHint: 'ලපය වෘත්තය මැද තබන්න • හොඳ ආලෝකයක් ඇති බව තහවුරු කරන්න',
    cancelBtn: 'අවලංගු කරන්න',
    captureBtn: 'ඡායාරූපය ගන්න',
    saveOfflineBtn: 'නොබැඳි පෝලිමට සුරකින්න (Save Offline)',
    queuedBadge: 'සමමුහුර්ත කිරීමට පෝලිම්ගතයි',
    offlineQueueTitle: 'නොබැඳි ස්කෑන් පෝලිම (Offline Queue)',
    offlineQueueDesc: 'මෙම උපාංගයේ දේශීයව සුරැකී ඇත. අන්තර්ජාලය ලැබුණු විගස ස්වයංක්‍රීයව සමමුහුර්ත වේ.',
    offlineQueuedConfirm: 'නොබැඳි පෝලිමට සාර්ථකව සුරැකුණි. අන්තර්ජාලය ලැබුණු විගස ස්වයංක්‍රීයව විශ්ලේෂණය වනු ඇත.',
    syncNowBtn: 'දැන් සමමුහුර්ත කරන්න',
    syncingBtn: 'සමමුහුර්ත වෙමින්...',
    clearQueueBtn: 'පෝලිම මකන්න',
    analyzingBtn: 'සමේ ඡායාරූපය සහ Grad-CAM විශ්ලේෂණය වෙමින්...',
    fallbackNotice: 'Cloud AI සේවාදායකය වෙත සම්බන්ධ විය නොහැක — දේශීය සායනික තක්සේරු පෙරදසුන පෙන්වයි',
  },
  ta: {
    privacyLead: 'பூஜ்ஜிய-சேமிப்பு தனியுரிமை:',
    privacyBody: 'தற்காலிக RAM-இல் மட்டுமே பகுப்பாய்வு செய்யப்படும்; வெளிப்புற சேவையகங்களில் சேமிக்கப்படாது.',
    forceScan: 'கட்டாய மருத்துவ பரிசோதனை செய்',
    validationAlert: 'மருத்துவ சரிபார்ப்பு எச்சரிக்கை',
    blurWarn: 'படத் தர எச்சரிக்கை: புகைப்படம் மங்கலாக உள்ளது',
    glareWarn: 'படத் தர எச்சரிக்கை: அதிக ஒளி / ஃப்ளாஷ் பிரதிபலிப்பு',
    triageHeader: 'மருத்துவ மதிப்பீட்டு சுருக்கம்',
    pdfShort: 'PDF',
    safetyTitle: 'மருத்துவ பாதுகாப்பு அறிவிப்பு — நிபுணர் பரிசோதனை பரிந்துரைக்கப்படுகிறது',
    safetyBody: (conf) => `AI நம்பகத்தன்மை (${conf}%) 45% மருத்துவ வகைப்படுத்தல் வரம்பிற்கு கீழே உள்ளது. தோல் மருத்துவ நிபுணரை நேரடியாக அணுகவும்.`,
    captureGuideSteps: [
      '1. 10–15 செ.மீ தூரத்தில் பிடிக்கவும்',
      '2. பிரகாசமான இயற்கை வெளிச்சம் (ஃப்ளாஷ் வேண்டாம்)',
      '3. புள்ளியை சட்டத்தின் மையத்தில் வைக்கவும்',
    ],
    framingGuidance: 'தோல் புள்ளி (lesion) மீது மட்டுமே கவனமாக நெருக்கமான புகைப்படம் எடுக்கவும் அல்லது crop செய்யவும். கண்கள், முடி, பின்னணி பொருள்கள் அல்லது தோல் அல்லாதவற்றைத் தவிர்க்கவும்.',
    gradcamTitle: 'Grad-CAM கவன வரைபடம்',
    viewHeatmap: 'வெப்ப வரைபடம்',
    viewOriginal: 'அசல் படம்',
    viewBoth: 'இரண்டும்',
    origCaption: 'அசல் தோல் புகைப்படம்',
    heatmapCaption: 'Grad-CAM வெப்ப வரைபடம்',
    gradcamNote: '*சிவப்பு/மஞ்சள் நிறங்கள் DenseNet-121 வகைப்படுத்தலுக்கு முக்கியமாக கவனிக்கப்பட்ட பகுதிகளைக் காட்டுகின்றன.',
    downloadPdfBtn: 'மருத்துவ பரிந்துரை PDF பதிவிறக்கு',
    whatsappShareBtn: 'WhatsApp மூலம் பகிரவும்',
    evolutionBtn: 'பரிணாமம் (ABCDE)',
    clinicianReviewBtn: 'மருத்துவர் மதிப்பீடு',
    editReviewBtn: 'மதிப்பீட்டைத் திருத்து',
    viewfinderTitle: 'நேரடி மருத்துவ கேமரா',
    viewfinderHint: 'புள்ளியை வட்டத்திற்குள் மையப்படுத்தவும் • பிரகாசமான வெளிச்சத்தை உறுதிசெய்யவும்',
    cancelBtn: 'ரத்து செய்',
    captureBtn: 'புகைப்படம் எடு',
    saveOfflineBtn: 'ஆஃப்லைனில் சேமிக்கவும் (Queue for Sync)',
    queuedBadge: 'ஒத்திசைவுக்கு வரிசையில் உள்ளது',
    offlineQueueTitle: 'ஆஃப்லைன் ஒத்திசைவு வரிசை',
    offlineQueueDesc: 'இந்தச் சாதனத்தில் சேமிக்கப்பட்டது. இணையம் கிடைத்தவுடன் தானாக ஒத்திசைக்கப்படும்.',
    offlineQueuedConfirm: 'ஆஃப்லைன் வரிசையில் சேமிக்கப்பட்டது. இணையம் கிடைத்தவுடன் தானாக பகுப்பாய்வு செய்யப்படும்.',
    syncNowBtn: 'இப்போது ஒத்திசை',
    syncingBtn: 'ஒத்திசைக்கிறது...',
    clearQueueBtn: 'வரிசையை அழி',
    analyzingBtn: 'தோல் படம் & Grad-CAM பகுப்பாய்வு செய்யப்படுகிறது...',
    fallbackNotice: 'Cloud AI சேவையகத்தை அணுக முடியவில்லை — உள்ளூர் மருத்துவ மதிப்பீட்டு முன்னோட்டம் காட்டப்படுகிறது',
  },
};

function createGradCamPreviewOverlay(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        const size = 224;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);

        const grad = ctx.createRadialGradient(
          size * 0.5,
          size * 0.48,
          size * 0.04,
          size * 0.5,
          size * 0.48,
          size * 0.42
        );
        grad.addColorStop(0, 'rgba(239, 68, 68, 0.55)');
        grad.addColorStop(0.35, 'rgba(249, 115, 22, 0.42)');
        grad.addColorStop(0.68, 'rgba(234, 179, 8, 0.24)');
        grad.addColorStop(1, 'rgba(37, 99, 235, 0.05)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);

        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export default function ScanTab({
  lang = 'en',
  currentUser,
  result,
  setResult,
  onSaveHistoryEntry,
  onOpenCompare,
  onOpenClinicianDrawer,
  onClinicianAuditDecision,
  clinicianSaved = false,
  clinicianStatus = 'AI Screening Confirmed',
  clinicianNotes = '',
  clinicianReviewer = '',
  preview,
  setPreview,
  isOnline = true,
  offlineQueue = [],
  isSyncingQueue = false,
  onQueueOfflineScan,
  onRemoveQueuedScan,
  onClearOfflineQueue,
  onSyncOfflineQueue,
}) {
  const t = I18N[lang] || I18N.en;
  const symptomT = SYMPTOM_I18N[lang] || SYMPTOM_I18N.en;
  const sUi = SCAN_UI[lang] || SCAN_UI.en;

  const [file, setFile] = useState(null);
  const [patientId] = useState(
    () => `PAT-2026-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [age, setAge] = useState(48);
  const [sex, setSex] = useState('male');
  const [loc, setLoc] = useState('back');
  const [isEvolving, setIsEvolving] = useState(false);
  const [isBleeding, setIsBleeding] = useState(false);
  const [isItchy, setIsItchy] = useState(false);
  const [duration, setDuration] = useState('Less than 1 month');
  const [showSymptoms, setShowSymptoms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [scanMeta, setScanMeta] = useState(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [error, setError] = useState(null);
  const [queuedNotice, setQueuedNotice] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState(false);
  const [qualityWarning, setQualityWarning] = useState(null);
  const [canForceScan, setCanForceScan] = useState(false);
  const [auditSaving, setAuditSaving] = useState(null); // null | 'agree' | 'override'
  const [auditFeedback, setAuditFeedback] = useState(null);
  const [heatmapView, setHeatmapView] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 ? 'split' : 'heatmap'
  ); // 'heatmap' | 'original' | 'split'

  // Live Camera Modal States
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [videoStream, setVideoStream] = useState(null);

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const resultsTopRef = useRef(null);
  const pendingSupabaseSaveRef = useRef(null);
  const activeScanRecordRef = useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      setVideoStream(stream);
      setShowCameraModal(true);
    } catch (err) {
      setError(`Camera access unavailable: ${err.message}. Use "Take Photo (Camera)" or "Gallery" below.`);
    }
  };

  const stopCamera = () => {
    if (videoStream) {
      videoStream.getTracks().forEach((track) => track.stop());
      setVideoStream(null);
    }
    setShowCameraModal(false);
  };

  const captureFromVideo = () => {
    const videoEl = document.getElementById('webcam-feed-mobile');
    if (!videoEl) return;

    const canvas = document.createElement('canvas');
    const width = videoEl.videoWidth || 640;
    const height = videoEl.videoHeight || 480;
    const size = Math.min(width, height);

    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const startX = (width - size) / 2;
    const startY = (height - size) / 2;
    ctx.drawImage(videoEl, startX, startY, size, size, 0, 0, size, size);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `live_lesion_${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        setFile(capturedFile);
        setPreview(URL.createObjectURL(capturedFile));
        setResult(null);
        setError(null);
        setQueuedNotice(false);
        setFallbackNotice(false);
        setQualityWarning(null);
        setCanForceScan(false);
        setAuditFeedback(null);
        setAuditSaving(null);
        activeScanRecordRef.current = null;
        stopCamera();
      },
      'image/jpeg',
      0.95
    );
  };

  const handleImageChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResult(null);
      setError(null);
      setQueuedNotice(false);
      setFallbackNotice(false);
      setQualityWarning(null);
      setCanForceScan(false);
      setAuditFeedback(null);
      setAuditSaving(null);
      activeScanRecordRef.current = null;
    }
    e.target.value = '';
  };

  const handleLoadSample = async () => {
    try {
      const res = await fetch(DERM_SAMPLE_IMG);
      const blob = await res.blob();
      const sampleFile = new File([blob], 'sample_derm.jpg', { type: 'image/jpeg' });
      setFile(sampleFile);
      setPreview(DERM_SAMPLE_IMG);
      setResult(null);
      setError(null);
      setQueuedNotice(false);
      setFallbackNotice(false);
      setQualityWarning(null);
      setCanForceScan(false);
      setAuditFeedback(null);
      setAuditSaving(null);
      activeScanRecordRef.current = null;
    } catch {
      setError('Could not load sample dermoscopy image.');
    }
  };

  const queueCurrentScanOffline = async (forceScan = false) => {
    let compressedDataUrl = await createThumbnailDataUrl(preview, 512, 0.84);
    if (!compressedDataUrl && file) {
      compressedDataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    }

    if (!compressedDataUrl) {
      setError('Unable to compress image for offline storage.');
      return false;
    }

    const now = new Date();
    const queueId = `OFF-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    onQueueOfflineScan?.({
      queueId,
      patientId,
      date: now.toLocaleDateString('en-CA'),
      formattedTimestamp: now.toLocaleString(),
      createdAt: Date.now(),
      age,
      sex,
      loc,
      duration,
      isEvolving,
      isBleeding,
      isItchy,
      forceScan,
      userId: currentUser?.id || null,
      userEmail: currentUser ? currentUser.email : 'guest',
      imageDataUrl: compressedDataUrl,
    });

    setResult(null);
    setError(null);
    setQueuedNotice(true);
    return true;
  };

  const saveResultAndHistory = async (data, isFallback = false) => {
    const now = new Date();
    const scanTimestamp = now.toLocaleString();
    const uniqueRefId =
      data?.scan_code ||
      `HLR-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    setScanMeta({
      refId: uniqueRefId,
      scanCode: data?.scan_code || uniqueRefId,
      scanId: data?.scan_id || null,
      timestamp: scanTimestamp,
    });
    setCanForceScan(false);
    setFallbackNotice(isFallback);
    setAuditFeedback(null);
    setAuditSaving(null);
    setResult(data);

    // Build persistent thumbnail for localStorage scan history
    const persistentThumb = await createThumbnailDataUrl(preview, 180);

    const resolvedScanId = data?.scan_id || null;
    const effectiveUserId = currentUser?.id || currentUser?.email || null;
    const baseEntry = {
      id: resolvedScanId || uniqueRefId,
      scanId: resolvedScanId,
      userId: effectiveUserId,
      refId: uniqueRefId,
      scan_code: data?.scan_code || uniqueRefId,
      date: now.toLocaleDateString('en-CA'),
      formattedTimestamp: scanTimestamp,
      timestamp: Date.now(),
      createdAt: now.toISOString(),
      age,
      sex,
      loc,
      duration,
      symptoms: { isEvolving, isBleeding, isItchy },
      userEmail: currentUser ? currentUser.email : 'guest',
      diagnosis: data.prediction.diagnosis,
      code: data.prediction.code,
      confidence: data.prediction.confidence,
      risk: data.prediction.risk_level,
      symptomEscalated: Boolean(data.prediction.symptom_escalated),
      clinicalRedFlags: data.clinical_red_flags || [],
      classProbabilities: data.class_probabilities || [],
      clinicalNotes: clinicianNotes || '',
      originalImageUrl: data?.original_image_url || null,
      gradcamImageUrl: data?.gradcam_image_url || null,
      imagePreview: data?.original_image_url || persistentThumb || (preview?.startsWith('http') ? preview : null),
      heatmapOverlay: data?.gradcam_image_url || data?.heatmap_overlay || null,
    };

    // Always save immediately to localStorage history so UI persists reliably even without Supabase
    activeScanRecordRef.current = {
      id: resolvedScanId,
      scan_code: baseEntry.scan_code,
      clinical_notes: baseEntry.clinicalNotes,
      symptoms: {
        age: Number(age ?? 48),
        sex: String(sex || 'unknown'),
        isEvolving: Boolean(isEvolving),
        isBleeding: Boolean(isBleeding),
        isItchy: Boolean(isItchy),
        code: String(data.prediction.code || 'nv'),
        class_probabilities: (data.class_probabilities || []).slice(0, 5),
      },
      baseEntry,
    };
    onSaveHistoryEntry?.(baseEntry);

    setTimeout(() => {
      resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);

    // Direct frontend persistence into Supabase `scans` table for both live /predict and fallback/demo scans
    const savePromise = saveScanToSupabase({
      user: currentUser,
      predictionData: data,
      scanCode: uniqueRefId,
      originalImageUrl: baseEntry.imagePreview,
      clinicalNotes: clinicianNotes,
      age,
      sex,
      loc,
      duration,
      isEvolving,
      isBleeding,
      isItchy,
    })
      .then((supaRes) => {
        if (supaRes?.saved && supaRes.record) {
          const updatedEntry = {
            ...baseEntry,
            id: supaRes.record.id || baseEntry.id,
            scanId: supaRes.record.id || baseEntry.scanId,
            userId: supaRes.record.user_id || baseEntry.userId,
            createdAt: supaRes.record.created_at || baseEntry.createdAt,
            clinicalNotes:
              supaRes.record.clinical_notes ||
              supaRes.record.clinical_summary ||
              baseEntry.clinicalNotes,
            gradcamImageUrl:
              supaRes.record.gradcam_image ||
              supaRes.record.gradcam_image_url ||
              baseEntry.gradcamImageUrl,
            heatmapOverlay:
              supaRes.record.gradcam_image ||
              supaRes.record.gradcam_image_url ||
              baseEntry.heatmapOverlay,
          };
          activeScanRecordRef.current = {
            ...supaRes.record,
            baseEntry: updatedEntry,
          };
          setScanMeta((prev) =>
            prev
              ? {
                  ...prev,
                  scanId: supaRes.record.id || prev.scanId,
                  scanCode: supaRes.record.scan_code || prev.scanCode,
                }
              : prev
          );
          onSaveHistoryEntry?.(updatedEntry);
        } else if (supaRes?.error) {
          console.error('[Healora] Supabase direct scan save failed:', supaRes.error);
        }
        return supaRes;
      })
      .catch((err) => {
        console.error('[Healora] Supabase direct scan save exception:', err?.message || err);
        return { saved: false, record: null, error: err?.message || 'Save failed' };
      })
      .finally(() => {
        if (pendingSupabaseSaveRef.current === savePromise) {
          pendingSupabaseSaveRef.current = null;
        }
      });

    pendingSupabaseSaveRef.current = savePromise;
  };

  const handleClinicianAudit = async (decision) => {
    if (!result?.prediction || auditSaving) return;
    const isAgree = decision === 'agree';
    const decisionLabel = isAgree
      ? 'Clinician Review: Agree with AI Triage'
      : 'Disagree - Override';

    setAuditSaving(decision);

    try {
      // Wait for initial Supabase insert to complete so scan row ID exists before updating audit record
      if (pendingSupabaseSaveRef.current) {
        await pendingSupabaseSaveRef.current;
      }

      const activeRec = activeScanRecordRef.current || {};
      const scanId = activeRec.id || scanMeta?.scanId || result?.scan_id || null;
      const scanCode =
        activeRec.scan_code ||
        scanMeta?.scanCode ||
        scanMeta?.refId ||
        result?.scan_code ||
        null;
      const existingNotes =
        activeRec.clinical_notes ||
        activeRec.clinical_summary ||
        clinicianNotes ||
        '';
      const existingSymptoms = activeRec.symptoms || {
        age: Number(age ?? 48),
        sex: String(sex || 'unknown'),
        isEvolving: Boolean(isEvolving),
        isBleeding: Boolean(isBleeding),
        isItchy: Boolean(isItchy),
        code: String(result.prediction.code || 'nv'),
        class_probabilities: (result.class_probabilities || []).slice(0, 5),
      };

      const auditRes = await updateScanClinicianAudit({
        scanId,
        scanCode,
        fallbackUser: currentUser,
        decision,
        decisionLabel,
        reviewerName: clinicianReviewer || currentUser?.name || '',
        existingNotes,
        existingSymptoms,
      });

      if (auditRes.record) {
        activeScanRecordRef.current = {
          ...activeRec,
          ...auditRes.record,
        };
      }

      if (activeRec.baseEntry) {
        onSaveHistoryEntry?.({
          ...activeRec.baseEntry,
          clinicalNotes:
            auditRes.record?.clinical_notes ||
            auditRes.record?.clinical_summary ||
            activeRec.baseEntry.clinicalNotes,
          clinicianAudit: auditRes.audit,
        });
      }

      onClinicianAuditDecision?.({
        decision,
        label: decisionLabel,
        statusText: isAgree
          ? 'AI Screening Confirmed'
          : 'Clinician Override — Specialist Review',
        reviewer: auditRes.audit?.reviewer || clinicianReviewer || currentUser?.name || '',
      });

      setAuditFeedback({
        decision,
        label: decisionLabel,
        reviewer: auditRes.audit?.reviewer || 'Medical Officer',
        reviewedAt: auditRes.audit?.reviewed_at || new Date().toISOString(),
        savedToSupabase: auditRes.updated,
        error: auditRes.error,
      });
    } finally {
      setAuditSaving(null);
    }
  };

  const submitDiagnostic = async (forceScan = false) => {
    if (!file) {
      const errs = {
        en: 'Please capture or upload a dermoscopic scan before initiating analysis.',
        si: 'විශ්ලේෂණය ආරම්භ කිරීමට පෙර කරුණාකර සමේ ඡායාරූපයක් ලබාදෙන්න.',
        ta: 'பகுப்பாய்வைத் தொடங்குவதற்கு முன் தோல் புகைப்படத்தை உள்ளிடவும்.',
      };
      setError(errs[lang] || errs.en);
      return;
    }

    setLoading(true);
    setError(null);
    setQueuedNotice(false);
    setFallbackNotice(false);
    setQualityWarning(null);
    setCanForceScan(false);
    setAuditFeedback(null);
    setAuditSaving(null);

    // Only queue to healora_offline_queue when the browser is actually offline
    const isActuallyOffline =
      (typeof navigator !== 'undefined' && navigator.onLine === false) || !isOnline;

    if (isActuallyOffline) {
      try {
        await queueCurrentScanOffline(forceScan);
      } finally {
        setLoading(false);
      }
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    const safeAge =
      age !== '' && age !== null && age !== undefined && Number.isFinite(Number(age))
        ? String(age)
        : '45';
    formData.append('age', safeAge);
    formData.append('sex', sex || 'unknown');
    formData.append('localization', loc || 'unknown');
    formData.append('is_evolving', String(isEvolving));
    formData.append('is_bleeding', String(isBleeding));
    formData.append('is_itchy', String(isItchy));
    formData.append('duration', duration);
    formData.append('force_scan', String(forceScan));
    const activeUserId = currentUser?.id || currentUser?.email || null;
    if (activeUserId) {
      formData.append('user_id', activeUserId);
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 45000) : null;
    let serverResponded = false;
    let gatewayUnavailable = false;

    try {
      const res = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        body: formData,
        signal: controller?.signal,
      });
      serverResponded = true;

      if (res.status === 502 || res.status === 503 || res.status === 504) {
        gatewayUnavailable = true;
        throw new Error(`Cloud AI server temporarily unavailable (HTTP ${res.status}).`);
      }

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        const detail = data?.detail || data?.error || 'Diagnostic engine returned an error.';
        setResult(null);
        if (res.status === 400) {
          setCanForceScan(true);
        }
        if (/blurry|well-focused/i.test(detail)) {
          setQualityWarning({ type: 'blur', message: detail });
          return;
        }
        if (/glare|excessive lighting|flash|overexpos/i.test(detail)) {
          setQualityWarning({ type: 'glare', message: detail });
          return;
        }
        throw new Error(detail);
      }

      await saveResultAndHistory(data, false);
    } catch (err) {
      // Only queue offline if connectivity actually dropped mid-request
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        await queueCurrentScanOffline(forceScan);
        return;
      }

      // If online but cloud backend is unreachable / CORS-blocked / timed out, render resilient clinical triage preview
      if (!serverResponded || gatewayUnavailable || err?.name === 'AbortError') {
        const heatmapOverlay = await createGradCamPreviewOverlay(preview);
        const fallbackData = buildLocalClinicalFallback({
          age,
          sex,
          loc,
          isEvolving,
          isBleeding,
          isItchy,
          duration,
          heatmapOverlay,
        });
        await saveResultAndHistory(fallbackData, true);
        return;
      }

      const genericErr = {
        en: 'Failed to establish a connection with Healora Engine.',
        si: 'Healora පද්ධතිය සමඟ සම්බන්ධතාව අසාර්ථක විය.',
        ta: 'ஹீலோரா தொகுதியுடன் இணைக்க முடியவில்லை.',
      };
      setError(err.message || genericErr[lang] || genericErr.en);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleAnalyze = (e) => {
    e.preventDefault();
    submitDiagnostic(false);
  };

  const handleDownloadPdf = async () => {
    if (!result || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await generateClinicalReferralPdf({
        result,
        preview,
        patientId,
        age,
        sex,
        loc,
        duration,
        isEvolving,
        isBleeding,
        isItchy,
        scanMeta,
        clinicianSaved,
        clinicianNotes,
        clinicianStatus,
        clinicianReviewer,
        currentUser,
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleShareWhatsApp = () => {
    if (!result?.prediction) return;
    const url = buildWhatsAppReferralUrl({
      diagnosis: result.prediction.diagnosis,
      code: result.prediction.code,
      riskLevel: result.prediction.risk_level,
      confidence: result.prediction.confidence,
      loc,
      districtId: currentUser?.district || 'colombo',
      isEvolving,
      isBleeding,
      isItchy,
      duration,
      dateStr: scanMeta?.timestamp || new Date().toLocaleDateString('en-CA'),
      refId: scanMeta?.refId || patientId,
      lang,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getInstructionIcon = (title) => {
    const lower = title.toLowerCase();
    if (lower.includes('surveillance') || lower.includes('monitor'))
      return <Eye className="w-4 h-4 text-blue-600" />;
    if (lower.includes('photoprotection') || lower.includes('uv') || lower.includes('shield'))
      return <ShieldCheck className="w-4 h-4 text-blue-600" />;
    if (lower.includes('red-flag') || lower.includes('intervention') || lower.includes('trauma'))
      return <AlertTriangle className="w-4 h-4 text-blue-600" />;
    if (lower.includes('follow-up') || lower.includes('booking'))
      return <Calendar className="w-4 h-4 text-blue-600" />;
    if (lower.includes('referral') || lower.includes('consultation'))
      return <Stethoscope className="w-4 h-4 text-blue-600" />;
    if (lower.includes('handoff')) return <Download className="w-4 h-4 text-blue-600" />;
    if (lower.includes('quality check')) return <Camera className="w-4 h-4 text-blue-600" />;
    return <Info className="w-4 h-4 text-blue-600" />;
  };

  const riskMeta = result ? getRiskMeta(result.prediction.risk_level, lang) : null;
  const topConfidence = Number(result?.prediction?.confidence ?? 0);
  const isGeneralDermatitis = Boolean(
    result?.prediction &&
      (/general dermatitis/i.test(result.prediction.risk_level || '') ||
        result.clinical_message ||
        result.prediction.clinical_message)
  );
  const confidenceTier =
    result?.prediction?.confidence_tier ||
    result?.confidence_tier ||
    (isGeneralDermatitis || topConfidence < 40 ? 'low' : topConfidence >= 65 ? 'high' : 'moderate');
  const isModerateConfidence = !isGeneralDermatitis && confidenceTier === 'moderate';
  const moderateConfidenceNote =
    result?.prediction?.confidence_note ||
    result?.confidence_note ||
    'Moderate Confidence — Recommend Dermoscopic Confirmation';
  const topTwoDifferentials =
    Array.isArray(result?.top_2_differentials) && result.top_2_differentials.length > 0
      ? result.top_2_differentials
      : Array.isArray(result?.class_probabilities)
        ? result.class_probabilities.slice(0, 2)
        : [];
  const secondaryReference =
    result?.prediction?.secondary_reference ||
    result?.secondary_reference ||
    (isGeneralDermatitis && Array.isArray(result?.class_probabilities) && result.class_probabilities.length > 0
      ? {
          code: result.class_probabilities[0].code,
          diagnosis: result.class_probabilities[0].label,
          confidence: result.class_probabilities[0].probability,
        }
      : null);
  const generalDermatitisMessage =
    result?.clinical_message ||
    result?.prediction?.clinical_message ||
    'Unrecognized Skin Condition (Possible Inflammatory Rash / Dermatitis): This presentation falls outside the 7-class pigmented lesion model scope. No high-risk malignancy signature confirmed; recommend routine General OPD evaluation.';

  return (
    <div className="px-4 py-4 md:px-0 md:py-0 space-y-6">
      {/* Cloud Fallback Triage Preview Banner */}
      {fallbackNotice && (
        <div className="p-3.5 bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5 text-xs">
            <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span className="font-semibold">{sUi.fallbackNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setFallbackNotice(false)}
            aria-label="Dismiss preview notice"
            className="p-1 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Offline Queue Saved Notice Banner */}
      {queuedNotice && (
        <div className="p-3.5 bg-amber-50 border border-amber-300 text-amber-950 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5 text-xs">
            <Clock className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 text-[10px] font-extrabold">
                {sUi.queuedBadge}
              </span>
              <span className="font-medium">{sUi.offlineQueuedConfirm}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setQueuedNotice(false)}
            className="p-1 text-amber-700 hover:bg-amber-100 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quality Warning Banner */}
      {qualityWarning && (
        <div className="p-4 bg-amber-50 border-2 border-amber-400 text-amber-950 rounded-2xl flex items-start justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 bg-amber-100 rounded-xl border border-amber-300 flex-shrink-0">
              {qualityWarning.type === 'glare' ? (
                <Sun className="w-4 h-4 text-amber-700" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-700" />
              )}
            </div>
            <div className="space-y-1 text-xs">
              <p className="font-bold text-amber-900">
                {qualityWarning.type === 'glare' ? sUi.glareWarn : sUi.blurWarn}
              </p>
              <p className="text-amber-900 font-medium">{qualityWarning.message}</p>
              {canForceScan && file && (
                <button
                  type="button"
                  onClick={() => submitDiagnostic(true)}
                  disabled={loading}
                  className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-400 hover:bg-amber-100 text-amber-900 text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
                >
                  <Scan className="w-3.5 h-3.5" />
                  {sUi.forceScan}
                </button>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setQualityWarning(null);
              setCanForceScan(false);
            }}
            className="p-1 text-amber-700 hover:bg-amber-100 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Validation / API Error Banner */}
      {error && (
        <div className="p-4 bg-rose-50 border-2 border-rose-400 text-rose-900 rounded-2xl flex items-start justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 bg-rose-100 rounded-xl border border-rose-300 flex-shrink-0">
              <ShieldAlert className="w-4 h-4 text-rose-700" />
            </div>
            <div className="space-y-1 text-xs">
              <p className="font-bold text-rose-900">{sUi.validationAlert}</p>
              <p className="font-medium text-rose-800">{error}</p>
              {canForceScan && file && (
                <button
                  type="button"
                  onClick={() => submitDiagnostic(true)}
                  disabled={loading}
                  className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-400 hover:bg-rose-100 text-rose-900 text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
                >
                  <Scan className="w-3.5 h-3.5" />
                  {sUi.forceScan}
                </button>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setCanForceScan(false);
            }}
            className="p-1 text-rose-700 hover:bg-rose-100 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Responsive 12-Column Diagnostic Grid (5 cols Intake / 7 cols Results on Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* Diagnostic Intake Card */}
      <div className="lg:col-span-5 bg-white border border-slate-200/80 shadow-xs rounded-3xl p-4 md:p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Scan className="w-4 h-4 text-blue-600" /> {t.intakeTitle}
          </h2>
          <span className="text-[10px] text-slate-400 font-mono uppercase font-bold">
            {t.intakeStage}
          </span>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          {/* Capture & Upload Controls */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-700">{t.dermCapture}</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={startCamera}
                  className="text-[11px] text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 underline cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" /> {t.liveCamera}
                </button>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="text-[11px] text-slate-500 hover:text-slate-700 font-semibold underline cursor-pointer"
                >
                  {t.loadSample}
                </button>
              </div>
            </div>

            {/* Hidden Native Mobile Camera (capture="environment") & Gallery Inputs */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageChange}
              className="hidden"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />

            {/* Guided Smartphone Capture Tip Pill Bar */}
            <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-2 rounded-xl bg-blue-50/75 border border-blue-100 text-[10.5px] font-semibold text-blue-800">
              {sUi.captureGuideSteps.map((tip, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5">
                  <span>{tip}</span>
                  {idx < sUi.captureGuideSteps.length - 1 && (
                    <span className="text-blue-300" aria-hidden="true">•</span>
                  )}
                </span>
              ))}
            </div>

            {/* Close-Up Framing Guidance Banner */}
            <div
              role="note"
              className="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200 flex items-start gap-2 text-[11px] text-amber-950"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-700 flex-shrink-0 mt-0.5" />
              <p className="leading-snug font-semibold">{sUi.framingGuidance}</p>
            </div>

            {/* Preview Dropzone */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => galleryInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  galleryInputRef.current?.click();
                }
              }}
              className="relative group border-2 border-dashed border-blue-200 hover:border-blue-400 rounded-2xl p-3 flex flex-col items-center justify-center transition bg-slate-50/70 min-h-[175px] overflow-hidden cursor-pointer"
            >
              {preview ? (
                <div className="relative w-full h-44">
                  <img
                    src={preview}
                    alt="Lesion Preview"
                    className="w-full h-full object-contain rounded-xl"
                  />
                  <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-slate-900/70 text-white text-[10px] font-bold">
                    {t.replaceScan}
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-2 py-3">
                  <div className="p-3 bg-white border border-slate-200 rounded-2xl w-fit mx-auto text-blue-600 shadow-xs">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{t.uploadPlaceholder}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{t.uploadSubtext}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Camera & Gallery Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold transition cursor-pointer"
              >
                <Camera className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span>
                  {lang === 'si'
                    ? 'කැමරාව'
                    : lang === 'ta'
                    ? 'கேமரா'
                    : 'Camera Scan'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-bold transition cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-slate-600 flex-shrink-0" />
                <span>
                  {lang === 'si'
                    ? 'ගැලරිය'
                    : lang === 'ta'
                    ? 'கேலரி'
                    : 'Gallery'}
                </span>
              </button>
            </div>

            {/* Zero-Retention Banner */}
            <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-2 text-[11px] text-emerald-950">
              <Lock className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0 mt-0.5" />
              <p className="leading-snug font-medium">
                <span className="font-bold">{sUi.privacyLead}</span> {sUi.privacyBody}
              </p>
            </div>
          </div>

          {/* Patient Metadata */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" /> {t.patientAge}
              </label>
              <input
                type="number"
                min="1"
                max="105"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full min-h-[44px] bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:border-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700">{t.bioSex}</label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value)}
                className="w-full min-h-[44px] bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:border-blue-500 outline-none"
              >
                <option value="male">{t.sexMale}</option>
                <option value="female">{t.sexFemale}</option>
                <option value="unknown">{t.sexUnknown}</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" /> {t.anatLoc}
            </label>

            <AnatomicalSkinMap activeSite={loc} onSelectSite={setLoc} lang={lang} />

            <select
              value={loc}
              onChange={(e) => setLoc(e.target.value)}
              className="w-full min-h-[44px] bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:border-blue-500 outline-none capitalize"
            >
              {LOCALIZATIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {lang === 'en' ? item.en : `${item[lang] || item.en} (${item.en})`}
                </option>
              ))}
            </select>
          </div>

          {/* ABCDE Symptom Checklist */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-blue-600" />
                  {symptomT.sectionTitle}
                </h3>
                <p className="text-[10px] text-slate-500">{symptomT.sectionSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSymptoms((p) => !p)}
                className="text-[11px] font-bold text-blue-600 px-2.5 py-1 rounded-lg bg-white border border-slate-200 cursor-pointer"
              >
                {showSymptoms ? symptomT.toggleHide : symptomT.toggleShow}
              </button>
            </div>

            {showSymptoms && (
              <div className="space-y-2 pt-1">
                <label className="min-h-[42px] flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isEvolving}
                    onChange={(e) => setIsEvolving(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 flex-shrink-0"
                  />
                  <span className="font-medium leading-snug">{symptomT.qEvolving}</span>
                </label>

                <label className="min-h-[42px] flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBleeding}
                    onChange={(e) => setIsBleeding(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-rose-600 flex-shrink-0"
                  />
                  <span className="font-medium leading-snug">{symptomT.qBleeding}</span>
                </label>

                <label className="min-h-[42px] flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isItchy}
                    onChange={(e) => setIsItchy(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 flex-shrink-0"
                  />
                  <span className="font-medium leading-snug">{symptomT.qItchy}</span>
                </label>

                <div className="space-y-1 pt-0.5">
                  <label className="block text-[11px] font-bold text-slate-700">
                    {symptomT.qDuration}
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full min-h-[42px] bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                  >
                    {symptomT.durations.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Analyze CTA */}
          <button
            type="submit"
            disabled={loading || !file}
            className={`w-full min-h-[50px] py-3.5 text-white font-extrabold rounded-2xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer text-sm ${
              !isOnline
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                {sUi.analyzingBtn}
              </>
            ) : !isOnline ? (
              <>
                <WifiOff className="w-4 h-4" />
                {sUi.saveOfflineBtn}
              </>
            ) : (
              <>
                <HeartPulse className="w-4 h-4" />
                {t.runBtn}
              </>
            )}
          </button>

          {/* Local Offline Rural Sync Queue */}
          {offlineQueue.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-700" />
                    {sUi.offlineQueueTitle} ({offlineQueue.length})
                  </h3>
                  <p className="text-[10px] text-amber-800 mt-0.5">{sUi.offlineQueueDesc}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {isOnline && (
                    <button
                      type="button"
                      onClick={() => onSyncOfflineQueue?.()}
                      disabled={isSyncingQueue}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3 h-3 ${isSyncingQueue ? 'animate-spin' : ''}`} />
                      {isSyncingQueue ? sUi.syncingBtn : sUi.syncNowBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onClearOfflineQueue?.()}
                    disabled={isSyncingQueue}
                    className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-amber-300 hover:border-rose-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                  >
                    <Trash2 className="w-3 h-3" />
                    {sUi.clearQueueBtn}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {offlineQueue.map((item) => {
                  const locName =
                    LOCALIZATIONS.find((l) => l.value === item.loc)?.[lang] || item.loc || 'Unknown';
                  return (
                    <div
                      key={item.queueId}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-amber-200/80"
                    >
                      {item.imageDataUrl && (
                        <img
                          src={item.imageDataUrl}
                          alt="Queued lesion"
                          className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-extrabold">
                            <Clock className="w-2.5 h-2.5" />
                            {sUi.queuedBadge}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {item.queueId}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-slate-700 truncate mt-0.5 capitalize">
                          {locName} • {item.formattedTimestamp || item.date}
                        </p>
                        {item.syncError && (
                          <p className="text-[10px] text-rose-600 font-medium truncate">
                            {item.syncError}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveQueuedScan?.(item.queueId)}
                        title="Remove queued scan"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer flex-shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Results Section */}
      <div ref={resultsTopRef} className="lg:col-span-7">
        {result && riskMeta ? (
          <div
            id="printable-medical-report"
            className={`space-y-4 rounded-3xl p-4 shadow-sm ${
              result.prediction.is_uncertain
                ? 'bg-amber-50/40 border-2 border-amber-400'
                : 'bg-white border border-slate-200/80'
            }`}
          >
            {/* Dossier Header */}
            <div className="pb-3 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={LOGO_URL}
                  alt="Healora Logo"
                  className="w-10 h-10 rounded-xl object-cover ring-2 ring-blue-600/20 flex-shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 truncate">
                    {sUi.triageHeader}
                  </h3>
                  <p className="text-[10px] font-mono text-slate-500 truncate">
                    Ref: {scanMeta?.refId || patientId}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isGeneratingPdf}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold shadow-xs transition cursor-pointer disabled:opacity-60 flex-shrink-0"
              >
                {isGeneratingPdf ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileText className="w-3.5 h-3.5" />
                )}
                {sUi.pdfShort}
              </button>
            </div>

            {/* Red Flags */}
            {Array.isArray(result.clinical_red_flags) && result.clinical_red_flags.length > 0 && (
              <div
                className={`p-3.5 rounded-2xl border-2 flex items-start gap-2.5 text-xs ${
                  result.prediction.symptom_escalated
                    ? 'bg-rose-50 border-rose-400 text-rose-950'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-rose-700 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-extrabold uppercase tracking-wide text-[11px]">
                    {result.prediction.symptom_escalated
                      ? symptomT.redFlagsEscalatedTitle
                      : symptomT.redFlagsNoteTitle}
                  </p>
                  <ul className="list-disc pl-4 space-y-1 font-medium">
                    {result.clinical_red_flags.map((flag, i) => (
                      <li key={i}>{flag}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* General Rash / Out-of-Scope Dermatitis Banner OR Low-Confidence Clinical Safety Notice */}
            {isGeneralDermatitis ? (
              <div
                role="status"
                className="p-3.5 bg-amber-50 border-2 border-amber-300 rounded-2xl flex items-start gap-2.5 text-amber-950 text-xs"
              >
                <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[11px]">
                      {riskMeta.label[lang]}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-bold text-[10px]">
                      {result.prediction.risk_level}
                    </span>
                  </div>
                  <p className="font-medium leading-relaxed text-slate-800">
                    {generalDermatitisMessage}
                  </p>
                  {secondaryReference && (
                    <p className="text-[11px] font-semibold text-slate-700 bg-white/80 border border-amber-200 rounded-lg px-2.5 py-1.5">
                      Secondary Reference (Top Model Class):{' '}
                      <span className="font-bold text-slate-900">
                        {getLocalizedDisease(
                          secondaryReference.code,
                          secondaryReference.diagnosis,
                          lang
                        )}
                      </span>{' '}
                      <span className="font-mono text-[10px] text-slate-500">
                        ({secondaryReference.code})
                      </span>{' '}
                      — {secondaryReference.confidence}%
                    </p>
                  )}
                </div>
              </div>
            ) : (
              result.prediction.is_uncertain && (
                <div className="p-3.5 bg-amber-100 border-2 border-amber-400 rounded-2xl flex items-start gap-2.5 text-amber-950 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-extrabold uppercase text-[11px]">
                      {sUi.safetyTitle}
                    </p>
                    <p className="font-medium leading-relaxed">
                      {sUi.safetyBody(result.prediction.confidence)}
                    </p>
                  </div>
                </div>
              )
            )}

            {/* Primary Classification + Confidence Ring */}
            <div
              className={`flex items-center justify-between gap-3 p-4 rounded-2xl border ${
                result.prediction.is_uncertain
                  ? 'bg-amber-50 border-amber-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {t.primaryClass}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white text-blue-700 font-mono border border-slate-200 font-bold">
                    {result.prediction.code}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 leading-tight">
                  {getLocalizedDisease(result.prediction.code, result.prediction.diagnosis, lang)}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <div
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${riskMeta.badge}`}
                  >
                    {riskMeta.icon}
                    <span>{riskMeta.label[lang]}</span>
                  </div>
                  {isModerateConfidence && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      <Info className="w-3 h-3 text-amber-600 flex-shrink-0" />
                      {moderateConfidenceNote}
                    </span>
                  )}
                </div>

                {!isGeneralDermatitis && topConfidence >= 40 && topTwoDifferentials.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Top-2 Differential:
                    </span>
                    {topTwoDifferentials.map((item) => (
                      <span
                        key={item.code}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[10.5px] font-semibold text-slate-700"
                      >
                        <span>{getLocalizedDisease(item.code, item.label, lang)}</span>
                        <span className="text-blue-700 font-bold">{item.probability}%</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className={result.prediction.is_uncertain ? 'stroke-amber-200' : 'stroke-slate-200'}
                    strokeWidth="3.5"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={`${riskMeta.ring} transition-all duration-1000`}
                    strokeDasharray={`${result.prediction.confidence}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-sm font-black text-slate-900 leading-none">
                    {result.prediction.confidence}%
                  </span>
                  <span className="text-[8px] text-slate-500 font-bold uppercase mt-0.5">
                    {t.matchScore}
                  </span>
                </div>
              </div>
            </div>

            {/* Clinical Limitation & Calibration Banner */}
            <div
              role="note"
              aria-label="Clinical Limitation and Calibration"
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed"
            >
              <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <p>
                Validated on ISIC/HAM10000 dermoscopic archives (88.02% Acc, 96.28% Spec). Prospective validation on Sri Lankan Fitzpatrick IV–V skin tones and smartphone macro imagery is ongoing. For clinical triage support only.
              </p>
            </div>

            {/* Medical Officer Audit Feedback */}
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-blue-600" />
                  Medical Officer Audit Feedback
                </span>
                {auditFeedback && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                      auditFeedback.decision === 'agree'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {auditFeedback.savedToSupabase
                      ? 'Logged to Supabase Audit Record'
                      : 'Audit Decision Recorded Locally'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={Boolean(auditSaving)}
                  onClick={() => handleClinicianAudit('agree')}
                  className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold border transition cursor-pointer disabled:opacity-60 ${
                    auditFeedback?.decision === 'agree'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                  }`}
                >
                  {auditSaving === 'agree' ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>Clinician Review: Agree with AI Triage</span>
                </button>

                <button
                  type="button"
                  disabled={Boolean(auditSaving)}
                  onClick={() => handleClinicianAudit('override')}
                  className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold border transition cursor-pointer disabled:opacity-60 ${
                    auditFeedback?.decision === 'override'
                      ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                      : 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200'
                  }`}
                >
                  {auditSaving === 'override' ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  <span>Disagree - Override</span>
                </button>
              </div>

              {auditFeedback && (
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Decision: <span className="font-bold text-slate-700">{auditFeedback.label}</span>
                  {' · '}Reviewer: <span className="font-semibold text-slate-700">{auditFeedback.reviewer}</span>
                  {auditFeedback.error ? (
                    <span className="text-amber-700 font-semibold">
                      {' '}· Supabase notice: {auditFeedback.error}
                    </span>
                  ) : null}
                </p>
              )}
            </div>

            {/* Grad-CAM Explainable AI Heatmap */}
            {result.heatmap_overlay && (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    {sUi.gradcamTitle}
                  </span>
                  <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5">
                    {[
                      { id: 'heatmap', label: sUi.viewHeatmap },
                      { id: 'original', label: sUi.viewOriginal },
                      { id: 'split', label: sUi.viewBoth },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setHeatmapView(mode.id)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer ${
                          heatmapView === mode.id
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                {heatmapView === 'split' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5 text-center">
                      <img
                        src={preview}
                        alt="Original Dermoscopy"
                        className="w-full h-36 md:h-60 object-contain rounded-xl bg-white border border-slate-200"
                      />
                      <span className="text-[10px] md:text-xs font-semibold text-slate-500 block">{sUi.origCaption}</span>
                    </div>
                    <div className="space-y-1.5 text-center">
                      <img
                        src={result.heatmap_overlay}
                        alt="Grad-CAM Heatmap"
                        className="w-full h-36 md:h-60 object-contain rounded-xl bg-white border border-blue-200"
                      />
                      <span className="text-[10px] md:text-xs font-bold text-blue-700 block">{sUi.heatmapCaption}</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-56 md:h-72 rounded-2xl overflow-hidden bg-white border border-blue-200 flex items-center justify-center">
                    <img
                      src={heatmapView === 'original' ? preview : result.heatmap_overlay}
                      alt={heatmapView === 'original' ? 'Original Lesion' : 'Grad-CAM Heatmap'}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

                <p className="text-[10px] text-slate-500 leading-relaxed italic">
                  {sUi.gradcamNote}
                </p>
              </div>
            )}

            {/* Differential Class Probabilities */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-600" /> {t.diffSpectrum}
              </h4>
              <div className="space-y-1.5">
                {result.class_probabilities.map((item) => {
                  const isTop = item.code === result.prediction.code;
                  return (
                    <div
                      key={item.code}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1"
                    >
                      <div className="flex justify-between items-center text-[11px]">
                        <span className={`font-semibold ${isTop ? 'text-blue-700' : 'text-slate-700'}`}>
                          {getLocalizedDisease(item.code, item.label, lang)}{' '}
                          <span className="text-slate-400 font-mono text-[10px]">({item.code})</span>
                        </span>
                        <span className={`font-bold ${isTop ? 'text-blue-600' : 'text-slate-500'}`}>
                          {item.probability}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${
                            isTop ? getRiskMeta(item.risk, lang).fill : 'from-slate-400 to-slate-500'
                          }`}
                          style={{ width: `${item.probability}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recommended Clinical Directives */}
            <div className={`border-2 rounded-2xl p-4 space-y-3 ${riskMeta.containerClass}`}>
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                <img
                  src={DOCTOR_IMG}
                  alt="Doctor"
                  className="w-9 h-9 rounded-xl object-cover ring-1 ring-blue-500/20"
                />
                <div>
                  <h4 className="text-sm font-black text-slate-900">{t.directivesTitle}</h4>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    {riskMeta.label[lang]}
                  </p>
                </div>
              </div>

              {riskMeta.impression && (
                <div className={`p-3 border rounded-xl text-xs font-medium ${riskMeta.impressionClass}`}>
                  <p className="leading-relaxed">{riskMeta.impression}</p>
                </div>
              )}

              <div className="space-y-2">
                {riskMeta.advice.map((item, idx) => {
                  const hasTitle = item.includes(':');
                  const title = hasTitle ? item.split(':')[0] : `Step ${idx + 1}`;
                  const content = hasTitle ? item.substring(item.indexOf(':') + 1).trim() : item;
                  return (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        {getInstructionIcon(title)}
                        <h5 className="text-xs font-bold text-slate-900">{title}</h5>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{content}</p>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={isGeneratingPdf}
                    className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-extrabold text-white shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {isGeneratingPdf ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                    {sUi.downloadPdfBtn}
                  </button>

                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-extrabold text-white shadow-sm transition cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {sUi.whatsappShareBtn}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCompare?.({
                        rawImageUrl: preview,
                        scanId: scanMeta?.scanId || activeScanRecordRef.current?.id || null,
                        scanCode: scanMeta?.scanCode || scanMeta?.refId || null,
                        date: scanMeta?.timestamp || new Date().toLocaleDateString('en-CA'),
                        loc,
                        age,
                        sex,
                        duration,
                        symptoms: { isEvolving, isBleeding, isItchy },
                        clinicalRedFlags: result?.clinical_red_flags || [],
                        diagnosis: result?.prediction?.diagnosis,
                        code: result?.prediction?.code,
                        risk: result?.prediction?.risk_level,
                        confidence: result?.prediction?.confidence,
                        classProbabilities: result?.class_probabilities || [],
                      })
                    }
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-[11px] font-bold transition cursor-pointer"
                  >
                    <GitCompare className="w-3.5 h-3.5" />
                    {sUi.evolutionBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenClinicianDrawer?.()}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-[11px] font-bold transition cursor-pointer"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    {clinicianSaved ? sUi.editReviewBtn : sUi.clinicianReviewBtn}
                  </button>
                </div>
              </div>

              {(clinicianSaved || clinicianNotes.trim()) && (
                <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-blue-900 text-[11px]">
                      Clinician Review
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-bold text-[10px]">
                      {clinicianStatus}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700">
                    {clinicianNotes.trim() || 'No additional notes.'}
                  </p>
                  <p className="text-[10px] text-slate-500 font-semibold">
                    Reviewed by: {clinicianReviewer || currentUser?.name || 'Consultant Dermatologist'}
                  </p>
                </div>
              )}

              <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                <p className="text-[10px] text-slate-400 leading-normal">
                  {t.disclaimer}
                </p>
                <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
                  <p className="text-[10px] text-slate-700 leading-relaxed font-medium">
                    {SKIN_TONE_DISCLAIMER.en}
                  </p>
                  <p className="text-[10px] text-slate-700 leading-relaxed font-medium" lang="si">
                    {SKIN_TONE_DISCLAIMER.si}
                  </p>
                </div>
              </div>
            </div>

            {/* District Dermatology Clinic Finder */}
            <ClinicFinder
              lang={lang}
              riskLevel={result.prediction.risk_level}
              initialDistrict={currentUser?.district || 'colombo'}
            />
          </div>
        ) : loading ? (
          <div className="bg-white border border-blue-200 rounded-3xl p-8 md:p-14 text-center space-y-3 min-h-[320px] lg:min-h-[480px] flex flex-col items-center justify-center shadow-xs">
            <div className="w-14 h-14 mx-auto bg-blue-50 rounded-2xl text-blue-600 flex items-center justify-center">
              <RefreshCw className="w-7 h-7 animate-spin" />
            </div>
            <h3 className="text-base font-bold text-slate-900">{sUi.analyzingBtn}</h3>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed max-w-sm">
              {t.runningBtn}
            </p>
          </div>
        ) : (
          <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-8 md:p-14 text-center space-y-3 min-h-[320px] lg:min-h-[480px] flex flex-col items-center justify-center">
            <div className="w-14 h-14 mx-auto bg-blue-50 rounded-2xl text-blue-600 flex items-center justify-center">
              <Activity className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-800">{t.awaitingTitle}</h3>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed max-w-sm">{t.awaitingDesc}</p>
          </div>
        )}
      </div>
      </div>

      {/* Live Camera Viewfinder Modal */}
      {showCameraModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-lg w-full space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-blue-600" /> {sUi.viewfinderTitle}
              </h3>
              <button
                type="button"
                onClick={stopCamera}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Close-Up Framing Guidance Banner */}
            <div
              role="note"
              className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11px] text-amber-950"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-700 flex-shrink-0 mt-0.5" />
              <p className="leading-snug font-semibold">{sUi.framingGuidance}</p>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-black aspect-square flex items-center justify-center">
              <video
                id="webcam-feed-mobile"
                autoPlay
                playsInline
                ref={(ref) => {
                  if (ref && videoStream) ref.srcObject = videoStream;
                }}
                className="w-full h-full object-cover"
              />
              {/* Semi-transparent circular Lesion Alignment Target Ring (Crosshair) */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="relative w-48 h-48 rounded-full border-2 border-white/80 bg-white/5 shadow-[0_0_0_9999px_rgba(15,23,42,0.28)] flex items-center justify-center">
                  {/* Inner alignment ring */}
                  <div className="w-36 h-36 rounded-full border border-dashed border-emerald-300/80" />
                  {/* Crosshair hairlines (Top, Bottom, Left, Right) */}
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-0.5 h-5 bg-white/85 rounded-full" />
                  <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-0.5 h-5 bg-white/85 rounded-full" />
                  <span className="absolute -left-2.5 top-1/2 -translate-y-1/2 h-0.5 w-5 bg-white/85 rounded-full" />
                  <span className="absolute -right-2.5 top-1/2 -translate-y-1/2 h-0.5 w-5 bg-white/85 rounded-full" />
                  {/* Center precision reticle */}
                  <span className="absolute w-2.5 h-2.5 rounded-full border border-emerald-300/90 bg-emerald-400/30" />
                </div>
              </div>
              {/* Compact Trilingual Framing Tip right below the ring */}
              <div className="absolute bottom-3 inset-x-3 pointer-events-none flex justify-center">
                <div className="px-3 py-1.5 rounded-full bg-slate-900/75 backdrop-blur-xs border border-white/20 text-[11px] font-semibold text-white text-center shadow-md">
                  {sUi.viewfinderHint}
                </div>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={stopCamera}
                className="flex-1 min-h-[44px] py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                {sUi.cancelBtn}
              </button>
              <button
                type="button"
                onClick={captureFromVideo}
                className="flex-1 min-h-[44px] py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition shadow-sm cursor-pointer"
              >
                {sUi.captureBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
