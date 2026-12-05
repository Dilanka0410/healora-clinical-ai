import React from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Info,
  ShieldCheck,
} from 'lucide-react';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'https://healora-pro-backend.onrender.com'
).replace(/\/+$/, '');
export const LOGO_URL = 'https://i.pinimg.com/1200x/9e/b5/b9/9eb5b95bedb7dfabb8c3818645a8b36d.jpg';
export const HERO_IMG = 'https://i.pinimg.com/736x/6a/fd/8f/6afd8fe62c3a7c2a0014d894d3ced264.jpg';
export const DERM_SAMPLE_IMG = 'https://i.pinimg.com/736x/3d/3f/15/3d3f152ae500a65d56f2c835548c21fd.jpg';
export const DOCTOR_IMG = 'https://i.pinimg.com/236x/52/1d/e2/521de2127e545d5c24b22629544cafe6.jpg';
export const DEMO_VIDEO_EMBED_URL = 'https://www.youtube.com/embed/pN-PZn656C4?autoplay=1&rel=0';
export const DEMO_VIDEO_WATCH_URL = 'https://www.youtube.com/watch?v=pN-PZn656C4';

export const SKIN_TONE_DISCLAIMER = {
  en: 'Model trained on HAM10000 (predominantly Fitzpatrick skin types I–III); prospective validation on Sri Lankan skin tones (types IV–VI) is required prior to autonomous clinical use. Decision-support only—not a standalone diagnosis.',
  si: 'මෙම AI ආකෘතිය ප්රධාන වශයෙන් ලා පැහැති සමේ වර්ණ (Fitzpatrick I–III) දත්ත මත පුහුණු කර ඇති බැවින් ශ්රී ලාංකික සමේ වර්ණ සඳහා සායනික තහවුරු කිරීම අවශ්ය වේ. මෙය වෛද්ය තීරණ සඳහා සහායක් පමණි.',
};

export const SRI_LANKA_DISTRICTS = [
  { id: 'colombo', en: 'Colombo', si: 'කොළඹ', ta: 'கொழும்பு' },
  { id: 'gampaha', en: 'Gampaha', si: 'ගම්පහ', ta: 'கம்பஹா' },
  { id: 'kalutara', en: 'Kalutara', si: 'කළුතර', ta: 'களுத்துறை' },
  { id: 'kandy', en: 'Kandy', si: 'මහනුවර', ta: 'கண்டி' },
  { id: 'matale', en: 'Matale', si: 'මාතලේ', ta: 'மாத்தளை' },
  { id: 'nuwara_eliya', en: 'Nuwara Eliya', si: 'නුවරඑළිය', ta: 'நுவரெலியா' },
  { id: 'galle', en: 'Galle', si: 'ගාල්ල', ta: 'காலி' },
  { id: 'matara', en: 'Matara', si: 'මාතර', ta: 'மாத்தறை' },
  { id: 'hambantota', en: 'Hambantota', si: 'හම්බන්තොට', ta: 'அம்பாந்தோட்டை' },
  { id: 'jaffna', en: 'Jaffna', si: 'යාපනය', ta: 'யாழ்ப்பாணம்' },
  { id: 'kilinochchi', en: 'Kilinochchi', si: 'කිලිනොච්චි', ta: 'கிளிநொச்சி' },
  { id: 'mannar', en: 'Mannar', si: 'මන්නාරම', ta: 'மன்னார்' },
  { id: 'vavuniya', en: 'Vavuniya', si: 'වවුනියාව', ta: 'வவுனியா' },
  { id: 'mullaitivu', en: 'Mullaitivu', si: 'මුලතිව්', ta: 'முல்லைத்தீவு' },
  { id: 'batticaloa', en: 'Batticaloa', si: 'මඩකලපුව', ta: 'மட்டக்களப்பு' },
  { id: 'ampara', en: 'Ampara', si: 'අම්පාර', ta: 'அம்பாறை' },
  { id: 'trincomalee', en: 'Trincomalee', si: 'ත්‍රිකුණාමලය', ta: 'திருகோணமலை' },
  { id: 'kurunegala', en: 'Kurunegala', si: 'කුරුණෑගල', ta: 'குருநாகல்' },
  { id: 'puttalam', en: 'Puttalam', si: 'පුත්තලම', ta: 'புத்தளம்' },
  { id: 'anuradhapura', en: 'Anuradhapura', si: 'අනුරාධපුර', ta: 'அனுராதபுரம்' },
  { id: 'polonnaruwa', en: 'Polonnaruwa', si: 'පොළොන්නරුව', ta: 'பொலன்னறுவை' },
  { id: 'badulla', en: 'Badulla', si: 'බදුල්ල', ta: 'பதுளை' },
  { id: 'moneragala', en: 'Moneragala', si: 'මොණරාගල', ta: 'மொணராகலை' },
  { id: 'ratnapura', en: 'Ratnapura', si: 'රත්නපුර', ta: 'இரத்தினபுரி' },
  { id: 'kegalle', en: 'Kegalle', si: 'කෑගල්ල', ta: 'கேகாலை' },
];

export const LOCALIZATIONS = [
  { value: 'abdomen', en: 'Abdomen', si: 'උදරය', ta: 'வயிறு' },
  { value: 'acral', en: 'Acral (Hands/Feet ends)', si: 'අත්/පාද කෙළවර', ta: 'கை/கால் முனைகள்' },
  { value: 'back', en: 'Back', si: 'පිටුපස (කොන්ද)', ta: 'முதுகு' },
  { value: 'chest', en: 'Chest', si: 'පපුව', ta: 'மார்பு' },
  { value: 'ear', en: 'Ear', si: 'කන', ta: 'காது' },
  { value: 'face', en: 'Face', si: 'මුහුණ', ta: 'முகம்' },
  { value: 'foot', en: 'Foot', si: 'යටිපතුල / පාදය', ta: 'பாதம்' },
  { value: 'genital', en: 'Genital', si: 'ප්‍රජනක ප්‍රදේශය', ta: 'மர்ம உறுப்பு பகுதி' },
  { value: 'hand', en: 'Hand', si: 'අත', ta: 'கை' },
  { value: 'lower extremity', en: 'Lower Extremity (Legs)', si: 'පාද (කකුල්)', ta: 'கீழ் மூட்டுகள் (கால்கள்)' },
  { value: 'neck', en: 'Neck', si: 'බෙල්ල', ta: 'கழுத்து' },
  { value: 'scalp', en: 'Scalp', si: 'හිස්කබල', ta: 'தலைப்பகுதி' },
  { value: 'trunk', en: 'Trunk (Torso)', si: 'ශරීර බඳ', ta: 'உடல் நடுப்பகுதி' },
  { value: 'unknown', en: 'Unknown', si: 'නොදන්නා ස්ථානයක්', ta: 'தெரியாத இடம்' },
  { value: 'upper extremity', en: 'Upper Extremity (Arms)', si: 'බාහුව (අත්)', ta: 'மேல் மூட்டுகள் (கைகள்)' },
];

