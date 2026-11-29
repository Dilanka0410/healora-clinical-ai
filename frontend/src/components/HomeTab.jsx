import React from 'react';
import {
  Scan,
  Upload,
  MapPin,
  Mic,
  ShieldCheck,
  Sun,
  Activity,
  ChevronRight,
} from 'lucide-react';
import {
  HERO_IMG,
  DOCTOR_IMG,
  SRI_LANKA_DISTRICTS,
  getRiskMeta,
  getLocalizedRole,
} from '../data/clinicalData';

const HOME_COPY = {
  en: {
    greeting: (name) => `Ayubowan / Vanakkam, ${name}`,
    heroTitle: 'Check Your Skin Health in Seconds',
    heroSubtitle: 'Calm, accurate AI skin triage with explainable heatmaps and Sri Lanka clinic guidance.',
    startScanBtn: 'Start Skin Scan',
    uploadPhotoBtn: 'Upload Photo',
    verifiedBadge: 'Sri Lanka Tele-Dermatology Support',
    card1Title: 'Skin Scan',
    card1Desc: 'Instant AI risk screening from a photo.',
    card2Title: 'Voice AI Nurse',
    card2Desc: 'Ask questions in Sinhala, Tamil, or English.',
    card3Title: 'Nearby Clinics',
    card3Desc: 'Find free government dermatology units.',
    totalScansLabel: 'Total Scans',
    lastCheckLabel: 'Last Check',
    noScansYet: 'No scans yet',
    sunCareLabel: 'Daily Sun-Care Tip:',
    sunCareTip: 'Apply SPF 50+ sunscreen and limit midday sun exposure (10 AM – 4 PM).',
  },
  si: {
    greeting: (name) => `ආයුබෝවන්, ${name}`,
    heroTitle: 'තත්පර කිහිපයකින් ඔබේ සම පරීක්ෂා කරගන්න',
    heroSubtitle: 'පැහැදිලි AI විශ්ලේෂණය සහ ශ්‍රී ලංකා රජයේ චර්ම රෝග සායන මගපෙන්වීම.',
    startScanBtn: 'සමේ පරීක්ෂාව අරඹන්න',
    uploadPhotoBtn: 'ඡායාරූපය එක් කරන්න',
    verifiedBadge: 'ශ්‍රී ලංකා දුරස්ථ චර්ම රෝග සහාය',
    card1Title: 'සම පරීක්ෂාව',
    card1Desc: 'ඡායාරූපයකින් ක්ෂණික AI අවදානම් තක්සේරුව.',
    card2Title: 'හඬ AI හෙදිය',
    card2Desc: 'සිංහල, දෙමළ හෝ ඉංග්‍රීසි හඬින් විමසන්න.',
    card3Title: 'ළඟම සායන',
    card3Desc: 'නොමිලේ රජයේ චර්ම රෝග සායන සොයන්න.',
    totalScansLabel: 'මුළු පරීක්ෂණ',
    lastCheckLabel: 'අවසන් පරීක්ෂාව',
    noScansYet: 'තවම පරීක්ෂණ නැත',
    sunCareLabel: 'දෛනික හිරු ආරක්ෂණ උපදෙස:',
    sunCareTip: 'SPF 50+ සන්ස්ක්‍රීන් ආලේප කර උදෑසන 10 – සවස 4 දැඩි අව්වෙන් වළකින්න.',
  },
  ta: {
    greeting: (name) => `வணக்கம், ${name}`,
    heroTitle: 'சில நொடிகளில் உங்கள் தோல் ஆரோக்கியத்தைச் சரிபார்க்கவும்',
    heroSubtitle: 'தெளிவான AI தோல் மதிப்பீடு மற்றும் இலங்கை அரசு மருத்துவமனை வழிகாட்டுதல்.',
    startScanBtn: 'தோல் பரிசோதனை தொடங்கு',
    uploadPhotoBtn: 'புகைப்படம் பதிவேற்று',
    verifiedBadge: 'இலங்கை தொலை-தோல் மருத்துவ உதவி',
    card1Title: 'தோல் பரிசோதனை',
    card1Desc: 'புகைப்படம் மூலம் உடனடி AI அபாய மதிப்பீடு.',
    card2Title: 'குரல் AI செவிலியர்',
    card2Desc: 'தமிழ், சிங்களம் அல்லது ஆங்கிலத்தில் கேளுங்கள்.',
    card3Title: 'அருகிலுள்ள மருத்துவமனை',
    card3Desc: 'இலவச அரசு தோல் மருத்துவப் பிரிவுகளைக் கண்டறியவும்.',
    totalScansLabel: 'மொத்த பரிசோதனைகள்',
    lastCheckLabel: 'கடைசி பரிசோதனை',
    noScansYet: 'பரிசோதனைகள் இல்லை',
    sunCareLabel: 'தினசரி வெயில் பாதுகாப்பு:',
    sunCareTip: 'SPF 50+ சன்ஸ்கிரீன் பூசி காலை 10 – மாலை 4 கடும் வெயிலைத் தவிர்க்கவும்.',
  },
};

