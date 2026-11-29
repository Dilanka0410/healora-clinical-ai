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
} from 'lucide-react';
import { LOCALIZATIONS, getRiskMeta, getLocalizedDisease } from '../data/clinicalData';
import { generateClinicalReferralPdf } from '../utils/pdfGenerator';

const HISTORY_COPY = {
  en: {
    title: 'Scan History Timeline',
    subtitle: 'Local triage assessments for longitudinal tracking',
    clearBtn: 'Clear History',
    emptyTitle: 'No Assessments Yet',
    emptyDesc: 'Completed skin scans will automatically appear here with risk tier badges and instant Referral PDF export.',
    startScan: 'Start First Scan',
    viewDetails: 'View Details / PDF',
    downloadPdf: 'Download Clinical Referral PDF',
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
    emptyTitle: 'තවම පරීක්ෂණ වාර්තා නැත',
    emptyDesc: 'ඔබ සිදුකරන සෑම ස්කෑන් පරීක්ෂණයක්ම ස්වයංක්‍රීයව මෙහි තැන්පත් වේ.',
    startScan: 'පළමු පරීක්ෂාව අරඹන්න',
    viewDetails: 'විස්තර / PDF බලන්න',
    downloadPdf: 'සායනික යොමු PDF ලබාගන්න',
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
    emptyTitle: 'பரிசோதனைகள் எதுவும் இல்லை',
    emptyDesc: 'நீங்கள் முடிக்கும் ஒவ்வொரு தோல் பரிசோதனையும் தானாகவே இங்கே சேமிக்கப்படும்.',
    startScan: 'முதல் பரிசோதனையைத் தொடங்கு',
    viewDetails: 'விவரங்கள் / PDF',
    downloadPdf: 'மருத்துவ பரிந்துரை PDF பதிவிறக்கவும்',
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

export default function HistoryTab({
  lang = 'en',
  currentUser,
  scans = [],
  onClearHistory,
  onStartScan,
}) {
  const c = HISTORY_COPY[lang] || HISTORY_COPY.en;
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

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

  return (
    <div className="px-4 py-4 md:px-0 md:py-0 space-y-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg md:text-2xl font-black text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
            {c.title}
          </h2>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">{c.subtitle}</p>
        </div>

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

              <div className="p-4 border-t border-slate-100 bg-white flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleExportEntryPdf(selectedEntry)}
                  disabled={isGeneratingPdf}
                  className="w-full min-h-[48px] rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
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
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