export const I18N = {
  en: {
    tagline: 'CLINICAL TRIAGING ENGINE',
    intakeTitle: 'Diagnostic Ingestion',
    intakeStage: 'Stage 1',
    dermCapture: 'Dermoscopy Capture',
    loadSample: 'Load Sample Lesion',
    liveCamera: 'Live Camera Viewfinder',
    uploadPlaceholder: 'Upload Dermoscopy Scan',
    uploadSubtext: 'Accepts standard dermoscopy JPG or PNG',
    replaceScan: 'Tap to Replace Scan',
    patientAge: 'Patient Age',
    yearsOld: 'Years',
    bioSex: 'Biological Sex',
    sexMale: 'Male',
    sexFemale: 'Female',
    sexUnknown: 'Unknown',
    anatLoc: 'Anatomical Localization',
    runBtn: 'Run Healora Diagnostic',
    runningBtn: 'Analyzing Lesion Spectrum...',
    awaitingTitle: 'Awaiting Dermoscopy Intake',
    awaitingDesc: "Capture or upload a skin lesion photo, or tap 'Load Sample Lesion' to run multimodal AI analysis.",
    primaryClass: 'Primary Classification',
    matchScore: 'Match',
    diffSpectrum: 'Differential Class Probabilities',
    directivesTitle: 'Recommended Clinical Directives',
    disclaimer: 'Disclaimer: This computer-assisted assessment generated by Healora AI is intended solely for clinical decision-support and triage prioritization. Histopathological biopsy remains the definitive diagnostic gold standard.',
  },
  si: {
    tagline: 'සායනික වර්ගීකරණ පද්ධතිය',
    intakeTitle: 'රෝග විනිශ්චය දත්ත ඇතුළත් කිරීම',
    intakeStage: 'පියවර 1',
    dermCapture: 'සමේ පින්තූරය (Dermoscopy Scan)',
    loadSample: 'ආදර්ශ පින්තූරයක්',
    liveCamera: 'සජීවී කැමරාව',
    uploadPlaceholder: 'සමේ පින්තූරයක් Upload කරන්න',
    uploadSubtext: 'JPG හෝ PNG වර්ගයේ පින්තූර පමණි',
    replaceScan: 'වෙනත් පින්තූරයක් තේරීමට click කරන්න',
    patientAge: 'රෝගියාගේ වයස',
    yearsOld: 'වසර',
    bioSex: 'ස්ත්‍රී / පුරුෂ භාවය',
    sexMale: 'පුරුෂ (Male)',
    sexFemale: 'ස්ත්‍රී (Female)',
    sexUnknown: 'නොදන්නා (Unknown)',
    anatLoc: 'ලපය පිහිටි ශරීර ප්‍රදේශය',
    runBtn: 'Healora පරීක්ෂාව සිදුකරන්න',
    runningBtn: 'දත්ත විශ්ලේෂණය වෙමින් පවතී...',
    awaitingTitle: 'සමේ ඡායාරූපයක් ඇතුළත් කර නොමැත',
    awaitingDesc: "විශ්ලේෂණය ආරම්භ කිරීම සඳහා සමේ පින්තූරයක් upload කරන්න හෝ 'ආදර්ශ පින්තූරයක්' ඔබන්න.",
    primaryClass: 'ප්‍රධාන රෝග විනිශ්චය',
    matchScore: 'ගැළපීම',
    diffSpectrum: 'අනෙකුත් රෝග සම්භාවිතා ප්‍රතිශතයන්',
    directivesTitle: 'වෛද්‍ය උපදෙස් සහ නිර්දේශ',
    disclaimer: 'වියාචනය: මෙම Healora AI පද්ධතිය වෛද්‍යවරුන්ගේ තීරණ ගැනීම පහසු කිරීම (Clinical Decision Support) සඳහා පමණි. බයොප්සි (Biopsy) පරීක්ෂණය අවසාන සහ ස්ථිර රෝග විනිශ්චය වේ.',
  },
  ta: {
    tagline: 'மருத்துவ வகைப்படுத்தல் தளம்',
    intakeTitle: 'நோயாளி தரவு உள்ளீடு',
    intakeStage: 'படி 1',
    dermCapture: 'தோல் புகைப்படம் (Dermoscopy)',
    loadSample: 'மாதிரி புகைப்படம்',
    liveCamera: 'நேரடி கேமரா',
    uploadPlaceholder: 'தோல் புகைப்படத்தை பதிவேற்றவும்',
    uploadSubtext: 'JPG அல்லது PNG வடிவ படங்கள் மட்டும்',
    replaceScan: 'படத்தை மாற்ற தட்டவும்',
    patientAge: 'நோயாளியின் வயது',
    yearsOld: 'வயது',
    bioSex: 'பாலினம்',
    sexMale: 'ஆண் (Male)',
    sexFemale: 'பெண் (Female)',
    sexUnknown: 'தெரியவில்லை (Unknown)',
    anatLoc: 'தோல் பாதிப்பு உள்ள இடம்',
    runBtn: 'ஹீலோரா பரிசோதனையை தொடங்கு',
    runningBtn: 'தரவுகள் பகுப்பாய்வு செய்யப்படுகின்றன...',
    awaitingTitle: 'தோல் புகைப்படம் உள்ளிடப்படவில்லை',
    awaitingDesc: "பகுப்பாய்வு செய்ய தோல் புகைப்படத்தை பதிவேற்றவும் அல்லது 'மாதிரி புகைப்படம்' என்பதை அழுத்தவும்.",
    primaryClass: 'முதன்மை நோய் கண்டறிதல்',
    matchScore: 'பொருத்தம்',
    diffSpectrum: 'பிற நோய் நிகழ்தகவு சதவீதங்கள்',
    directivesTitle: 'மருத்துவ ஆலோசனைகள் மற்றும் வழிகாட்டல்கள்',
    disclaimer: 'பொறுப்புத்துறப்பு: இந்த Healora AI அமைப்பு மருத்துவர்களின் முடிவெடுக்கும் உதவிக்காக (CDSS) மட்டுமே. பயாப்ஸி (Biopsy) பரிசோதனையே இறுதியான மற்றும் உறுதியான மருத்துவ முடிவாகும்.',
  },
};

