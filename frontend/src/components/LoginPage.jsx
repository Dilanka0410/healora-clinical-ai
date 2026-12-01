import React, { useState } from 'react';
import {
  ChevronLeft,
  Sparkles,
  AlertCircle,
  Eye,
  EyeOff,
  Play,
} from 'lucide-react';
import { API_BASE_URL, LOGO_URL } from '../data/clinicalData';

const LOGIN_COPY = {
  en: {
    headerNote: 'Trusted clinical AI dermatology triage',
    signInTitle: 'Sign in to Healora PRO',
    signInSub: 'Access skin screening, history & Sri Lanka clinic referrals.',
    demoBtn: 'Quick Judge / Demo Login',
    orDivider: 'OR SIGN IN WITH ACCOUNT',
    contactLabel: 'Email or Mobile Number',
    contactPlaceholder: 'name@example.com or 077 123 4567',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    signInBtn: 'Sign in',
    watchDemo: 'Watch Demo Walkthrough',
    noAccount: 'New to Healora PRO?',
    registerNow: 'Get started',
    errMissingContact: 'Please enter your email or mobile number.',
    errMissingPassword: 'Please enter your password (at least 4 characters).',
    errInvalidCreds: 'Incorrect password for this account. Please try again or use Quick Demo Login.',
  },
  si: {
    headerNote: 'විශ්වාසදායක සායනික AI චර්ම රෝග වර්ගීකරණය',
    signInTitle: 'Healora PRO වෙත පිවිසෙන්න',
    signInSub: 'සමේ පරීක්ෂාව, පරීක්ෂණ ඉතිහාසය සහ රජයේ සායන වෙත පිවිසෙන්න.',
    demoBtn: 'Quick Judge / Demo Login',
    orDivider: 'හෝ ගිණුම් තොරතුරු ඇතුළත් කරන්න',
    contactLabel: 'විද්‍යුත් තැපෑල හෝ දුරකථන අංකය',
    contactPlaceholder: 'name@example.com හෝ 077 123 4567',
    passwordLabel: 'මුරපදය',
    passwordPlaceholder: 'ඔබගේ මුරපදය ඇතුළත් කරන්න',
    signInBtn: 'පිවිසෙන්න',
    watchDemo: 'වීඩියෝ මගපෙන්වීම බලන්න',
    noAccount: 'නව ගිණුමක් අවශ්‍යද?',
    registerNow: 'ආරම්භ කරන්න',
    errMissingContact: 'කරුණාකර ඔබගේ විද්‍යුත් තැපෑල හෝ දුරකථන අංකය ඇතුළත් කරන්න.',
    errMissingPassword: 'කරුණාකර අවම වශයෙන් අකුරු 4ක මුරපදයක් ඇතුළත් කරන්න.',
    errInvalidCreds: 'මුරපදය වැරදියි. නැතහොත් Quick Demo Login භාවිත කරන්න.',
  },
  ta: {
    headerNote: 'நம்பகமான மருத்துவ AI தோல் வகைப்படுத்தல்',
    signInTitle: 'Healora PRO-வில் உள்நுழையவும்',
    signInSub: 'தோல் பரிசோதனை, வரலாறு மற்றும் மருத்துவமனை தேடலுக்கு உள்நுழையவும்.',
    demoBtn: 'Quick Judge / Demo Login',
    orDivider: 'அல்லது கணக்கு விவரங்களுடன் உள்நுழையவும்',
    contactLabel: 'மின்னஞ்சல் அல்லது கைபேசி எண்',
    contactPlaceholder: 'name@example.com அல்லது 077 123 4567',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: 'உங்கள் கடவுச்சொல்லை உள்ளிடவும்',
    signInBtn: 'உள்நுழைக',
    watchDemo: 'டெமோ வீடியோவைப் பார்',
    noAccount: 'புதிய பயனரா?',
    registerNow: 'தொடங்குங்கள்',
    errMissingContact: 'உங்கள் மின்னஞ்சல் அல்லது கைபேசி எண்ணை உள்ளிடவும்.',
    errMissingPassword: 'குறைந்தது 4 எழுத்துகள் கொண்ட கடவுச்சொல்லை உள்ளிடவும்.',
    errInvalidCreds: 'தவறான கடவுச்சொல். மீண்டும் முயற்சிக்கவும் அல்லது Quick Demo Login-ஐப் பயன்படுத்தவும்.',
  },
};

const USERS_STORAGE_KEY = 'healora_registered_users';

