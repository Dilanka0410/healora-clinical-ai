import React, { useState } from 'react';
import {
  Scan,
  Sparkles,
  Sun,
  ShieldCheck,
  Activity,
  Mic,
  MapPin,
  ChevronRight,
  AlertTriangle,
  Play,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { SRI_LANKA_DISTRICTS, getRiskMeta, getLocalizedDisease } from '../data/clinicalData';

const HOME_COPY = {
  en: {
    greetingPrefix: 'Ayubowan / Vanakkam,',
    heroTitle: 'Start New Skin Scan',
    heroDesc: 'Capture a dermoscopic or smartphone skin photo for instant DenseNet-121 multimodal risk triage & Grad-CAM explainability.',
    heroCta: 'Launch Scanner',
    totalScans: 'Total Scans',
    lastRisk: 'Last Risk Status',
    noScans: 'No Scans Yet',
    uvBadge: 'HIGH UV ALERT • SRI LANKA',
    uvTitle: 'Daily Tropical Sun-Protection Alert',
    uvDesc: 'UV Index peaks 10:00 AM – 4:00 PM across Sri Lanka (UV 9–11+). Apply SPF 50+ broad-spectrum sunscreen, wear wide-brimmed hats, and protect Fitzpatrick IV/V skin.',
    voiceBadge: 'Trilingual Voice AI',
    voiceTitle: 'Ask Healora AI Assistant',
    voiceDesc: 'Speak or type in Sinhala (සිංහල), Tamil (தமிழ்), or English for ABCDE guidance & scan explanations.',
    voiceBtn: 'Open Voice AI',
    clinicsTitle: 'Government Dermatology Clinics',
    clinicsSub: 'Free specialist OPD & biopsy units in your district',
    abcdeToggle: 'Quick ABCDE Melanoma Guide & Walkthrough',
  },
  si: {
    greetingPrefix: 'ආයුබෝවන් / වනක්කම්,',
    heroTitle: 'නව සමේ පරීක්ෂණයක් අරඹන්න',
    heroDesc: 'ක්ෂණික DenseNet-121 අවදානම් තක්සේරුව සහ Grad-CAM සිතියම් සඳහා සමේ ඡායාරූපයක් ගන්න.',
    heroCta: 'ස්කෑන් අරඹන්න',
    totalScans: 'මුළු පරීක්ෂණ',
    lastRisk: 'අවසන් අවදානම් මට්ටම',
    noScans: 'තවම ස්කෑන් නැත',
    uvBadge: 'අධික UV අනතුරු ඇඟවීම • ශ්‍රී ලංකාව',
    uvTitle: 'දෛනික හිරු ආරක්ෂණ දැනුම්දීම',
    uvDesc: 'උදෑසන 10:00 – සවස 4:00 අතර UV කිරණ ඉතා ඉහළයි (UV 9–11+). SPF 50+ සන්ස්ක්‍රීන් ආලේප කර සෙවණේ රැඳෙන්න.',
    voiceBadge: 'ත්‍රිභාෂා හඬ AI',
    voiceTitle: 'Healora AI සහායකයාගෙන් අසන්න',
    voiceDesc: 'සිංහල, දෙමළ හෝ ඉංග්‍රීසි හඬින් සමේ සෞඛ්‍ය ගැටලු විමසන්න.',
    voiceBtn: 'හඬ AI අරඹන්න',
    clinicsTitle: 'රජයේ චර්ම රෝග සායන',
    clinicsSub: 'ඔබේ දිස්ත්‍රික්කයේ නොමිලේ විශේෂඥ සායන සොයන්න',
    abcdeToggle: 'ABCDE නීති සහ වීඩියෝ මගපෙන්වීම',
  },
  ta: {
    greetingPrefix: 'ஆயுபோவன் / வணக்கம்,',
    heroTitle: 'புதிய தோல் பரிசோதனையைத் தொடங்கு',
    heroDesc: 'உடனடி DenseNet-121 அபாய மதிப்பீடு மற்றும் Grad-CAM வரைபடத்திற்கு தோல் புகைப்படத்தை எடுக்கவும்.',
    heroCta: 'ஸ்கேன் தொடங்கு',
    totalScans: 'மொத்த பரிசோதனைகள்',
    lastRisk: 'கடைசி அபாய நிலை',
    noScans: 'பரிசோதனைகள் இல்லை',
    uvBadge: 'அதிக UV எச்சரிக்கை • இலங்கை',
    uvTitle: 'தினசரி வெயில் பாதுகாப்பு எச்சரிக்கை',
    uvDesc: 'காலை 10:00 – மாலை 4:00 வரை இலங்கையில் UV கதிர்வீச்சு அதிகம் (UV 9–11+). SPF 50+ சன்ஸ்கிரீன் பயன்படுத்தவும்.',
    voiceBadge: 'மும்மொழி குரல் AI',
    voiceTitle: 'Healora AI உதவியாளரிடம் கேளுங்கள்',
    voiceDesc: 'சிங்களம், தமிழ் அல்லது ஆங்கிலத்தில் குரல் மூலம் ஆலோசனை பெறுங்கள்.',
    voiceBtn: 'குரல் AI திறக்கவும்',
    clinicsTitle: 'அரசு தோல் மருத்துவமனைகள்',
    clinicsSub: 'உங்கள் மாவட்டத்தில் உள்ள இலவச சிறப்பு மருத்துவமனைகள்',
    abcdeToggle: 'ABCDE விதிகள் & டெமோ வீடியோ',
  },
};

export default function HomeTab({
  lang = 'en',
  currentUser,
  userScans = [],
  onNavigateTab,
  onOpenChat,
  onOpenVideo,
}) {
  const c = HOME_COPY[lang] || HOME_COPY.en;
  const [showQuickGuide, setShowQuickGuide] = useState(false);

  const districtObj = SRI_LANKA_DISTRICTS.find(
    (d) => d.id === (currentUser?.district || 'colombo').toLowerCase()
  );
  const districtLabel = districtObj
    ? districtObj[lang] || districtObj.en
    : currentUser?.district || 'Colombo';

  const latestScan = userScans[0] || null;
  const latestRiskMeta = latestScan ? getRiskMeta(latestScan.risk, lang) : null;

  return (
    <div className="px-4 py-4 md:px-0 md:py-0 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start">
      {/* Left Column (7 cols on desktop): Greeting + Hero Scan CTA + Quick ABCDE Guide */}
      <div className="md:col-span-7 space-y-4 md:space-y-5">
        {/* Personalized Greeting + Role & District Badges */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-4 md:p-6 shadow-xs space-y-2.5">
          <p className="text-xs font-semibold text-blue-600">{c.greetingPrefix}</p>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-tight">
            {currentUser?.name || 'Guest User'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              {currentUser?.role || 'Patient'}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              {districtLabel}
            </span>
          </div>
        </div>

        {/* Hero "Start New Skin Scan" CTA Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 text-white p-5 md:p-7 shadow-lg">
          <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-cyan-400/20 blur-2xl pointer-events-none" />
          <div className="relative z-10 space-y-3 md:space-y-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-wider text-cyan-100">
              <Sparkles className="w-3 h-3 text-cyan-300" />
              DenseNet-121 • Grad-CAM XAI
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight leading-snug">{c.heroTitle}</h2>
            <p className="text-xs md:text-sm text-blue-100/90 leading-relaxed max-w-xl">{c.heroDesc}</p>
            <button
              type="button"
              onClick={() => onNavigateTab?.('scan')}
              className="w-full md:w-auto md:min-w-[240px] min-h-[48px] mt-1 bg-white text-blue-900 hover:bg-blue-50 rounded-2xl px-6 py-3 font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.99]"
            >
              <Scan className="w-4 h-4 text-blue-600" />
              <span>{c.heroCta}</span>
              <ChevronRight className="w-4 h-4 text-blue-600" />
            </button>
          </div>
        </div>

        {/* Expandable ABCDE Guide & Walkthrough */}
        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
          <button
            type="button"
            onClick={() => setShowQuickGuide((p) => !p)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" />
              {c.abcdeToggle}
            </span>
            {showQuickGuide ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {showQuickGuide && (
            <div className="px-4 pb-4 pt-1 border-t border-slate-100 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { k: 'A', t: 'Asymmetry', d: 'One half does not match the other in shape or elevation.' },
                  { k: 'B', t: 'Border', d: 'Edges are irregular, notched, ragged, or blurred.' },
                  { k: 'C', t: 'Color', d: 'Multiple shades of brown, black, red, white, or blue.' },
                  { k: 'D', t: 'Diameter', d: 'Larger than 6mm (pencil eraser width), though smaller can occur.' },
                  { k: 'E', t: 'Evolving', d: 'Changing in size, shape, color, or bleeding/itching.' },
                ].map((item) => (
                  <div key={item.k} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white text-xs font-black flex items-center justify-center flex-shrink-0">
                      {item.k}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.t}</p>
                      <p className="text-[11px] text-slate-600 leading-snug">{item.d}</p>
                    </div>
                  </div>
                ))}
              </div>

              {typeof onOpenVideo === 'function' && (
                <button
                  type="button"
                  onClick={onOpenVideo}
                  className="w-full min-h-[42px] rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-rose-600" />
                  Watch Clinical Demo Walkthrough (2m 11s)
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Column (5 cols on desktop): Stats + UV Alert + Voice AI + Clinics */}
      <div className="md:col-span-5 space-y-4 md:space-y-5">
        {/* Quick Stats Summary */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab?.('history')}
            className="text-left bg-white border border-slate-200/80 rounded-2xl p-3.5 md:p-4 shadow-xs hover:border-blue-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {c.totalScans}
              </span>
              <Activity className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-1.5">{userScans.length}</p>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5 truncate">
              {latestScan ? latestScan.date : 'Local Registry'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab?.('history')}
            className="text-left bg-white border border-slate-200/80 rounded-2xl p-3.5 md:p-4 shadow-xs hover:border-blue-300 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {c.lastRisk}
              </span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            {latestScan && latestRiskMeta ? (
              <div className="mt-2 space-y-1">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${latestRiskMeta.badge}`}
                >
                  {latestRiskMeta.shortLabel}
                </span>
                <p className="text-[11px] font-semibold text-slate-700 truncate">
                  {getLocalizedDisease(latestScan.code, latestScan.diagnosis, lang)}
                </p>
              </div>
            ) : (
              <div className="mt-2">
                <p className="text-sm font-bold text-slate-500">{c.noScans}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Tap Scan to begin</p>
              </div>
            )}
          </button>
        </div>

        {/* Daily UV Sun-Protection Alert for Sri Lanka */}
        <div className="rounded-3xl bg-gradient-to-br from-amber-50 via-orange-50/70 to-white border border-amber-200 p-4 md:p-5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold tracking-wide">
              <Sun className="w-3.5 h-3.5 text-amber-600" />
              {c.uvBadge}
            </span>
            <span className="text-[11px] font-black text-amber-700">UV 10+</span>
          </div>
          <h3 className="text-sm font-extrabold text-slate-900">{c.uvTitle}</h3>
          <p className="text-xs text-slate-700 leading-relaxed">{c.uvDesc}</p>
        </div>

        {/* Quick Access Card: Trilingual Voice AI Assistant */}
        <div className="rounded-3xl bg-white border border-blue-200 p-4 md:p-5 shadow-xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
            <Mic className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
              {c.voiceBadge}
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 truncate">{c.voiceTitle}</h3>
            <p className="text-[11px] text-slate-500 leading-snug line-clamp-2 mt-0.5">{c.voiceDesc}</p>
          </div>
          <button
            type="button"
            onClick={onOpenChat}
            className="min-h-[42px] px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-extrabold flex-shrink-0 transition cursor-pointer"
          >
            {c.voiceBtn}
          </button>
        </div>

        {/* Quick Link: Clinics in District */}
        <button
          type="button"
          onClick={() => onNavigateTab?.('clinics')}
          className="w-full text-left rounded-2xl bg-white border border-slate-200 p-3.5 md:p-4 shadow-xs flex items-center justify-between gap-3 hover:border-emerald-300 transition cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-extrabold text-slate-900 truncate">{c.clinicsTitle}</h4>
              <p className="text-[11px] text-slate-500 truncate">{c.clinicsSub}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
        </button>
      </div>
    </div>
  );
}