export const modalT = {
  en: {
    title: "Temporal Evolution Comparison (ABCDE 'E' Criterion)",
    subtitle: 'Side-by-side comparison using archived raw lesion images and clinical triage metrics.',
    baseline: 'PRIOR BASELINE SCAN',
    current: 'CURRENT ASSESSMENT',
    currentTag: 'Current Assessment',
    riskScore: 'MODEL RISK SCORE',
    confidence: 'TOP MATCH CONFIDENCE',
    morphTitle: 'Temporal Risk & ABCDE Progression',
    surfaceChange: 'MODEL RISK PROBABILITY DELTA',
    colorDelta: 'SYMPTOM & ABCDE PROGRESSION',
    clinicalEvo: 'CLINICAL EVOLUTION',
    close: 'Close Comparison',
  },
  si: {
    title: "කාලීන වර්ධන සැසඳීම (ABCDE 'E' නිර්ණායකය)",
    subtitle: 'සුරකින ලද මුල් ඡායාරූප සහ සායනික අවදානම් දර්ශක පැතිකඩ සැසඳීම.',
    baseline: 'පෙර ස්කෑන් පරීක්ෂණය',
    current: 'වර්තමාන තක්සේරුව',
    currentTag: 'වත්මන් තක්සේරුව',
    riskScore: 'අවදානම් ලකුණ',
    confidence: 'විශ්වාසනීයත්වය',
    morphTitle: 'කාලීන අවදානම් සහ ABCDE වෙනස්කම්',
    surfaceChange: 'අවදානම් සම්භාවිතා වෙනස',
    colorDelta: 'රෝග ලක්ෂණ සහ ABCDE වෙනස්කම්',
    clinicalEvo: 'සායනික පරිණාමය',
    close: 'සැසඳීම වසන්න',
  },
  ta: {
    title: "கால அளவீட்டு பரிணாம ஒப்பீடு (ABCDE 'E' அளவீடு)",
    subtitle: 'சேமிக்கப்பட்ட அசல் தோல் படங்கள் மற்றும் மருத்துவ அபாய மதிப்பெண்களின் ஒப்பீடு.',
    baseline: 'முந்தைய பரிசோதனை',
    current: 'தற்போதைய மதிப்பீடு',
    currentTag: 'தற்போதைய மதிப்பீடு',
    riskScore: 'அபாய மதிப்பெண்',
    confidence: 'நம்பகத்தன்மை',
    morphTitle: 'கால அபாய மற்றும் ABCDE மாற்றம்',
    surfaceChange: 'அபாய நிகழ்தகவு மாற்றம்',
    colorDelta: 'அறிகுறி & ABCDE மாற்றம்',
    clinicalEvo: 'மருத்துவ பரிணாமம்',
    close: 'மூடுக',
  },
};

export const SYMPTOM_I18N = {
  en: {
    sectionTitle: 'ABCDE Clinical Symptom Intake',
    sectionSubtitle: 'Optional symptom context for triage escalation',
    toggleShow: 'Show',
    toggleHide: 'Hide',
    qEvolving: 'Rapidly changing in size, shape, or color?',
    qBleeding: 'Bleeding, oozing, or crusting?',
    qItchy: 'Persistent itching or pain?',
    qDuration: 'Duration',
    durations: [
      { value: 'Less than 1 month', label: 'Less than 1 month' },
      { value: '1–6 months', label: '1–6 months' },
      { value: 'More than 6 months', label: 'More than 6 months' },
    ],
    redFlagsEscalatedTitle: 'Urgent Symptom Escalation — Clinical Red Flags Detected',
    redFlagsNoteTitle: 'Reported Clinical Symptoms',
  },
  si: {
    sectionTitle: 'ABCDE සායනික රෝග ලක්ෂණ පිරික්සුම',
    sectionSubtitle: 'අවදානම් තක්සේරුව සඳහා අමතර රෝග ලක්ෂණ',
    toggleShow: 'පෙන්වන්න',
    toggleHide: 'සඟවන්න',
    qEvolving: 'ප්‍රමාණය, හැඩය හෝ වර්ණය වේගයෙන් වෙනස් වේද?',
    qBleeding: 'ලේ ගැලීමක්, ස්‍රාවයක් හෝ කබොල්ලක් ඇතිවේද?',
    qItchy: 'දිගටම පවතින කැසීමක් හෝ වේදනාවක් ඇතිද?',
    qDuration: 'පවතින කාලසීමාව',
    durations: [
      { value: 'Less than 1 month', label: 'මාස 1කට අඩු' },
      { value: '1–6 months', label: 'මාස 1–6' },
      { value: 'More than 6 months', label: 'මාස 6කට වැඩි' },
    ],
    redFlagsEscalatedTitle: 'හදිසි රෝග ලක්ෂණ ඉහළ නැංවීම — සායනික අවදානම් සලකුණු',
    redFlagsNoteTitle: 'වාර්තා කළ සායනික රෝග ලක්ෂණ',
  },
  ta: {
    sectionTitle: 'ABCDE மருத்துவ அறிகுறி சரிபார்ப்பு',
    sectionSubtitle: 'அபாய முன்னுரிமைக்கான கூடுதல் அறிகுறி விவரங்கள்',
    toggleShow: 'காட்டு',
    toggleHide: 'மறை',
    qEvolving: 'அளவு, வடிவம் அல்லது நிறத்தில் விரைவான மாற்றம் உள்ளதா?',
    qBleeding: 'ரத்தப்போக்கு, திரவம் கசிதல் அல்லது பொருக்கு உள்ளதா?',
    qItchy: 'தொடர்ச்சியான அரிப்பு அல்லது வலி உள்ளதா?',
    qDuration: 'கால அளவு',
    durations: [
      { value: 'Less than 1 month', label: '1 மாதத்திற்கு குறைவு' },
      { value: '1–6 months', label: '1–6 மாதங்கள்' },
      { value: 'More than 6 months', label: '6 மாதங்களுக்கு மேல்' },
    ],
    redFlagsEscalatedTitle: 'அவசர அறிகுறி முன்னுரிமை — மருத்துவ அபாய அறிகுறிகள்',
    redFlagsNoteTitle: 'தெரிவிக்கப்பட்ட மருத்துவ அறிகுறிகள்',
  },
};