export default function LoginPage({
  lang = 'en',
  onChangeLang,
  onBack,
  onAuthenticated,
  onGoToRegister,
  onOpenVideo,
}) {
  const c = LOGIN_COPY[lang] || LOGIN_COPY.en;

  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loginViaBackend = async (fallbackUser) => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 6000) : null;

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: fallbackUser.email,
          full_name: fallbackUser.name,
          district: fallbackUser.district,
          role: fallbackUser.role,
          preferred_lang: lang,
        }),
        signal: controller?.signal,
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.user) {
          return {
            ...fallbackUser,
            id: data.id || data.user.id || fallbackUser.id || null,
            name: data.user.name || fallbackUser.name,
            full_name: data.user.full_name || fallbackUser.name,
            district: data.user.district || fallbackUser.district,
            role: data.user.role || fallbackUser.role,
            email: data.user.email || fallbackUser.email,
            is_verified: true,
          };
        }
      }
    } catch {
      // Offline / unreachable backend fallback: continue with local session
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
    return fallbackUser;
  };

  const handleDemoLogin = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const user = await loginViaBackend({
        name: 'Kasun Jayawardena',
        role: 'Patient',
        district: 'colombo',
        email: 'judge.demo@healora.lk',
        isDemo: true,
      });
      onAuthenticated?.(user);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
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
      setSubmitting(true);
      try {
        const user = await loginViaBackend({
          id: matched.id || null,
          name: matched.name,
          role: matched.role || 'Patient',
          district: matched.district || 'colombo',
          email: matched.email,
        });
        onAuthenticated?.(user);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    let inferredName = cleanContact.includes('@') ? cleanContact.split('@')[0] : cleanContact;
    inferredName = inferredName
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    let inferredRole = 'Patient';
    if (/dr\.|doctor|clinician/i.test(cleanContact)) inferredRole = 'Doctor';
    else if (/nurse|phm|health/i.test(cleanContact)) inferredRole = 'Healthcare Worker';

    setSubmitting(true);
    try {
      const user = await loginViaBackend({
        name: inferredName || 'Healora User',
        role: inferredRole,
        district: 'colombo',
        email: cleanContact,
      });
      onAuthenticated?.(user);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen w-full px-6 py-8 text-slate-900 flex flex-col">
      <div className="max-w-md mx-auto w-full flex-1 flex flex-col justify-between space-y-6">
        <div className="space-y-6">
          {/* Top Bar: < Back Arrow + Language Switcher */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-1 bg-slate-100 rounded-full p-1">
              {[
                { code: 'en', label: 'EN' },
                { code: 'si', label: 'සිංහල' },
                { code: 'ta', label: 'தமிழ்' },
              ].map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLang?.(item.code)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                    lang === item.code
                      ? 'bg-white text-blue-700 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Brand Header */}
          <div className="space-y-3 text-center">
            <div className="flex items-center justify-center gap-2.5">
              <img
                src={LOGO_URL}
                alt="Healora PRO"
                className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200"
              />
              <span className="text-xs font-medium text-slate-500">{c.headerNote}</span>
            </div>
            <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight">
              {c.signInTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">{c.signInSub}</p>
          </div>

          {/* Sign In Form */}
          <form id="healora-signin-form" onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 px-1">
                {c.contactLabel}
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={c.contactPlaceholder}
                autoComplete="username"
                className="w-full bg-slate-100 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-slate-50 transition"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 px-1">
                {c.passwordLabel}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={c.passwordPlaceholder}
                  autoComplete="current-password"
                  className="w-full bg-slate-100 rounded-xl pl-4 pr-11 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-slate-50 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] py-4 px-6 text-white text-sm sm:text-base font-semibold shadow-lg transition cursor-pointer"
            >
              {c.signInBtn}
            </button>
          </form>

          {/* Divider + Quick Judge / Demo Login */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                {c.orDivider}
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full rounded-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-3.5 px-6 text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{c.demoBtn}</span>
            </button>

            {typeof onOpenVideo === 'function' && (
              <button
                type="button"
                onClick={onOpenVideo}
                className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-blue-600 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                <span>{c.watchDemo}</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Switch to Sign Up */}
        <p className="text-center text-sm text-slate-600 pb-2">
          {c.noAccount}{' '}
          <button
            type="button"
            onClick={onGoToRegister}
            className="font-bold text-blue-600 hover:text-blue-700 underline underline-offset-4 cursor-pointer"
          >
            {c.registerNow}
          </button>
        </p>
      </div>
    </div>
  );
}