export default function HomeTab({
  lang = 'en',
  currentUser,
  userScans = [],
  onNavigateTab,
  onOpenChat,
}) {
  const c = HOME_COPY[lang] || HOME_COPY.en;

  const districtObj = SRI_LANKA_DISTRICTS.find(
    (d) => d.id === (currentUser?.district || 'colombo').toLowerCase()
  );
  const districtLabel = districtObj
    ? districtObj[lang] || districtObj.en
    : currentUser?.district || 'Colombo';

  const latestScan = userScans[0] || null;
  const latestRiskMeta = latestScan ? getRiskMeta(latestScan.risk, lang) : null;

  return (
    <div className="px-4 py-5 md:px-0 md:py-2 space-y-8 md:space-y-10">
      {/* Section 1: Clean Hero Banner (2-Column on Desktop, Stacked on Mobile) */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left Column */}
          <div className="md:col-span-7 space-y-5">
            <div className="space-y-2">
              <p className="text-sm font-bold text-blue-700">
                {c.greeting(currentUser?.name || 'Guest')}
              </p>
              <p className="text-xs font-semibold text-slate-500">
                {getLocalizedRole(currentUser?.role, lang)} • {districtLabel}
              </p>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-[1.15]">
                {c.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                {c.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigateTab?.('scan')}
                className="min-h-[52px] px-7 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.99]"
              >
                <Scan className="w-4 h-4 flex-shrink-0" />
                <span>{c.startScanBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('scan')}
                className="min-h-[52px] px-5 py-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span>{c.uploadPhotoBtn}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Clean Doctor / Clinical Photography */}
          <div className="md:col-span-5 flex flex-col items-center md:items-end space-y-3">
            <div className="w-full max-w-sm">
              <img
                src={HERO_IMG}
                alt={c.verifiedBadge}
                className="w-full h-56 sm:h-64 md:h-72 rounded-3xl object-cover shadow-lg border border-slate-100"
              />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{c.verifiedBadge}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: 3 Simple Action Cards (Clean, Minimalist, High Whitespace) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Skin Scan */}
        <button
          type="button"
          onClick={() => onNavigateTab?.('scan')}
          className="text-left group bg-white border border-slate-200/80 hover:border-blue-300 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-5 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Scan className="w-6 h-6" />
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-extrabold text-slate-900">{c.card1Title}</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{c.card1Desc}</p>
          </div>
        </button>

        {/* Card 2: Voice AI Nurse */}
        <button
          type="button"
          onClick={onOpenChat}
          className="text-left group bg-white border border-slate-200/80 hover:border-teal-300 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-5 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="relative">
              <img
                src={DOCTOR_IMG}
                alt={c.card2Title}
                className="w-12 h-12 rounded-2xl object-cover border border-teal-200 shadow-xs group-hover:scale-105 transition-transform"
              />
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center ring-2 ring-white">
                <Mic className="w-3 h-3" />
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-extrabold text-slate-900">{c.card2Title}</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{c.card2Desc}</p>
          </div>
        </button>

        {/* Card 3: Nearby Clinics */}
        <button
          type="button"
          onClick={() => onNavigateTab?.('clinics')}
          className="text-left group bg-white border border-slate-200/80 hover:border-emerald-300 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-5 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <MapPin className="w-6 h-6" />
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-extrabold text-slate-900">{c.card3Title}</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{c.card3Desc}</p>
          </div>
        </button>
      </section>

      {/* Section 3: Compact Bottom Summary Bar */}
      <section className="bg-white/90 border border-slate-200/80 rounded-3xl px-5 py-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab?.('history')}
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-left cursor-pointer group"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Activity className="w-4 h-4 text-blue-600" />
            <span className="text-slate-500">{c.totalScansLabel}:</span>
            <span className="text-slate-900 font-black">{userScans.length}</span>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span className="text-slate-500">{c.lastCheckLabel}:</span>
            {latestScan && latestRiskMeta ? (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${latestRiskMeta.badge}`}
              >
                {latestRiskMeta.shortLabel} • {latestScan.date}
              </span>
            ) : (
              <span className="text-slate-500 font-semibold">{c.noScansYet}</span>
            )}
          </div>
        </button>

        <div className="flex items-center gap-2 text-xs text-amber-900 bg-amber-50/80 border border-amber-200/80 rounded-2xl px-3.5 py-2">
          <Sun className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <p className="leading-snug">
            <span className="font-extrabold">{c.sunCareLabel}</span>{' '}
            <span className="font-medium text-amber-950">{c.sunCareTip}</span>
          </p>
        </div>
      </section>
    </div>
  );
}