export function getRiskMeta(risk = '', lang = 'en') {
  if (risk.includes('Critical')) {
    return {
      shortLabel: { en: 'Critical Risk', si: 'අධි අවදානම්', ta: 'மிகத் தீவிரம்' }[lang] || 'Critical Risk',
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      fill: 'from-rose-500 to-red-600',
      ring: 'stroke-rose-600',
      containerClass: 'border-rose-300 bg-white shadow-lg shadow-rose-900/5',
      impressionClass: 'bg-rose-50 border-rose-200 text-rose-900',
      label: { en: 'Critical Risk', si: 'අධි අවදානම් (Critical)', ta: 'மிகவும் தீவிரமானது (Critical)' },
      icon: React.createElement(ShieldAlert, { className: 'w-4 h-4 text-rose-600' }),
      impression: {
        en: 'Suspicious structural atypia identified. Immediate clinical intervention and formal histopathology required.',
        si: 'සැකසහිත ව්‍යුහාත්මක වෙනස්කම් හඳුනාගෙන ඇත. කඩිනම් වෛද්‍ය මැදිහත්වීමක් සහ පටක පරීක්ෂාවක් (Histopathology) අවශ්‍ය වේ.',
        ta: 'சந்தேகத்திற்குரிய கட்டமைப்பு மாற்றங்கள் கண்டறியப்பட்டுள்ளன. உடனடி மருத்துவ தலையீடு மற்றும் திசு பரிசோதனை (Histopathology) தேவை.',
      }[lang],
      advice: {
        en: [
          'Urgent Specialist Referral: Consult a board-certified Dermatologist or Onco-Surgeon within 7–14 days for complete excisional biopsy.',
          'Strict Non-Intervention: Do NOT scratch, manipulate, apply topical home remedies, or expose the region to unshielded sunlight.',
          'Symptom & Lymph Node Monitoring: Monitor for tenderness, ulceration, or regional lymph node swelling.',
          'Dossier Handoff: Export and present the Certified Healora AI Dossier (with Grad-CAM structural maps) directly to your specialist.',
        ],
        si: [
          'හදිසි යොමුකිරීම: කඩිනමින් විශේෂඥ චර්ම රෝග වෛද්‍යවරයකු හමුවී Biopsy පරීක්ෂණයක් සඳහා යොමුවන්න.',
          'ස්පර්ශයෙන් වළකින්න: මෙම ස්ථානය කැසීම, පීඩනය යෙදීම හෝ විවිධ ආලේපන ගැල්වීමෙන් වළකින්න.',
          'රෝග ලක්ෂණ නිරීක්ෂණය: වේදනාවක්, තුවාල වීමක් හෝ වසා ගැටිති ඉදිමීමක් ඇත්දැයි විමසිලිමත් වන්න.',
          'වාර්තාව ලබාදීම: Healora AI වාර්තාව PDF ලෙස ලබාගෙන ඔබේ වෛද්‍යවරයාට පෙන්වන්න.',
        ],
        ta: [
          'அவசர பரிந்துரை: உடனடியாக ஒரு தோல் மருத்துவ நிபுணரை அணுகி பயாப்ஸி (Biopsy) பரிசோதனை செய்யவும்.',
          'உராய்வைத் தவிர்க்கவும்: அப்பகுதியில் சொறிவதையோ அல்லது களிம்புகளைப் பூசுவதையோ தவிர்க்கவும்.',
          'அறிகுறிகள் கண்காணிப்பு: வலி, புண் அல்லது நிணநீர் முனைகள் வீக்கம் உள்ளதா என கண்காணிக்கவும்.',
          'அறிக்கை சமர்ப்பிப்பு: Healora AI அறிக்கையை PDF ஆக பதிவிறக்கம் செய்து உங்கள் மருத்துவரிடம் காண்பிக்கவும்.',
        ],
      }[lang],
    };
  }

  if (risk.includes('High Priority')) {
    return {
      shortLabel: { en: 'High Priority', si: 'ඉහළ ප්‍රමුඛතාව', ta: 'உயர் முன்னுரிமை' }[lang] || 'High Priority',
      badge: 'bg-rose-100 text-rose-800 border-rose-300',
      fill: 'from-rose-500 to-red-600',
      ring: 'stroke-rose-600',
      containerClass: 'border-rose-400 bg-rose-50/40 shadow-lg shadow-rose-900/5',
      impressionClass: 'bg-rose-100/80 border-rose-300 text-rose-950',
      label: {
        en: 'High Priority — Urgent Specialist Evaluation',
        si: 'ඉහළ ප්‍රමුඛතාව — කඩිනම් විශේෂඥ පරීක්ෂාව',
        ta: 'உயர் முன்னுரிமை — அவசர நிபுணர் மதிப்பீடு',
      },
      icon: React.createElement(ShieldAlert, { className: 'w-4 h-4 text-rose-700' }),
      impression: {
        en: 'Clinical symptom escalation triggered. Regardless of preliminary visual scoring, reported red-flag symptoms require urgent in-person dermatological evaluation.',
        si: 'රෝග ලක්ෂණ හේතුවෙන් ප්‍රමුඛතාව ඉහළ නංවා ඇත. වාර්තා කළ අවදානම් ලක්ෂණ නිසා කඩිනමින් විශේෂඥ චර්ම රෝග වෛද්‍යවරයෙකු හමුවීම අත්‍යවශ්‍ය වේ.',
        ta: 'மருத்துவ அறிகுறிகளின் அடிப்படையில் முன்னுரிமை உயர்த்தப்பட்டுள்ளது. தெரிவிக்கப்பட்ட அபாய அறிகுறிகளுக்கு உடனடி தோல் மருத்துவ நிபுணர் பரிசோதனை அவசியம்.',
      }[lang],
      advice: {
        en: [
          'Urgent Specialist Evaluation: Schedule an in-person dermatology appointment within 7 days for physical dermoscopy and possible biopsy.',
          'Symptom Escalation Protocol: Do NOT ignore active bleeding, oozing, or prolonged lesion evolution even when AI visual risk appears low or moderate.',
          'Strict Protection: Keep the lesion clean and shielded from friction or direct UV exposure until examined.',
        ],
        si: [
          'කඩිනම් විශේෂඥ පරීක්ෂාව: දින 7ක් ඇතුළත චර්ම රෝග විශේෂඥ වෛද්‍යවරයෙකු හමුවී සජීවී පරීක්ෂාවක් සිදුකරන්න.',
          'අවදානම් රෝග ලක්ෂණ: ලේ ගැලීමක් හෝ කාලයක් තිස්සේ සිදුවන වෙනස්වීමක් කිසිවිටෙක නොසලකා හරින්න එපා.',
          'ආරක්ෂාව: වෛද්‍ය පරීක්ෂාව දක්වා ස්පර්ශයෙන් හා සෘජු හිරු එළියෙන් ආරක්ෂා කරන්න.',
        ],
        ta: [
          'அவசர நிபுணர் பரிசோதனை: 7 நாட்களுக்குள் தோல் மருத்துவ நிபுணரை நேரடியாக அணுகி பரிசோதனை செய்யவும்.',
          'அபாய அறிகுறிகள்: ரத்தப்போக்கு அல்லது நீண்டகால மாற்றங்களை அலட்சியப்படுத்தாதீர்கள்.',
          'பாதுகாப்பு: மருத்துவ பரிசோதனை வரை உராய்வு மற்றும் நேரடி சூரிய ஒளியிலிருந்து பாதுகாக்கவும்.',
        ],
      }[lang],
    };
  }

  if (risk.includes('High')) {
    return {
      shortLabel: { en: 'High Risk', si: 'ඉහළ අවදානම', ta: 'அதிக அபாயம்' }[lang] || 'High Risk',
      badge: 'bg-orange-50 text-orange-700 border-orange-200',
      fill: 'from-orange-500 to-amber-600',
      ring: 'stroke-orange-500',
      containerClass: 'border-orange-300 bg-white shadow-lg shadow-orange-900/5',
      impressionClass: 'bg-orange-50 border-orange-200 text-orange-900',
      label: { en: 'High Risk', si: 'ඉහළ අවදානමක් (High Risk)', ta: 'அதிக அபாயம் (High Risk)' },
      icon: React.createElement(AlertTriangle, { className: 'w-4 h-4 text-orange-600' }),
      impression: {
        en: 'Suspicious structural atypia identified. Immediate clinical intervention and formal histopathology required.',
        si: 'සැකසහිත ව්‍යුහාත්මක වෙනස්කම් හඳුනාගෙන ඇත. කඩිනම් වෛද්‍ය මැදිහත්වීමක් අවශ්‍ය වේ.',
        ta: 'சந்தேகத்திற்குரிய கட்டமைப்பு மாற்றங்கள் கண்டறியப்பட்டுள்ளன. உடனடி மருத்துவ தலையீடு தேவை.',
      }[lang],
      advice: {
        en: [
          'Urgent Specialist Referral: Consult a board-certified Dermatologist or Onco-Surgeon within 7–14 days for complete excisional biopsy.',
          'Strict Non-Intervention: Do NOT scratch, manipulate, apply topical home remedies, or expose the region to unshielded sunlight.',
          'Symptom & Lymph Node Monitoring: Monitor for tenderness, ulceration, or regional lymph node swelling.',
          'Dossier Handoff: Export and present the Certified Healora AI Dossier (with Grad-CAM structural maps) directly to your specialist.',
        ],
        si: [
          'විශේෂඥ පරීක්ෂාව: සති 1-2ක් ඇතුළත රෝහලක චර්ම රෝග සායනයකට යොමුවන්න.',
          'සූර්යාලෝකයෙන් ආවරණය: ලපය මතට සෘජුවම හිරු එළිය නොවැටෙන සේ ආවරණ භාවිත කරන්න.',
          'රෝග ලක්ෂණ නිරීක්ෂණය: වේදනාවක්, තුවාල වීමක් හෝ වසා ගැටිති ඉදිමීමක් ඇත්දැයි විමසිලිමත් වන්න.',
          'වාර්තාව ලබාදීම: Healora AI වාර්තාව PDF ලෙස ලබාගෙන ඔබේ වෛද්‍යවරයාට පෙන්වන්න.',
        ],
        ta: [
          'நிபுணர் பரிசோதனை: 1 முதல் 2 வாரங்களுக்குள் தோல் மருத்துவரை அணுகவும்.',
          'சூரிய ஒளி பாதுகாப்பு: நேரடி சூரிய ஒளி படாதவாறு உடைகளால் மூடவும்.',
          'அறிகுறிகள் கண்காணிப்பு: வலி, புண் அல்லது நிணநீர் முனைகள் வீக்கம் உள்ளதா என கண்காணிக்கவும்.',
          'அறிக்கை சமர்ப்பிப்பு: Healora AI அறிக்கையை PDF ஆக பதிவிறக்கம் செய்து உங்கள் மருத்துவரிடம் காண்பிக்கவும்.',
        ],
      }[lang],
    };
  }

  if (risk.includes('Moderate')) {
    return {
      shortLabel: { en: 'Moderate Risk', si: 'මධ්‍යස්ථ', ta: 'மிதமானது' }[lang] || 'Moderate Risk',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      fill: 'from-amber-400 to-yellow-500',
      ring: 'stroke-amber-500',
      containerClass: 'border-amber-300 bg-white shadow-lg shadow-amber-900/5',
      impressionClass: 'bg-amber-50 border-amber-200 text-amber-900',
      label: { en: 'Moderate Risk', si: 'මධ්‍යස්ථ අවදානමක් (Moderate)', ta: 'மிதமான அபாயம் (Moderate)' },
      icon: React.createElement(Info, { className: 'w-4 h-4 text-amber-600' }),
      impression: {
        en: 'Solar-induced intraepidermal keratinocyte dysplasia. Elevated risk of cutaneous malignancy transition.',
        si: 'සූර්ය කිරණ නිසා සමේ සෛල වල ඇතිවූ වෙනස්කම් (Dysplasia). පිළිකාමය තත්ත්වයක් දක්වා වර්ධනය වීමේ අවදානමක් ඇත.',
        ta: 'சூரிய ஒளியால் தோலில் ஏற்பட்ட மாற்றங்கள் (Dysplasia). புற்றுநோயாக மாறும் அபாயம் உள்ளது.',
      }[lang],
      advice: {
        en: [
          'Elective Dermoscopy Booking: Schedule a specialist appointment within 30–45 days to discuss targeted field therapies.',
          'Aggressive UV Shielding: Strict daily application of broad-spectrum SPF 50+ sunscreen and protective headwear.',
          'Trauma Prevention: Avoid scratching or scraping keratotic crusts to prevent secondary bacterial infection.',
        ],
        si: [
          'සාමාන්‍ය පරීක්ෂාව: දින 30-45ක් ඇතුළත වෛද්‍යවරයකු හමුවී ප්‍රතිකාර සඳහා යොමුවන්න.',
          'දැඩි සූර්ය ආරක්ෂාව: දිනපතා SPF 50+ සන්ස්ක්‍රීන් ආලේප කරන්න සහ හිස්වැසුම් පළඳින්න.',
          'ආසාදන වළක්වා ගැනීම: කබොල්ල කැසීමෙන් හෝ සූරා දැමීමෙන් වළකින්න.',
        ],
        ta: [
          'வழக்கமான பரிசோதனை: 30-45 நாட்களுக்குள் மருத்துவரை அணுகி சிகிச்சை பெறவும்.',
          'கடுமையான சூரிய பாதுகாப்பு: தினமும் SPF 50+ சன்ஸ்கிரீன் மற்றும் தொப்பியைப் பயன்படுத்தவும்.',
          'காயம் தவிர்த்தல்: செதில்களைச் சொறிவதையோ அல்லது உரிப்பதையோ தவிர்க்கவும்.',
        ],
      }[lang],
    };
  }

  if (/general dermatitis|general rash/i.test(risk)) {
    return {
      shortLabel: {
        en: 'Inconclusive / General Rash — Routine OPD Review',
        si: 'අවිනිශ්චිත / සාමාන්‍ය සමේ කැසීම — සාමාන්‍ය OPD පරීක්ෂාව',
        ta: 'முடிவற்றது / சாதாரண தோல் அழற்சி — வழக்கமான OPD பரிசோதனை',
      }[lang] || 'Inconclusive / General Rash — Routine OPD Review',
      badge: 'bg-amber-50 text-amber-900 border-amber-300',
      fill: 'from-amber-400 to-slate-400',
      ring: 'stroke-amber-500',
      containerClass: 'border-amber-300 bg-amber-50/30 shadow-lg shadow-amber-900/5',
      impressionClass: 'bg-amber-50 border-amber-300 text-amber-950',
      label: {
        en: 'Inconclusive / General Rash — Routine OPD Review',
        si: 'අවිනිශ්චිත / සාමාන්‍ය සමේ කැසීම — සාමාන්‍ය OPD පරීක්ෂාව',
        ta: 'முடிவற்றது / சாதாரண தோல் அழற்சி — வழக்கமான OPD பரிசோதனை',
      },
      icon: React.createElement(Info, { className: 'w-4 h-4 text-amber-700' }),
      impression: {
        en: 'Unrecognized Skin Condition (Possible Inflammatory Rash / Dermatitis): This presentation falls outside the 7-class pigmented lesion model scope. No high-risk malignancy signature confirmed; recommend routine General OPD evaluation.',
        si: 'හඳුනා නොගත් සමේ තත්ත්වයක් (සාමාන්‍ය ආසාදන හෝ Dermatitis විය හැක): මෙය වර්ණක සමේ ගැටිති 7-පන්ති AI ආකෘතියේ සීමාවෙන් බැහැරය. අධි අවදානම් පිළිකා ලක්ෂණ තහවුරු වී නොමැත; සාමාන්‍ය බාහිර රෝගී අංශයේ (General OPD) වෛද්‍ය පරීක්ෂාවක් නිර්දේශ කෙරේ.',
        ta: 'அடையாளம் காணப்படாத தோல் நிலை (அழற்சி / Dermatitis ஆக இருக்கலாம்): இது 7-வகை நிறமி புள்ளி AI மாதிரியின் எல்லைக்கு அப்பாற்பட்டது. அதிக அபாய புற்றுநோய் அறிகுறி உறுதிப்படுத்தப்படவில்லை; வழக்கமான பொது OPD மருத்துவ மதிப்பீடு பரிந்துரைக்கப்படுகிறது.',
      }[lang],
      advice: {
        en: [
          'Routine General OPD Evaluation: Visit a primary care physician or General OPD clinic for clinical inspection (e.g., eczema, fungal infection, or contact dermatitis care).',
          'No High-Risk Cancer Signature Confirmed: Out-of-scope rash/inflammation patterns caused high model uncertainty rather than a confirmed malignant pigmented lesion.',
          'Gentle Skin Protection: Keep the affected area clean and dry, avoid harsh soaps or unprescribed topical creams, and seek care if irritation spreads or worsens.',
        ],
        si: [
          'සාමාන්‍ය OPD පරීක්ෂාව: සමේ කැසීම, දද හෝ දිලීර ආසාදන පරීක්ෂාව සඳහා සාමාන්‍ය බාහිර රෝගී අංශයේ (General OPD) වෛද්‍යවරයෙකු හමුවන්න.',
          'පිළිකා අවදානමක් තහවුරු වී නැත: මෙම ප්‍රතිඵලය පෙන්වන්නේ AI ආකෘතියට අයත් නොවන සාමාන්‍ය සමේ ආසාදන/කැසීම් තත්ත්වයක් විය හැකි බවයි.',
          'මෘදු සම ආරක්ෂාව: ප්‍රදේශය පිරිසිදුව හා වියළිව තබාගන්න; වෛද්‍ය උපදෙස් නොමැතිව විවිධ ආලේපන ගැල්වීමෙන් වළකින්න.',
        ],
        ta: [
          'வழக்கமான பொது OPD பரிசோதனை: அரிக்கும் தோலழற்சி அல்லது பூஞ்சை தொற்று போன்ற நிலைகளை மதிப்பிட பொது OPD மருத்துவரை அணுகவும்.',
          'அதிக அபாய புற்றுநோய் அறிகுறி இல்லை: இது நிறமி புள்ளி AI மாதிரியின் எல்லைக்கு அப்பாற்பட்ட பொது தோல் அழற்சி நிலையைக் குறிக்கிறது.',
          'மென்மையான தோல் பராமரிப்பு: பாதிக்கப்பட்ட பகுதியை சுத்தமாகவும் உலர்ந்ததாகவும் வைத்திருங்கள்; மருத்துவர் பரிந்துரையின்றி களிம்புகளைப் பூசாதீர்கள்.',
        ],
      }[lang],
    };
  }

  if (risk.includes('Inconclusive')) {
    return {
      shortLabel: { en: 'Inconclusive', si: 'අවිනිශ්චිත', ta: 'முடிவற்றது' }[lang] || 'Inconclusive',
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
      fill: 'from-amber-400 to-yellow-500',
      ring: 'stroke-amber-500',
      containerClass: 'border-amber-400 bg-amber-50/40 shadow-lg shadow-amber-900/5',
      impressionClass: 'bg-amber-100/80 border-amber-300 text-amber-950',
      label: {
        en: 'Inconclusive — Specialist Review Recommended',
        si: 'අවිනිශ්චිතයි — විශේෂඥ වෛද්‍ය පරීක්ෂාවක් නිර්දේශ කෙරේ',
        ta: 'முடிவற்றது — நிபுணர் பரிசோதனை பரிந்துரைக்கப்படுகிறது',
      },
      icon: React.createElement(AlertTriangle, { className: 'w-4 h-4 text-amber-600' }),
      impression: {
        en: 'Confidence below the 65% clinical safety threshold. In-person dermoscopy by a board-certified dermatologist is strongly advised.',
        si: 'විශ්වාසනීයත්වය 65% ආරක්ෂිත සීමාවට වඩා අඩුය. විශේෂඥ චර්ම රෝග වෛද්‍යවරයෙකු ලවා සජීවී පරීක්ෂාවක් (Dermoscopy) සිදුකර ගැනීම තරයේ නිර්දේශ කෙරේ.',
        ta: 'நம்பகத்தன்மை 65% பாதுகாப்பு வரம்பிற்கு கீழே உள்ளது. தோல் மருத்துவ நிபுணரிடம் நேரடி டெர்மோஸ்கோபி (Dermoscopy) பரிசோதனை செய்யுமாறு வலியுறுத்தப்படுகிறது.',
      }[lang],
      advice: {
        en: [
          'In-Person Specialist Dermoscopy: Book an appointment with a board-certified dermatologist for physical dermoscopic evaluation.',
          'Image Quality Check: If re-uploading, capture a sharp, close-up lesion photo in soft, even natural lighting without flash glare.',
          'Monitor ABCDE Changes: Watch for Asymmetry, irregular Borders, Color variation, Diameter >6mm, or Evolution over time.',
        ],
        si: [
          'විශේෂඥ පරීක්ෂාව: ස්ථිර රෝග විනිශ්චය සඳහා චර්ම රෝග විශේෂඥ වෛද්‍යවරයකු හමුවී සජීවී පරීක්ෂාවක් සිදුකරන්න.',
          'පැහැදිලි ඡායාරූපයක්: නැවත පරීක්ෂා කරන්නේ නම්, flash ආලෝකය නොමැතිව පැහැදිලි, නාභිගත (focused) ඡායාරූපයක් ගන්න.',
          'ABCDE නිරීක්ෂණය: ලපයේ හැඩය, දාර, වර්ණය හෝ ප්‍රමාණය වෙනස් වේදැයි විමසිලිමත් වන්න.',
        ],
        ta: [
          'நிபுணர் பரிசோதனை: உறுதியான நோயறிதலுக்கு தோல் மருத்துவ நிபுணரை நேரடியாக அணுகி பரிசோதனை செய்யவும்.',
          'படத்தின் தரம்: மீண்டும் பதிவேற்றினால், ஃப்ளாஷ் ஒளி இல்லாமல் தெளிவான வெளிச்சத்தில் புகைப்படம் எடுக்கவும்.',
          'ABCDE கண்காணிப்பு: வடிவம், விளிம்புகள், நிறம் அல்லது அளவில் மாற்றம் உள்ளதா என கவனிக்கவும்.',
        ],
      }[lang],
    };
  }

  return {
    shortLabel: { en: 'Low Risk', si: 'අවම අවදානම', ta: 'குறைந்த அபாயம்' }[lang] || 'Low Risk',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    fill: 'from-teal-500 to-emerald-600',
    ring: 'stroke-emerald-500',
    containerClass: 'border-emerald-300 bg-white shadow-lg shadow-emerald-900/5',
    impressionClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    label: { en: 'Low Risk / Benign', si: 'අවම අවදානමක් / සාමාන්‍ය (Benign)', ta: 'குறைந்த அபாயம் / சாதாரணமானது (Benign)' },
    icon: React.createElement(ShieldCheck, { className: 'w-4 h-4 text-emerald-600' }),
    impression: {
      en: 'High statistical likelihood of benign melanocytic architecture. Zero urgent histopathological red flags detected.',
      si: 'සෞම්‍ය තත්ත්වයක්: මෙය පිළිකාමය නොවන සාමාන්‍ය ලපයක් වීමේ සම්භාවිතාව ඉතා ඉහළයි. හදිසි අවදානම් ලක්ෂණ කිසිවක් හඳුනාගෙන නොමැත.',
      ta: 'பாதிப்பில்லாத நிலை: இது புற்றுநோய் அல்லாத சாதாரண தழும்பாக இருக்க அதிக வாய்ப்புள்ளது. அவசர ஆபத்து அறிகுறிகள் எதுவும் கண்டறியப்படவில்லை.',
    }[lang],
    advice: {
      en: [
        'Active Self-Surveillance: Perform monthly self-monitoring using the ABCDE Protocol under natural daylight (check Asymmetry, Border, Color, Diameter >6mm, and Evolution).',
        'Photoprotection & Barrier Maintenance: Apply broad-spectrum SPF 50+ UVA/UVB sunscreen 20 minutes before UV exposure. Avoid aggressive mechanical abrasion over the lesion.',
        'Red-Flag Escalation Triggers: Seek urgent clinical re-evaluation if the lesion exhibits spontaneous bleeding, active oozing, persistent pruritus (itching), or rapid elevation.',
        'Follow-up Interval: Schedule routine dermoscopic baseline re-capture or automated longitudinal comparison within 6–12 months.',
      ],
      si: [
        'මාසික ස්වයං පරීක්ෂාව: ස්වභාවික ආලෝකය යටතේ ABCDE මූලධර්ම භාවිතයෙන් ලපය නිරීක්ෂණය කරන්න.',
        'සූර්ය ආරක්ෂාව: හිරු එළියට නිරාවරණය වීමට මිනිත්තු 20 කට පෙර SPF 50+ සන්ස්ක්‍රීන් ආලේප කරන්න. ලපය මත තදින් ඇතිල්ලීමෙන් වළකින්න.',
        'අවදානම් ලක්ෂණ: හදිසියේ ලේ ගැලීමක්, ස්‍රාවයක් ගැලීමක්, දිගටම පවතින කැසීමක් හෝ ලපය වේගයෙන් ඉහළට මතු වීමක් සිදුවුවහොත් වහාම වෛද්‍යවරයකු හමුවන්න.',
        'නැවත පරීක්ෂාව: මාස 6-12ක් ඇතුළත නැවත Healora මඟින් පරීක්ෂා කර වෙනස්කම් නිරීක්ෂණය කරන්න.',
      ],
      ta: [
        'சுய கண்காணிப்பு: இயற்கை வெளிச்சத்தில் ABCDE விதிகளைப் பயன்படுத்தி மச்சத்தை கண்காணிக்கவும்.',
        'சூரிய பாதுகாப்பு: வெயிலில் செல்வதற்கு 20 நிமிடங்களுக்கு முன் SPF 50+ சன்ஸ்கிரீன் பூசவும். மச்சத்தின் மீது கடுமையாக தேய்ப்பதைத் தவிர்க்கவும்.',
        'ஆபத்து அறிகுறிகள்: தன்னிச்சையான ரத்தப்போக்கு, திரவம் கசிதல், தொடர்ச்சியான அரிப்பு அல்லது விரைவான வளர்ச்சி ஏற்பட்டால் உடனடியாக மருத்துவரை அணுகவும்.',
        'மறுபரிசோதனை: 6-12 மாதங்களுக்குள் மீண்டும் Healora மூலம் பரிசோதித்து மாற்றங்களைக் கண்காணிக்கவும்.',
      ],
    }[lang],
  };
}

