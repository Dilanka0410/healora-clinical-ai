import React, { useState } from 'react';
import {
  Mail,
  Lock,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Play,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import {
  LOGO_URL,
  HERO_IMG,
  DEMO_VIDEO_WATCH_URL,
} from '../data/clinicalData';

const LOGIN_COPY = {
  en: {
    brandSub: 'Sri Lanka Clinical AI',
    tagline: 'AI-Powered Dermatology Triage & Sri Lanka Care Network',
    verifiedBadge: 'DenseNet-121 • Grad-CAM Explainable AI',
    videoBadge: '2m 11s Walkthrough',
    videoTitle: 'Watch Clinical Demo Walkthrough',
    videoSub: 'See multimodal skin screening, Grad-CAM heatmaps & PDF referrals in action',
    watchNow: 'Play Demo Video',
    openYoutube: 'YouTube',
    signInTitle: 'Welcome Back',
    signInSub: 'Sign in to access skin lesion screening, history & hospital referrals.',
    demoBtn: 'One-Tap Demo Login (Judge / Guest)',
    demoHint: 'Instant demo session • No typing required',
    orDivider: 'OR SIGN IN WITH ACCOUNT',
    contactLabel: 'Email or Mobile Number',
    contactPlaceholder: 'name@example.com or 077 123 4567',
    passwordLabel: 'Password',
    passwordPlaceholder: '••••••••',
    signInBtn: 'Sign In',
    noAccount: "Don't have an account?",
    registerNow: 'Register Now →',
    errMissingContact: 'Please enter your email or mobile number.',
    errMissingPassword: 'Please enter a password (at least 4 characters).',
    errInvalidCreds: 'Incorrect password for this account. Please try again or use Demo Login.',
  },
  si: {
    brandSub: 'ශ්‍රී ලංකා සායනික AI',
    tagline: 'AI චර්ම රෝග වර්ගීකරණය සහ ශ්‍රී ලංකා රෝහල් යොමු ජාලය',
    verifiedBadge: 'DenseNet-121 • Grad-CAM පැහැදිලි AI',
    videoBadge: 'විනාඩි 2 තත්. 11',
    videoTitle: 'Watch Clinical Demo Walkthrough (වීඩියෝ මගපෙන්වීම)',
    videoSub: 'සමේ පරීක්ෂාව, Grad-CAM සිතියම් සහ PDF යොමු වාර්තා ක්‍රියාත්මක වන අයුරු බලන්න',
    watchNow: 'වීඩියෝව බලන්න',
    openYoutube: 'YouTube',
    signInTitle: 'නැවත සාදරයෙන් පිළිගනිමු',
    signInSub: 'සමේ පරීක්ෂාව, පරීක්ෂණ ඉතිහාසය සහ රජයේ සායන වෙත පිවිසෙන්න.',
    demoBtn: 'One-Tap Demo Login (Judge / Guest)',
    demoHint: 'ටයිප් කිරීමකින් තොරව ක්ෂණිකව පිවිසෙන්න',
    orDivider: 'හෝ ගිණුම් තොරතුරු ඇතුළත් කරන්න',
    contactLabel: 'විද්‍යුත් තැපෑල හෝ දුරකථන අංකය',
    contactPlaceholder: 'name@example.com හෝ 077 123 4567',
    passwordLabel: 'මුරපදය',
    passwordPlaceholder: '••••••••',
    signInBtn: 'පිවිසෙන්න',
    noAccount: 'ගිණුමක් නොමැතිද?',
    registerNow: 'දැන් ලියාපදිංචි වන්න →',
    errMissingContact: 'කරුණාකර ඔබගේ විද්‍යුත් තැපෑල හෝ දුරකථන අංකය ඇතුළත් කරන්න.',
    errMissingPassword: 'කරුණාකර අවම වශයෙන් අකුරු 4ක මුරපදයක් ඇතුළත් කරන්න.',
    errInvalidCreds: 'මුරපදය වැරදියි. නැවත උත්සාහ කරන්න හෝ Demo Login භාවිත කරන්න.',
  },
  ta: {
    brandSub: 'இலங்கை மருத்துவ AI',
    tagline: 'AI தோல் நோய் பரிசோதனை & இலங்கை மருத்துவ பரிந்துரை வலையமைப்பு',
    verifiedBadge: 'DenseNet-121 • Grad-CAM விளக்க AI',
    videoBadge: '2நி 11வி டெமோ',
    videoTitle: 'Watch Clinical Demo Walkthrough (டெமோ வீடியோ)',
    videoSub: 'தோல் பரிசோதனை, Grad-CAM வரைபடம் மற்றும் PDF பரிந்துரை செயல்முறையைப் பார்க்கவும்',
    watchNow: 'வீடியோவைப் பார்',
    openYoutube: 'YouTube',
    signInTitle: 'நல்வரவு',
    signInSub: 'தோல் பரிசோதனை, வரலாறு மற்றும் மருத்துவமனை தேடலுக்கு உள்நுழையவும்.',
    demoBtn: 'One-Tap Demo Login (Judge / Guest)',
    demoHint: 'தட்டச்சு செய்யாமல் உடனடியாக உள்நுழையவும்',
    orDivider: 'அல்லது கணக்கு விவரங்களுடன் உள்நுழையவும்',
    contactLabel: 'மின்னஞ்சல் அல்லது கைபேசி எண்',
    contactPlaceholder: 'name@example.com அல்லது 077 123 4567',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: '••••••••',
    signInBtn: 'உள்நுழைக',
    noAccount: 'கணக்கு இல்லையா?',
    registerNow: 'இப்போது பதிவு செய்க →',
    errMissingContact: 'உங்கள் மின்னஞ்சல் அல்லது கைபேசி எண்ணை உள்ளிடவும்.',
    errMissingPassword: 'குறைந்தது 4 எழுத்துகள் கொண்ட கடவுச்சொல்லை உள்ளிடவும்.',
    errInvalidCreds: 'தவறான கடவுச்சொல். மீண்டும் முயற்சிக்கவும் அல்லது Demo Login-ஐப் பயன்படுத்தவும்.',
  },
};

const USERS_STORAGE_KEY = 'healora_registered_users';

export default function LoginPage({
  lang = 'en',
  onChangeLang,
  onAuthenticated,
  onGoToRegister,
  onOpenVideo,
}) {
  const c = LOGIN_COPY[lang] || LOGIN_COPY.en;

  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleDemoLogin = () => {
    onAuthenticated?.({
      name: 'Kasun Jayawardena',
      role: 'Patient',
      district: 'colombo',
      email: 'judge.demo@healora.lk',
      isDemo: true,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const cleanContact = contact.trim();
    const cleanPassword = password.trim();

    if (!cleanContact) {
      setError(c.errMissingContact);
      return;
    }
    if (cleanPassword.length < 4) {
      setError(c.errMissingPassword);
      return;
    }

    let existingUsers = [];
    try {
      existingUsers = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
      if (!Array.isArray(existingUsers)) existingUsers = [];
    } catch {
      existingUsers = [];
    }

    const matched = existingUsers.find(
      (u) => (u.email || '').toLowerCase() === cleanContact.toLowerCase()
    );

    if (matched) {
      if (matched.password && matched.password !== cleanPassword) {
        setError(c.errInvalidCreds);
        return;
      }
      onAuthenticated?.({
        name: matched.name,
        role: matched.role || 'Patient',
        district: matched.district || 'colombo',
        email: matched.email,
      });
      return;
    }

    let inferredName = cleanContact.includes('@') ? cleanContact.split('@')[0] : cleanContact;
    inferredName = inferredName
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    let inferredRole = 'Patient';
    if (/dr\.|doctor|clinician/i.test(cleanContact)) inferredRole = 'Doctor';
    else if (/nurse|phm/i.test(cleanContact)) inferredRole = 'Nurse / PHM';

    onAuthenticated?.({
      name: inferredName || 'Healora User',
      role: inferredRole,
      district: 'colombo',
      email: cleanContact,
    });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/50 to-teal-50/40 grid grid-cols-1 lg:grid-cols-12">
      {/* Left Side (Desktop) / Top Visual Card (Mobile): Clinical Showcase + Demo Video */}
      <div className="lg:col-span-7 bg-gradient-to-br from-blue-950 via-blue-900 to-teal-900 text-white p-5 sm:p-8 lg:p-12 flex flex-col justify-between gap-6 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-400/15 blur-3xl pointer-events-none" />

        {/* Header: Logo + Prominent Language Selector */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={LOGO_URL}
              alt="Healora PRO"
              className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white/30 shadow-md"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight">Healora</span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/15 border border-white/25 font-bold text-cyan-200">
                  PRO
                </span>
              </div>
              <p className="text-[11px] font-semibold text-blue-200">{c.brandSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-white/10 border border-white/20 rounded-xl p-1">
            {[
              { code: 'en', label: 'English' },
              { code: 'si', label: 'සිංහල' },
              { code: 'ta', label: 'தமிழ்' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLang?.(item.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  lang === item.code
                    ? 'bg-white text-blue-950 shadow-sm font-bold'
                    : 'text-blue-100 hover:bg-white/15'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Center: Mission Tagline + Clinical Doctor Photo */}
        <div className="relative z-10 space-y-5 my-auto py-2">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold text-cyan-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              {c.verifiedBadge}
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-[1.18]">
              {c.tagline}
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-7">
              <img
                src={HERO_IMG}
                alt="Healora PRO Clinical Dermatology"
                className="w-full h-48 sm:h-60 lg:h-64 rounded-3xl object-cover shadow-2xl border border-white/20"
              />
            </div>

            {/* YouTube Demo Video Card */}
            <div className="sm:col-span-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-md flex-shrink-0">
                  <Play className="w-5 h-5 fill-white ml-0.5" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-bold text-blue-100">
                  {c.videoBadge}
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="text-sm font-extrabold text-white leading-snug">
                  {c.videoTitle}
                </h2>
                <p className="text-[11px] text-blue-100/85 leading-relaxed">
                  {c.videoSub}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onOpenVideo}
                  className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-white text-slate-900 hover:bg-blue-50 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                  <span>{c.watchNow}</span>
                </button>
                <a
                  href={DEMO_VIDEO_WATCH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={c.openYoutube}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-1 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-blue-200/80 font-medium hidden lg:block">
          © 2026 Healora PRO • Zero-Retention Clinical AI Decision Support
        </div>
      </div>

      {/* Right Side (Desktop) / Main Form Card (Mobile): Clean Login Form */}
      <div className="lg:col-span-5 flex items-center justify-center p-5 sm:p-8 lg:p-10">
        <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">{c.signInTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{c.signInSub}</p>
          </div>

          {/* Prominent One-Tap Demo Login (Judge / Guest) */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-blue-700 text-white shadow-md space-y-2">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full min-h-[48px] bg-white text-slate-900 hover:bg-emerald-50 rounded-xl px-4 py-2.5 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer active:scale-[0.99]"
            >
              <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{c.demoBtn}</span>
              <ArrowRight className="w-4 h-4 text-blue-600 flex-shrink-0" />
            </button>
            <p className="text-[11px] text-emerald-50 text-center font-medium">{c.demoHint}</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
              {c.orDivider}
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">{c.contactLabel}</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={c.contactPlaceholder}
                  className="w-full min-h-[48px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">{c.passwordLabel}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={c.passwordPlaceholder}
                  className="w-full min-h-[48px] pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[50px] bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{c.signInBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Navigate to Dedicated RegisterPage */}
          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500 mb-2">{c.noAccount}</p>
            <button
              type="button"
              onClick={onGoToRegister}
              className="w-full min-h-[44px] rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs sm:text-sm font-extrabold transition cursor-pointer"
            >
              {c.registerNow}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
