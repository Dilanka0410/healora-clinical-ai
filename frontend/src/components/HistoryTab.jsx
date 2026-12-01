import React, { useState } from 'react';
import {
  History,
  Calendar,
  MapPin,
  FileText,
  Trash2,
  X,
  Activity,
  RefreshCw,
  ShieldAlert,
  Scan,
  MessageCircle,
  GitCompare,
  ArrowRight,
  Clock,
  SlidersHorizontal,
  Columns2,
} from 'lucide-react';
import {
  LOCALIZATIONS,
  getRiskMeta,
  getLocalizedDisease,
  buildWhatsAppReferralUrl,
} from '../data/clinicalData';
import { generateClinicalReferralPdf } from '../utils/pdfGenerator';

const HISTORY_COPY = {
  en: {
    title: 'Scan History Timeline',
    subtitle: 'Local triage assessments for longitudinal tracking',
    clearBtn: 'Clear History',
    refreshBtn: 'Sync Cloud',
    deleteScanLabel: 'Delete scan',
    compareToggle: 'Compare Evolution (Before / After)',
    exitCompare: 'Close Comparison',
    compareTitle: 'Before vs. After Lesion Evolution (ABCDE — E)',
    compareSubtitle: 'Compare two past scans to track changes in date, AI confidence, and risk tier.',
    baselineLabel: 'Baseline (Before)',
    followupLabel: 'Follow-up (After)',
    sideBySideMode: 'Side-by-Side',
    sliderMode: 'Interactive Slider',
    sliderHint: 'Drag slider to compare Baseline (Left) vs. Follow-up (Right)',
    dateChangeLabel: 'Assessment Timeline',
    confidenceDeltaLabel: 'Confidence Change',
    riskShiftLabel: 'Risk Tier Shift',
    riskEscalated: 'Escalated',
    riskStable: 'Unchanged',
    riskReduced: 'Reduced',
    evolvingNote: 'ABCDE "E" Criterion: Any visible change in size, border, color, or risk tier warrants dermatologist review.',
    queuedBanner: (count) => `${count} scan${count > 1 ? 's' : ''} saved offline — Queued for Sync`,
    emptyTitle: 'No Assessments Yet',
    emptyDesc: 'Completed skin scans will automatically appear here with risk tier badges and instant Referral PDF export.',
    startScan: 'Start First Scan',
    viewDetails: 'View Details / PDF',
    downloadPdf: 'Download Clinical Referral PDF',
    whatsappShare: 'Share via WhatsApp',
    whatsappShort: 'WhatsApp',
    generatingPdf: 'Generating PDF...',
    detailsTitle: 'Triage Assessment Details',
    siteLabel: 'Anatomical Site',
    ageLabel: 'Age',
    sexLabel: 'Sex',
    yearsSuffix: 'yrs',
    confidenceLabel: 'AI Confidence',
    symptomsLabel: 'ABCDE Symptoms',
    redFlagsTitle: 'Clinical Red Flags',
    diffProbsTitle: 'Differential Probabilities',
    impressionTitle: 'Clinical Impression',
    yes: 'Yes',
    no: 'No',
  },
  si: {
    title: 'ස්කෑන් පරීක්ෂණ ඉතිහාසය',
    subtitle: 'කාලීන නිරීක්ෂණය සඳහා ඔබගේ පෙර වාර්තා',
    clearBtn: 'ඉතිහාසය මකන්න',
    refreshBtn: 'සමමුහුර්ත කරන්න',
    deleteScanLabel: 'ස්කෑන් මකන්න',
    compareToggle: 'කාලීන වෙනස සසඳන්න (පෙර / පසු)',
    exitCompare: 'සැසඳීම වසන්න',
    compareTitle: 'පෙර සහ පසු ලපයේ වෙනස්වීම් සැසඳීම (ABCDE — E)',
    compareSubtitle: 'දිනය, AI විශ්වාසනීයත්වය සහ අවදානම් මට්ටමේ වෙනස්කම් බැලීමට ස්කෑන් දෙකක් තෝරන්න.',
    baselineLabel: 'මූලික ස්කෑන් (පෙර)',
    followupLabel: 'පසු විපරම් ස්කෑන් (පසු)',
    sideBySideMode: 'පැතිකඩ දසුන',
    sliderMode: 'සංසන්දන ස්ලයිඩරය',
    sliderHint: 'පෙර (වම) සහ පසු (දකුණ) සැසඳීමට ස්ලයිඩරය අදින්න',
    dateChangeLabel: 'කාලසීමාව',
    confidenceDeltaLabel: 'විශ්වාසනීයත්ව වෙනස',
    riskShiftLabel: 'අවදානම් මට්ටමේ වෙනස',
    riskEscalated: 'වැඩි වී ඇත',
    riskStable: 'නොවෙනස්ව පවතී',
    riskReduced: 'අඩු වී ඇත',
    evolvingNote: 'ABCDE "E" නිර්ණායකය: ප්‍රමාණය, වර්ණය හෝ අවදානම් මට්ටමේ ඕනෑම වෙනසක් සඳහා වෛද්‍ය උපදෙස් ලබාගන්න.',
    queuedBanner: (count) => `නොබැඳි ස්කෑන් ${count}ක් සුරැකී ඇත — සමමුහුර්ත කිරීමට පෝලිම්ගතයි`,
    emptyTitle: 'තවම පරීක්ෂණ වාර්තා නැත',
    emptyDesc: 'ඔබ සිදුකරන සෑම ස්කෑන් පරීක්ෂණයක්ම ස්වයංක්‍රීයව මෙහි තැන්පත් වේ.',
    startScan: 'පළමු පරීක්ෂාව අරඹන්න',
    viewDetails: 'විස්තර / PDF බලන්න',
    downloadPdf: 'සායනික යොමු PDF ලබාගන්න',
    whatsappShare: 'WhatsApp හරහා යවන්න',
    whatsappShort: 'WhatsApp',
    generatingPdf: 'PDF සකසමින් පවතී...',
    detailsTitle: 'පරීක්ෂණ වාර්තා විස්තර',
    siteLabel: 'ශරීර ප්‍රදේශය',
    ageLabel: 'වයස',
    sexLabel: 'ස්ත්‍රී/පුරුෂ',
    yearsSuffix: 'වසර',
    confidenceLabel: 'AI විශ්වාසනීයත්වය',
    symptomsLabel: 'ABCDE රෝග ලක්ෂණ',
    redFlagsTitle: 'සායනික අවදානම් සලකුණු',
    diffProbsTitle: 'අනෙකුත් රෝග සම්භාවිතා',
    impressionTitle: 'සායනික නිගමනය',
    yes: 'ඔව්',
    no: 'නැත',
  },
  ta: {
    title: 'பரிசோதனை வரலாறு',
    subtitle: 'காலப்போக்கில் கண்காணிப்பதற்கான உங்கள் முந்தைய அறிக்கைகள்',
    clearBtn: 'வரலாற்றை அழி',
    refreshBtn: 'ஒத்திசை',
    deleteScanLabel: 'பரிசோதனையை நீக்கு',
    compareToggle: 'பரிணாம ஒப்பீடு (முன்பு / பின்பு)',
    exitCompare: 'ஒப்பீட்டை மூடு',
    compareTitle: 'முன்பு மற்றும் பின்பு தழும்பு மாற்ற ஒப்பீடு (ABCDE — E)',
    compareSubtitle: 'தேதி, AI நம்பகத்தன்மை மற்றும் அபாய நிலை மாற்றங்களைக் காண இரு பரிசோதனைகளைத் தேர்ந்தெடுக்கவும்.',
    baselineLabel: 'அடிப்படை (முன்பு)',
    followupLabel: 'தொடர் பரிசோதனை (பின்பு)',
    sideBySideMode: 'பக்கவாட்டு பார்வை',
    sliderMode: 'ஒப்பீட்டு ஸ்லைடர்',
    sliderHint: 'முன்பு (இடது) மற்றும் பின்பு (வலது) ஒப்பிட ஸ்லைடரை நகர்த்தவும்',
    dateChangeLabel: 'கால இடைவெளி',
    confidenceDeltaLabel: 'நம்பகத்தன்மை மாற்றம்',
    riskShiftLabel: 'அபாய நிலை மாற்றம்',
    riskEscalated: 'அதிகரித்துள்ளது',
    riskStable: 'மாற்றமில்லை',
    riskReduced: 'குறைந்துள்ளது',
    evolvingNote: 'ABCDE "E" அளவீடு: அளவு, நிறம் அல்லது அபாய நிலையில் எந்த மாற்றமும் இருந்தால் தோல் மருத்துவரை அணுகவும்.',
    queuedBanner: (count) => `${count} பரிசோதனை${count > 1 ? 'கள்' : ''} ஆஃப்லைனில் சேமிக்கப்பட்டது — ஒத்திசைவுக்கு வரிசையில் உள்ளது`,
    emptyTitle: 'பரிசோதனைகள் எதுவும் இல்லை',
    emptyDesc: 'நீங்கள் முடிக்கும் ஒவ்வொரு தோல் பரிசோதனையும் தானாகவே இங்கே சேமிக்கப்படும்.',
    startScan: 'முதல் பரிசோதனையைத் தொடங்கு',
    viewDetails: 'விவரங்கள் / PDF',
    downloadPdf: 'மருத்துவ பரிந்துரை PDF பதிவிறக்கவும்',
    whatsappShare: 'WhatsApp மூலம் பகிரவும்',
    whatsappShort: 'WhatsApp',
    generatingPdf: 'PDF உருவாக்கப்படுகிறது...',
    detailsTitle: 'பரிசோதனை மதிப்பீட்டு விவரங்கள்',
    siteLabel: 'உடற்பகுதி',
    ageLabel: 'வயது',
    sexLabel: 'பாலினம்',
    yearsSuffix: 'வயது',
    confidenceLabel: 'AI நம்பகத்தன்மை',
    symptomsLabel: 'ABCDE அறிகுறிகள்',
    redFlagsTitle: 'மருத்துவ அபாய அறிகுறிகள்',
    diffProbsTitle: 'பிற நோய் நிகழ்தகவுகள்',
    impressionTitle: 'மருத்துவ முடிவு',
    yes: 'ஆம்',
    no: 'இல்லை',
  },
};