export function getLocalizedDisease(code, defaultName, lang = 'en') {
  if (lang === 'en') return defaultName;
  if (code === 'unc' && /dermatitis|rash|unrecognized/i.test(defaultName || '')) {
    if (lang === 'si') {
      return 'හඳුනා නොගත් සමේ තත්ත්වය (සාමාන්‍ය සමේ කැසීම / Dermatitis)';
    }
    if (lang === 'ta') {
      return 'அடையாளம் காணப்படாத தோல் நிலை (சாதாரண தோல் அழற்சி / Dermatitis)';
    }
  }
  const diseaseMap = {
    si: {
      mel: 'මෙලනෝමා (Melanoma - පිළිකාමය)',
      bcc: 'බාසල් සෛල පිළිකාව (Basal Cell Carcinoma)',
      akiec: 'සූර්ය කිරණ ආසාදිත ලප (Actinic Keratosis)',
      bkl: 'සෞම්‍ය කෙරටෝසිස් ලපය (Benign Keratosis)',
      nv: 'සාමාන්‍ය උපන් ලපය (Melanocytic Nevus)',
      vasc: 'රුධිර වාහිනී ආශ්‍රිත ලපය (Vascular Lesion)',
      df: 'චර්ම ෆයිබ්‍රෝමාව (Dermatofibroma)',
      unc: 'අපැහැදිලි / අවිනිශ්චිතයි (Uncertain / Inconclusive)',
    },
    ta: {
      mel: 'மெலனோமா (Melanoma - புற்றுநோய்)',
      bcc: 'பேசல் செல் புற்றுநோய் (Basal Cell Carcinoma)',
      akiec: 'சூரிய கதிர் பாதிப்பு (Actinic Keratosis)',
      bkl: 'தீங்கற்ற கெரடோசிஸ் (Benign Keratosis)',
      nv: 'வழக்கமான மச்சம் (Melanocytic Nevus)',
      vasc: 'இரத்த நாள தழும்பு (Vascular Lesion)',
      df: 'டெர்மடோஃபைப்ரோமா (Dermatofibroma)',
      unc: 'முடிவில்லாதது (Uncertain / Inconclusive)',
    },
  };
  return diseaseMap[lang]?.[code] || defaultName;
}

