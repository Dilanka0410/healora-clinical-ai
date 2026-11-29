import React from 'react';
import {
  User,
  MapPin,
  Globe,
  Lock,
  Info,
  LogOut,
  ShieldCheck,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { SRI_LANKA_DISTRICTS, getLocalizedRole } from '../data/clinicalData';

const PROFILE_COPY = {
  en: {
    title: 'Profile & Settings',
    districtLabel: 'My District (for Clinic Referrals)',
    languageTitle: 'App Language',
    languageSub: 'Switches UI, AI diagnostics & voice chatbot',
    privacyTitle: 'Zero-Retention Clinical Privacy',
    privacyActive: 'Volatile-Memory Mode Active',
    privacyDesc: 'Skin lesion photos are analyzed in server RAM and never permanently stored on external servers. Your scan history stays locally on this device.',
    aboutTitle: 'About Healora PRO',
    aboutSub: 'Multimodal Tele-Dermatology',
    aboutDesc: 'Multimodal tele-dermatology triage powered by DenseNet-121, Grad-CAM XAI heatmaps, 3-stage OOD image protection, and Sri Lanka Ministry of Health hospital referral mapping.',
    watchDemo: 'Watch Clinical Demo Video',
    replayOnboarding: 'Replay App Onboarding',
    logoutBtn: 'Log Out',
    footerNote: 'Healora PRO • Clinical Decision-Support Only',
  },
  si: {
    title: 'පැතිකඩ සහ සැකසුම්',
    districtLabel: 'මගේ දිස්ත්‍රික්කය (සායන යොමු සඳහා)',
    languageTitle: 'යෙදුම් භාෂාව',
    languageSub: 'අතුරුමුහුණත සහ හඬ AI භාෂාව වෙනස් කරයි',
    privacyTitle: 'දත්ත සුරැකීමකින් තොර පෞද්ගලිකත්වය',
    privacyActive: 'ආරක්ෂිත RAM විශ්ලේෂණය සක්‍රියයි',
    privacyDesc: 'ඔබ උඩුගත කරන ඡායාරූප බාහිර සේවාදායකවල ස්ථිරව තැන්පත් නොවේ. ඔබගේ ස්කෑන් ඉතිහාසය මෙම උපාංගයේ පමණක් සුරැකේ.',
    aboutTitle: 'Healora PRO පිළිබඳව',
    aboutSub: 'බහුවිධ චර්ම රෝග AI පද්ධතිය',
    aboutDesc: 'DenseNet-121, Grad-CAM XAI සිතියම්, අදියර 3ක OOD ආරක්ෂාව සහ ශ්‍රී ලංකා රජයේ චර්ම රෝග සායන ජාලය සමඟ ක්‍රියාත්මක සායනික AI පද්ධතියකි.',
    watchDemo: 'වීඩියෝ මගපෙන්වීම බලන්න',
    replayOnboarding: 'හැඳින්වීම නැවත බලන්න',
    logoutBtn: 'ඉවත් වන්න',
    footerNote: 'Healora PRO • සායනික තීරණ සහාය සඳහා පමණි',
  },
  ta: {
    title: 'சுயவிவரம் & அமைப்புகள்',
    districtLabel: 'எனது மாவட்டம் (மருத்துவமனை பரிந்துரைக்கு)',
    languageTitle: 'செயலி மொழி',
    languageSub: 'இடைமுகம் மற்றும் குரல் AI மொழியை மாற்றும்',
    privacyTitle: 'பூஜ்ஜிய-சேமிப்பு மருத்துவ தனியுரிமை',
    privacyActive: 'பாதுகாப்பான RAM பகுப்பாய்வு இயங்குகிறது',
    privacyDesc: 'பதிவேற்றப்படும் தோல் புகைப்படங்கள் வெளிப்புற சேவையகங்களில் நிரந்தரமாக சேமிக்கப்படாது. உங்கள் வரலாறு இந்த சாதனத்தில் மட்டுமே இருக்கும்.',
    aboutTitle: 'Healora PRO பற்றி',
    aboutSub: 'பலதரவு தொலை-தோல் மருத்துவம்',
    aboutDesc: 'DenseNet-121, Grad-CAM XAI, 3-நிலை OOD பாதுகாப்பு மற்றும் இலங்கை அரசு தோல் மருத்துவமனை வலையமைப்புடன் கூடிய மருத்துவ AI தளம்.',
    watchDemo: 'டெமோ வீடியோவைப் பார்க்கவும்',
    replayOnboarding: 'அறிமுகத்தை மீண்டும் பார்க்கவும்',
    logoutBtn: 'வெளியேறு',
    footerNote: 'Healora PRO • மருத்துவ முடிவெடுக்கும் உதவிக்கு மட்டுமே',
  },
};

export default function ProfileTab({
  lang = 'en',
  onChangeLang,
  currentUser,
  onUpdateDistrict,
  zeroRetention = true,
  onToggleZeroRetention,
  onOpenVideo,
  onReplayOnboarding,
  onLogout,
}) {
  const c = PROFILE_COPY[lang] || PROFILE_COPY.en;

  return (
    <div className="px-4 py-4 md:px-0 md:py-2 max-w-2xl mx-auto space-y-4 md:space-y-5">
      <h2 className="text-lg md:text-2xl font-black text-slate-900">{c.title}</h2>

      {/* User Profile Card */}
      <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white rounded-3xl p-5 shadow-md space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center flex-shrink-0">
            <User className="w-7 h-7 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-black truncate">{currentUser?.name || 'Healora User'}</h3>
            <p className="text-xs text-blue-200 truncate">{currentUser?.email || 'demo@healora.lk'}</p>
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 text-[10px] font-bold">
              <ShieldCheck className="w-3 h-3" />
              {getLocalizedRole(currentUser?.role, lang)}
            </div>
          </div>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-white/15">
          <label className="text-[11px] font-bold text-blue-100 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-cyan-300" />
            {c.districtLabel}
          </label>
          <select
            value={(currentUser?.district || 'colombo').toLowerCase()}
            onChange={(e) => onUpdateDistrict?.(e.target.value)}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-bold outline-none cursor-pointer"
          >
            {SRI_LANKA_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id} className="text-slate-900 bg-white">
                {lang === 'en' ? d.en : `${d[lang] || d.en} (${d.en})`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Language Switcher (EN / SI / TA) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-900">{c.languageTitle}</h4>
            <p className="text-[11px] text-slate-500">{c.languageSub}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { code: 'en', label: 'EN • English' },
            { code: 'si', label: 'SI • සිංහල' },
            { code: 'ta', label: 'TA • தமிழ்' },
          ].map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => onChangeLang?.(item.code)}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                lang === item.code
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Zero-Retention Privacy Toggle & Info */}
      <div className="bg-white border border-emerald-200 rounded-2xl p-4 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-slate-900">{c.privacyTitle}</h4>
              <span className="text-[10px] font-bold text-emerald-700">{c.privacyActive}</span>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={zeroRetention}
            onClick={() => onToggleZeroRetention?.(!zeroRetention)}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer flex-shrink-0 ${
              zeroRetention ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                zeroRetention ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed">{c.privacyDesc}</p>
      </div>

      {/* About Healora PRO */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
            <Info className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
              {c.aboutTitle}
              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[9px] font-mono">
                v2.0
              </span>
            </h4>
            <p className="text-[10px] text-slate-400 font-semibold">{c.aboutSub}</p>
          </div>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed">{c.aboutDesc}</p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenVideo}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-rose-600" />
            {c.watchDemo}
          </button>
          <button
            type="button"
            onClick={onReplayOnboarding}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
            {c.replayOnboarding}
          </button>
        </div>
      </div>

      {/* Red Log Out Button */}
      <button
        type="button"
        onClick={onLogout}
        className="w-full min-h-[48px] rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.99]"
      >
        <LogOut className="w-4 h-4" />
        <span>{c.logoutBtn}</span>
      </button>

      <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 pb-2">
        <Sparkles className="w-3 h-3 text-blue-500" />
        <span>{c.footerNote}</span>
      </div>
    </div>
  );
}