function getRiskSeverityScore(risk = '') {
  if (risk.includes('Critical')) return 3;
  if (risk.includes('High')) return 2;
  if (risk.includes('Moderate')) return 1;
  return 0;
}

export default function HistoryTab({
  lang = 'en',
  currentUser,
  scans = [],
  offlineQueue = [],
  isRefreshing = false,
  onRefreshHistory,
  onDeleteEntry,
  onClearHistory,
  onStartScan,
}) {
  const c = HISTORY_COPY[lang] || HISTORY_COPY.en;
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [baselineIdx, setBaselineIdx] = useState(null);
  const [followupIdx, setFollowupIdx] = useState(null);
  const [compareViewType, setCompareViewType] = useState('side'); // 'side' | 'slider'
  const [sliderPos, setSliderPos] = useState(50);

  const handleShareEntryWhatsApp = (entry) => {
    if (!entry) return;
    const url = buildWhatsAppReferralUrl({
      diagnosis: entry.diagnosis,
      code: entry.code,
      riskLevel: entry.risk,
      confidence: entry.confidence,
      loc: entry.loc,
      districtId: currentUser?.district || 'colombo',
      isEvolving: Boolean(entry.symptoms?.isEvolving),
      isBleeding: Boolean(entry.symptoms?.isBleeding),
      isItchy: Boolean(entry.symptoms?.isItchy),
      duration: entry.duration || '',
      dateStr: entry.formattedTimestamp || entry.date,
      refId: entry.refId || entry.id,
      lang,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleExportEntryPdf = async (entry) => {
    if (!entry || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      const reconstructedResult = {
        prediction: {
          code: entry.code || 'nv',
          diagnosis: entry.diagnosis || 'Skin Lesion Assessment',
          risk_level: entry.risk || 'Low (Benign)',
          confidence: entry.confidence ?? 0,
          is_uncertain: Number(entry.confidence ?? 0) < 65,
          is_inconclusive: entry.code === 'unc',
          symptom_escalated: Boolean(entry.symptomEscalated),
        },
        clinical_red_flags: entry.clinicalRedFlags || [],
        class_probabilities: entry.classProbabilities || [],
        heatmap_overlay: entry.heatmapOverlay || null,
      };

      await generateClinicalReferralPdf({
        result: reconstructedResult,
        preview: entry.imagePreview || null,
        patientId: entry.id || 'PAT-HIST',
        age: entry.age ?? 45,
        sex: entry.sex || 'unknown',
        loc: entry.loc || 'unknown',
        duration: entry.duration || 'Less than 1 month',
        isEvolving: Boolean(entry.symptoms?.isEvolving),
        isBleeding: Boolean(entry.symptoms?.isBleeding),
        isItchy: Boolean(entry.symptoms?.isItchy),
        scanMeta: {
          refId: entry.refId || entry.id,
          timestamp: entry.formattedTimestamp || entry.date,
        },
        currentUser,
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const canCompare = scans.length >= 2;
  const effectiveBaselineIdx =
    baselineIdx !== null && baselineIdx >= 0 && baselineIdx < scans.length
      ? baselineIdx
      : Math.min(1, scans.length - 1);
  const effectiveFollowupIdx =
    followupIdx !== null && followupIdx >= 0 && followupIdx < scans.length
      ? followupIdx
      : 0;
  const baselineScan = canCompare ? scans[effectiveBaselineIdx] : null;
  const followupScan = canCompare ? scans[effectiveFollowupIdx] : null;

  return (
    <div className="px-4 py-4 md:px-0 md:py-0 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <h2 className="text-lg md:text-2xl font-black text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
            {c.title}
          </h2>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">{c.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser?.id && typeof onRefreshHistory === 'function' && (
            <button
              type="button"
              onClick={() => onRefreshHistory()}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold transition cursor-pointer flex-shrink-0 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isRefreshing ? 'animate-spin' : ''}`} />
              {c.refreshBtn}
            </button>
          )}

          {canCompare && (
            <button
              type="button"
              onClick={() => setCompareMode((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer flex-shrink-0 ${
                compareMode
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              {compareMode ? c.exitCompare : c.compareToggle}
            </button>
          )}

          {scans.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition cursor-pointer flex-shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {c.clearBtn}
            </button>
          )}
        </div>
      </div>

      {/* Offline Queue Summary Strip */}
      {offlineQueue.length > 0 && (
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-700 flex-shrink-0" />
          <span>{c.queuedBanner(offlineQueue.length)}</span>
        </div>
      )}

      {/* Before vs. After Lesion Evolution Comparison Panel */}
      {compareMode && canCompare && baselineScan && followupScan && (() => {
        const baselineRisk = getRiskMeta(baselineScan.risk, lang);
        const followupRisk = getRiskMeta(followupScan.risk, lang);
        const confDelta = Number(
          (Number(followupScan.confidence ?? 0) - Number(baselineScan.confidence ?? 0)).toFixed(2)
        );
        const riskDelta =
          getRiskSeverityScore(followupScan.risk) - getRiskSeverityScore(baselineScan.risk);
        const bothHaveImages = Boolean(baselineScan.imagePreview && followupScan.imagePreview);

        return (
          <section className="bg-white border border-indigo-200 rounded-3xl p-4 md:p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm md:text-base font-black text-slate-900 flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-indigo-600" />
                  {c.compareTitle}
                </h3>
                <p className="text-[11px] md:text-xs text-slate-500 mt-0.5">{c.compareSubtitle}</p>
              </div>

              {bothHaveImages && (
                <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setCompareViewType('side')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      compareViewType === 'side'
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    {c.sideBySideMode}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareViewType('slider')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      compareViewType === 'slider'
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    {c.sliderMode}
                  </button>
                </div>
              )}
            </div>

            {/* Scan Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {c.baselineLabel}
                </label>
                <select
                  value={effectiveBaselineIdx}
                  onChange={(e) => setBaselineIdx(Number(e.target.value))}
                  className="w-full min-h-[40px] bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                >
                  {scans.map((s, idx) => (
                    <option key={s.refId || `${s.timestamp}-${idx}`} value={idx}>
                      {s.formattedTimestamp || s.date} — {getLocalizedDisease(s.code, s.diagnosis, lang)} ({s.confidence}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                  {c.followupLabel}
                </label>
                <select
                  value={effectiveFollowupIdx}
                  onChange={(e) => setFollowupIdx(Number(e.target.value))}
                  className="w-full min-h-[40px] bg-indigo-50/50 border border-indigo-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                >
                  {scans.map((s, idx) => (
                    <option key={s.refId || `${s.timestamp}-${idx}`} value={idx}>
                      {s.formattedTimestamp || s.date} — {getLocalizedDisease(s.code, s.diagnosis, lang)} ({s.confidence}%)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Visual Comparison Area: Interactive Slider or Side-by-Side */}
            {compareViewType === 'slider' && bothHaveImages ? (
              <div className="space-y-2.5">
                <div className="relative w-full max-w-lg mx-auto h-64 md:h-72 rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 select-none">
                  <img
                    src={followupScan.imagePreview}
                    alt="Follow-up lesion"
                    className="absolute inset-0 w-full h-full object-contain"
                  />
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  >
                    <img
                      src={baselineScan.imagePreview}
                      alt="Baseline lesion"
                      className="w-full h-full object-contain bg-slate-900"
                    />
                  </div>
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)] pointer-events-none"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white text-indigo-700 border border-indigo-300 shadow-md flex items-center justify-center text-[10px] font-black">
                      ↔
                    </span>
                  </div>
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg bg-slate-900/75 text-white text-[10px] font-bold">
                    {c.baselineLabel}: {baselineScan.date}
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-indigo-700/85 text-white text-[10px] font-bold">
                    {c.followupLabel}: {followupScan.date}
                  </span>
                </div>
                <div className="max-w-lg mx-auto space-y-1">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliderPos}
                    onChange={(e) => setSliderPos(Number(e.target.value))}
                    aria-label={c.sliderMode}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                  <p className="text-[10px] text-slate-500 text-center font-medium">{c.sliderHint}</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {[
                  { label: c.baselineLabel, scan: baselineScan, riskMeta: baselineRisk, accent: 'bg-slate-50 border-slate-200' },
                  { label: c.followupLabel, scan: followupScan, riskMeta: followupRisk, accent: 'bg-indigo-50/40 border-indigo-200' },
                ].map((col, i) => (
                  <div key={i} className={`rounded-2xl border p-3.5 space-y-2.5 ${col.accent}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                        {col.label}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {col.scan.formattedTimestamp || col.scan.date}
                      </span>
                    </div>
                    {col.scan.imagePreview ? (
                      <img
                        src={col.scan.imagePreview}
                        alt={col.scan.diagnosis}
                        className="w-full h-40 object-contain rounded-xl bg-white border border-slate-200"
                      />
                    ) : (
                      <div className="w-full h-40 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                        <Activity className="w-6 h-6" />
                      </div>
                    )}
                    <div className="space-y-1">
                      <p className="text-xs font-extrabold text-slate-900">
                        {getLocalizedDisease(col.scan.code, col.scan.diagnosis, lang)}
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${col.riskMeta.badge}`}>
                          {col.riskMeta.shortLabel}
                        </span>
                        <span className="text-xs font-black text-blue-700">
                          {col.scan.confidence}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Evolution Metrics Delta Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  {c.dateChangeLabel}
                </span>
                <p className="text-xs font-bold text-slate-800 mt-1 flex items-center gap-1.5 flex-wrap">
                  <span>{baselineScan.date}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span>{followupScan.date}</span>
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  {c.confidenceDeltaLabel}
                </span>
                <p className="text-xs font-extrabold text-slate-900 mt-1">
                  {baselineScan.confidence}% → {followupScan.confidence}%{' '}
                  <span
                    className={`ml-1 px-1.5 py-0.5 rounded text-[10px] font-black ${
                      confDelta > 0
                        ? 'bg-blue-100 text-blue-800'
                        : confDelta < 0
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {confDelta > 0 ? `+${confDelta}%` : `${confDelta}%`}
                  </span>
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  {c.riskShiftLabel}
                </span>
                <p className="text-xs font-extrabold mt-1 flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-700">{baselineRisk.shortLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span
                    className={
                      riskDelta > 0
                        ? 'text-rose-700'
                        : riskDelta < 0
                          ? 'text-emerald-700'
                          : 'text-slate-800'
                    }
                  >
                    {followupRisk.shortLabel}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      riskDelta > 0
                        ? 'bg-rose-100 text-rose-800'
                        : riskDelta < 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {riskDelta > 0 ? c.riskEscalated : riskDelta < 0 ? c.riskReduced : c.riskStable}
                  </span>
                </p>
              </div>
            </div>

            <p className="text-[11px] text-indigo-900 bg-indigo-50/70 border border-indigo-100 rounded-xl px-3 py-2 font-medium">
              {c.evolvingNote}
            </p>
          </section>
        );
      })()}

      {scans.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-8 md:p-14 text-center space-y-3 max-w-xl mx-auto">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <History className="w-7 h-7" />
          </div>
          <h3 className="text-base font-extrabold text-slate-900">{c.emptyTitle}</h3>
          <p className="text-xs md:text-sm text-slate-500 leading-relaxed">{c.emptyDesc}</p>
          <button
            type="button"
            onClick={onStartScan}
            className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <Scan className="w-4 h-4" />
            {c.startScan}
          </button>
        </div>
      ) : (
        <div className="relative space-y-3 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4 before:absolute before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200 md:before:hidden">
          {scans.map((entry, idx) => {
            const riskMeta = getRiskMeta(entry.risk, lang);
            const locLabel =
              LOCALIZATIONS.find((l) => l.value === entry.loc)?.[lang] || entry.loc || 'Unknown';

            return (
              <div key={entry.refId || `${entry.timestamp}-${idx}`} className="relative pl-10 md:pl-0 flex">
                <span className="md:hidden absolute left-3.5 top-5 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-xs" />

                <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:shadow-md hover:border-blue-200 transition flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {entry.imagePreview ? (
                      <img
                        src={entry.imagePreview}
                        alt={entry.diagnosis}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 flex-shrink-0 bg-slate-100"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 text-slate-400">
                        <Activity className="w-5 h-5" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          {entry.refId || entry.id}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${riskMeta.badge}`}
                        >
                          {riskMeta.shortLabel}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-0.5 leading-snug">
                        {getLocalizedDisease(entry.code, entry.diagnosis, lang)}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 mt-1.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {entry.formattedTimestamp || entry.date}
                        </span>
                        <span className="inline-flex items-center gap-1 capitalize">
                          <MapPin className="w-3 h-3" />
                          {locLabel}
                        </span>
                        <span className="font-bold text-blue-700">{entry.confidence}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setSelectedEntry(entry)}
                      className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {c.viewDetails}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareEntryWhatsApp(entry)}
                      title={c.whatsappShare}
                      aria-label={c.whatsappShare}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer flex-shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{c.whatsappShort}</span>
                    </button>
                    {typeof onDeleteEntry === 'function' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedEntry?.id === entry.id && selectedEntry?.refId === entry.refId) {
                            setSelectedEntry(null);
                          }
                          onDeleteEntry(entry);
                        }}
                        title={c.deleteScanLabel}
                        aria-label={c.deleteScanLabel}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center transition cursor-pointer flex-shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Bottom Sheet (Mobile) / Centered Dialog (Desktop) */}
      {selectedEntry && (() => {
        const riskMeta = getRiskMeta(selectedEntry.risk, lang);
        const locLabel =
          LOCALIZATIONS.find((l) => l.value === selectedEntry.loc)?.[lang] ||
          selectedEntry.loc ||
          'Unknown';

        return (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4">
            <div
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
              onClick={() => setSelectedEntry(null)}
            />
            <div className="relative w-full md:max-w-xl bg-white rounded-t-3xl md:rounded-3xl shadow-2xl border border-slate-200 max-h-[88vh] flex flex-col overflow-hidden">
              <div className="md:hidden w-12 h-1.5 bg-slate-200 rounded-full mx-auto mt-2.5 mb-1 flex-shrink-0" />
              <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
                <div>
                  <h3 className="text-sm font-black text-slate-900">{c.detailsTitle}</h3>
                  <p className="text-[11px] font-mono text-slate-500">
                    {selectedEntry.refId || selectedEntry.id} •{' '}
                    {selectedEntry.formattedTimestamp || selectedEntry.date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEntry(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div className="flex items-center gap-3.5 bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                  {selectedEntry.imagePreview && (
                    <img
                      src={selectedEntry.imagePreview}
                      alt={selectedEntry.diagnosis}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <h4 className="text-base font-black text-slate-900 leading-tight">
                      {getLocalizedDisease(selectedEntry.code, selectedEntry.diagnosis, lang)}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${riskMeta.badge}`}
                      >
                        {riskMeta.icon}
                        {riskMeta.label[lang] || riskMeta.shortLabel}
                      </span>
                      <span className="text-xs font-extrabold text-blue-700">
                        {selectedEntry.confidence}% {c.confidenceLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">{c.ageLabel}</span>
                    <span className="font-bold text-slate-800">{selectedEntry.age ?? 45} {c.yearsSuffix}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">{c.sexLabel}</span>
                    <span className="font-bold text-slate-800 capitalize">
                      {selectedEntry.sex || 'unknown'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">
                      {c.siteLabel}
                    </span>
                    <span className="font-bold text-slate-800 capitalize truncate block">
                      {locLabel}
                    </span>
                  </div>
                </div>

                {selectedEntry.symptoms && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">{c.symptomsLabel}</p>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-semibold">
                        Evolving: {selectedEntry.symptoms.isEvolving ? c.yes : c.no}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-semibold">
                        Bleeding: {selectedEntry.symptoms.isBleeding ? c.yes : c.no}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-semibold">
                        Itchy/Pain: {selectedEntry.symptoms.isItchy ? c.yes : c.no}
                      </span>
                    </div>
                  </div>
                )}

                {Array.isArray(selectedEntry.clinicalRedFlags) &&
                  selectedEntry.clinicalRedFlags.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-1">
                      <p className="font-extrabold flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-rose-600" />
                        {c.redFlagsTitle}
                      </p>
                      <ul className="list-disc pl-4 space-y-1">
                        {selectedEntry.clinicalRedFlags.map((flag, i) => (
                          <li key={i}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                {Array.isArray(selectedEntry.classProbabilities) &&
                  selectedEntry.classProbabilities.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {c.diffProbsTitle}
                      </p>
                      {selectedEntry.classProbabilities.slice(0, 4).map((item) => (
                        <div key={item.code} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-700">
                              {getLocalizedDisease(item.code, item.label, lang)}
                            </span>
                            <span className="text-blue-700 font-bold">{item.probability}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${item.probability}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700">
                  <p className="font-bold text-blue-900 mb-1">{c.impressionTitle}</p>
                  <p className="leading-relaxed">{riskMeta.impression}</p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-white flex-shrink-0 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleExportEntryPdf(selectedEntry)}
                  disabled={isGeneratingPdf}
                  className="w-full min-h-[46px] rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 px-3"
                >
                  {isGeneratingPdf ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      {c.generatingPdf}
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" />
                      {c.downloadPdf}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleShareEntryWhatsApp(selectedEntry)}
                  className="w-full min-h-[46px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer px-3"
                >
                  <MessageCircle className="w-4 h-4" />
                  {c.whatsappShare}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