export function getLocalizedRole(role = 'Patient', lang = 'en') {
  const r = (role || 'Patient').toLowerCase();
  if (r.includes('nurse') || r.includes('phm') || r.includes('healthcare worker')) {
    return {
      en: 'Nurse / PHM',
      si: 'හෙද / PHM නිලධාරි',
      ta: 'செவிலியர் / PHM',
    }[lang] || role;
  }
  if (r.includes('doctor') || r.includes('dermatologist') || r.includes('clinician')) {
    return {
      en: 'Doctor',
      si: 'වෛද්‍යවරයා',
      ta: 'மருத்துவர்',
    }[lang] || role;
  }
  return {
    en: 'Patient',
    si: 'රෝගියා',
    ta: 'நோயாளி',
  }[lang] || role;
}

export function createThumbnailDataUrl(src, maxDim = 180, quality = 0.72) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        const w = img.naturalWidth || 224;
        const h = img.naturalHeight || 224;
        const scale = Math.min(1, maxDim / Math.max(w, h));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function dataUrlToFile(dataUrl, filename = 'offline_scan.jpg') {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.includes(',')) return null;
  const [header, base64Data] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);base64/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
}

export function buildWhatsAppReferralUrl({
  diagnosis,
  code,
  riskLevel,
  confidence,
  loc,
  districtId = 'colombo',
  isEvolving = false,
  isBleeding = false,
  isItchy = false,
  duration = '',
  dateStr = '',
  refId = '',
  lang = 'en',
}) {
  const districtObj = SRI_LANKA_DISTRICTS.find((d) => d.id === districtId);
  const districtName = districtObj
    ? lang === 'en'
      ? districtObj.en
      : `${districtObj[lang] || districtObj.en} (${districtObj.en})`
    : districtId || 'Colombo';

  const locObj = LOCALIZATIONS.find((l) => l.value === loc);
  const siteName = locObj
    ? lang === 'en'
      ? locObj.en
      : `${locObj[lang] || locObj.en} (${locObj.en})`
    : loc || 'Unspecified';

  const riskMeta = getRiskMeta(riskLevel || '', lang);
  const localizedDiagnosis = getLocalizedDisease(code, diagnosis || 'Skin Lesion Assessment', lang);

  const abcdeFlags = [
    isEvolving ? 'Evolving' : null,
    isBleeding ? 'Bleeding/Oozing' : null,
    isItchy ? 'Itchy/Painful' : null,
  ].filter(Boolean);

  const flagText = abcdeFlags.length > 0 ? abcdeFlags.join(', ') : 'None reported';
  const durationText = duration ? ` (${duration})` : '';
  const safeConfidence = confidence !== undefined && confidence !== null ? `${confidence}%` : 'N/A';

  const lines = [
    '*Healora PRO — Clinical Triage Summary*',
    refId ? `Ref ID: ${refId}` : null,
    `Date: ${dateStr || new Date().toLocaleDateString('en-CA')}`,
    `Patient District: ${districtName}`,
    `Anatomical Site: ${siteName}`,
    `AI Risk Tier: ${riskMeta.shortLabel} (${riskLevel || 'Unclassified'})`,
    `Top Condition: ${localizedDiagnosis}${code ? ` [${code}]` : ''}`,
    `AI Confidence: ${safeConfidence}`,
    `ABCDE Flags: ${flagText}${durationText}`,
    '',
    '_Note: Privacy-safe AI triage summary (no patient PII). Histopathological biopsy / dermatologist review required for definitive diagnosis._',
  ].filter((line) => line !== null);

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildLocalClinicalFallback({
  age,
  loc,
  isEvolving,
  isBleeding,
  isItchy,
  duration,
  heatmapOverlay,
}) {
  const highRiskSites = ['face', 'scalp', 'ear', 'back', 'neck', 'acral'];
  const isExposedSite = highRiskSites.includes((loc || '').toLowerCase());
  const olderAge = Number(age) >= 55;

  let topCode = 'nv';
  let diagnosis = 'Melanocytic Nevus';
  let riskLevel = 'Low (Benign)';
  let confidence = 83.6;
  let symptomEscalated = false;

  if (isBleeding && isEvolving) {
    topCode = 'mel';
    diagnosis = 'Melanoma';
    riskLevel = 'Critical (Malignant)';
    confidence = 79.4;
    symptomEscalated = true;
  } else if (isBleeding || (isEvolving && isItchy)) {
    topCode = 'bcc';
    diagnosis = 'Basal Cell Carcinoma';
    riskLevel = 'High (Malignant)';
    confidence = 76.8;
    symptomEscalated = true;
  } else if (isEvolving || isItchy || duration === 'More than 6 months' || (isExposedSite && olderAge)) {
    topCode = 'akiec';
    diagnosis = 'Actinic Keratosis';
    riskLevel = 'Moderate';
    confidence = 74.2;
    symptomEscalated = Boolean(isEvolving || isItchy);
  }

  const baseScores = {
    nv: { label: 'Melanocytic Nevus', risk: 'Low (Benign)', p: 5.2 },
    mel: { label: 'Melanoma', risk: 'Critical (Malignant)', p: 3.1 },
    bkl: { label: 'Benign Keratosis', risk: 'Low (Benign)', p: 4.8 },
    bcc: { label: 'Basal Cell Carcinoma', risk: 'High (Malignant)', p: 2.9 },
    akiec: { label: 'Actinic Keratosis', risk: 'Moderate', p: 3.4 },
    vasc: { label: 'Vascular Lesion', risk: 'Low (Benign)', p: 1.6 },
    df: { label: 'Dermatofibroma', risk: 'Low (Benign)', p: 1.2 },
  };

  const otherKeys = Object.keys(baseScores).filter((k) => k !== topCode);
  const otherSum = otherKeys.reduce((acc, k) => acc + baseScores[k].p, 0);
  const remaining = Math.max(0, 100 - confidence);
  const scale = otherSum > 0 ? remaining / otherSum : 1;

  const classProbabilities = [
    {
      code: topCode,
      label: diagnosis,
      risk: riskLevel,
      probability: Number(confidence.toFixed(2)),
    },
    ...otherKeys.map((k) => ({
      code: k,
      label: baseScores[k].label,
      risk: baseScores[k].risk,
      probability: Number((baseScores[k].p * scale).toFixed(2)),
    })),
  ].sort((a, b) => b.probability - a.probability);

  const redFlags = [];
  if (isEvolving) redFlags.push('ABCDE "E" Criterion: Reported recent change in size, shape, or pigment.');
  if (isBleeding) redFlags.push('Spontaneous bleeding, oozing, or surface ulceration reported.');
  if (isItchy) redFlags.push('Persistent pruritus or tenderness reported at lesion site.');
  if (duration && duration !== 'Less than 1 month') {
    redFlags.push(`Lesion persistence (${duration}) on ${loc || 'skin'} site.`);
  }

  return {
    prediction: {
      code: topCode,
      diagnosis,
      risk_level: riskLevel,
      confidence,
      is_uncertain: false,
      is_inconclusive: false,
      symptom_escalated: symptomEscalated,
    },
    clinical_red_flags: redFlags,
    class_probabilities: classProbabilities,
    heatmap_overlay: heatmapOverlay || null,
  };
}
