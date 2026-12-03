import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  AlertCircle,
  Eye,
  EyeOff,
  Play,
  Mail,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { API_BASE_URL, LOGO_URL } from '../data/clinicalData';
import { sendEmailOtp } from '../lib/emailOtpService';

const LOGIN_COPY = {
  en: {
    headerNote: 'Trusted clinical AI dermatology triage',
    signInTitle: 'Sign in to Healora PRO',
    signInSub: 'Access skin screening, history & Sri Lanka clinic referrals.',
    otpModeTab: 'Email OTP',
    passwordModeTab: 'Password',
    emailLabel: 'Email Address',
    emailPlaceholder: 'name@example.com',
    contactLabel: 'Email or Mobile Number',
    contactPlaceholder: 'name@example.com or 077 123 4567',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    sendOtpBtn: 'Send OTP',
    sendingOtpBtn: 'Sending OTP...',
    resendOtpBtn: 'Resend OTP',
    resendWait: (sec) => `Resend OTP (${sec}s)`,
    otpInputLabel: '6-Digit Verification Code',
    otpInputPlaceholder: 'Enter 6-digit code from inbox',
    verifySignInBtn: 'Verify & Sign In',
    signInBtn: 'Sign in',
    sentInboxToast: 'Verification code sent to your email inbox',
    watchDemo: 'Watch Demo Walkthrough',
    noAccount: 'New to Healora PRO?',
    registerNow: 'Get started',
    errMissingEmail: 'Please enter a valid email address.',
    errMissingContact: 'Please enter your email or mobile number.',
    errMissingPassword: 'Please enter your password (at least 4 characters).',
    errInvalidCreds: 'Incorrect password for this account. Please try again.',
    errOtpIncomplete: 'Please enter the 6-digit verification code sent to your email.',
    errOtpExpired: 'Verification code expired (5 minutes). Please click Resend OTP.',
    errOtpMismatch: 'Invalid verification code. Please check your email inbox and try again.',
  },
  si: {
    headerNote: 'විශ්වාසදායක සායනික AI චර්ම රෝග වර්ගීකරණය',
    signInTitle: 'Healora PRO වෙත පිවිසෙන්න',
    signInSub: 'සමේ පරීක්ෂාව, පරීක්ෂණ ඉතිහාසය සහ රජයේ සායන වෙත පිවිසෙන්න.',
    otpModeTab: 'විද්‍යුත් තැපැල් OTP',
    passwordModeTab: 'මුරපදය',
    emailLabel: 'විද්‍යුත් තැපැල් ලිපිනය',
    emailPlaceholder: 'name@example.com',
    contactLabel: 'විද්‍යුත් තැපෑල හෝ දුරකථන අංකය',
    contactPlaceholder: 'name@example.com හෝ 077 123 4567',
    passwordLabel: 'මුරපදය',
    passwordPlaceholder: 'ඔබගේ මුරපදය ඇතුළත් කරන්න',
    sendOtpBtn: 'OTP කේතය යවන්න',
    sendingOtpBtn: 'OTP යවමින්...',
    resendOtpBtn: 'OTP නැවත එවන්න',
    resendWait: (sec) => `නැවත එවන්න (${sec}s)`,
    otpInputLabel: 'ඉලක්කම් 6ක සත්‍යාපන කේතය',
    otpInputPlaceholder: 'විද්‍යුත් තැපෑලට ලැබුණු කේතය ඇතුළත් කරන්න',
    verifySignInBtn: 'තහවුරු කර පිවිසෙන්න',
    signInBtn: 'පිවිසෙන්න',
    sentInboxToast: 'Verification code sent to your email inbox',
    watchDemo: 'වීඩියෝ මගපෙන්වීම බලන්න',
    noAccount: 'නව ගිණුමක් අවශ්‍යද?',
    registerNow: 'ආරම්භ කරන්න',
    errMissingEmail: 'කරුණාකර වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න.',
    errMissingContact: 'කරුණාකර ඔබගේ විද්‍යුත් තැපෑල හෝ දුරකථන අංකය ඇතුළත් කරන්න.',
    errMissingPassword: 'කරුණාකර අවම වශයෙන් අකුරු 4ක මුරපදයක් ඇතුළත් කරන්න.',
    errInvalidCreds: 'මුරපදය වැරදියි. කරුණාකර නැවත උත්සාහ කරන්න.',
    errOtpIncomplete: 'කරුණාකර ඉලක්කම් 6ක සත්‍යාපන කේතය ඇතුළත් කරන්න.',
    errOtpExpired: 'කේතය කල් ඉකුත් වී ඇත (මිනිත්තු 5). කරුණාකර නැවත OTP යවන්න.',
    errOtpMismatch: 'වැරදි සත්‍යාපන කේතයකි. ඔබගේ විද්‍යුත් තැපෑල පරීක්ෂා කරන්න.',
  },
  ta: {
    headerNote: 'நம்பகமான மருத்துவ AI தோல் வகைப்படுத்தல்',
    signInTitle: 'Healora PRO-வில் உள்நுழையவும்',
    signInSub: 'தோல் பரிசோதனை, வரலாறு மற்றும் மருத்துவமனை தேடலுக்கு உள்நுழையவும்.',
    otpModeTab: 'மின்னஞ்சல் OTP',
    passwordModeTab: 'கடவுச்சொல்',
    emailLabel: 'மின்னஞ்சல் முகவரி',
    emailPlaceholder: 'name@example.com',
    contactLabel: 'மின்னஞ்சல் அல்லது கைபேசி எண்',
    contactPlaceholder: 'name@example.com அல்லது 077 123 4567',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: 'உங்கள் கடவுச்சொல்லை உள்ளிடவும்',
    sendOtpBtn: 'OTP அனுப்பு',
    sendingOtpBtn: 'OTP அனுப்பப்படுகிறது...',
    resendOtpBtn: 'OTP மீண்டும் அனுப்பு',
    resendWait: (sec) => `மீண்டும் அனுப்பு (${sec}s)`,
    otpInputLabel: '6 இலக்க சரிபார்ப்புக் குறியீடு',
    otpInputPlaceholder: 'மின்னஞ்சலில் உள்ள 6 இலக்கக் குறியீட்டை உள்ளிடவும்',
    verifySignInBtn: 'சரிபார்த்து உள்நுழைக',
    signInBtn: 'உள்நுழைக',
    sentInboxToast: 'Verification code sent to your email inbox',
    watchDemo: 'டெமோ வீடியோவைப் பார்',
    noAccount: 'புதிய பயனரா?',
    registerNow: 'தொடங்குங்கள்',
    errMissingEmail: 'செல்லுபடியாகும் மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    errMissingContact: 'உங்கள் மின்னஞ்சல் அல்லது கைபேசி எண்ணை உள்ளிடவும்.',
    errMissingPassword: 'குறைந்தது 4 எழுத்துகள் கொண்ட கடவுச்சொல்லை உள்ளிடவும்.',
    errInvalidCreds: 'தவறான கடவுச்சொல். மீண்டும் முயற்சிக்கவும்.',
    errOtpIncomplete: 'உங்கள் மின்னஞ்சலுக்கு அனுப்பப்பட்ட 6 இலக்கக் குறியீட்டை உள்ளிடவும்.',
    errOtpExpired: 'சரிபார்ப்புக் குறியீடு காலாவதியானது (5 நிமிடங்கள்). மீண்டும் அனுப்பவும்.',
    errOtpMismatch: 'தவறான குறியீடு. உங்கள் மின்னஞ்சல் இன்பாக்ஸைச் சரிபார்க்கவும்.',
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

  const [authMode, setAuthMode] = useState('otp'); // 'otp' | 'password'
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Manual EmailJS OTP state (5-minute expiry, never auto-filled or printed on screen)
  const [otpSession, setOtpSession] = useState(null); // { otpCode, expiresAt, email }
  const [enteredOtp, setEnteredOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [otpToast, setOtpToast] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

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

  const resolveUserProfile = (cleanContact) => {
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
      return {
        matched,
        userSeed: {
          id: matched.id || null,
          name: matched.name,
          role: matched.role || 'Patient',
          district: matched.district || 'colombo',
          email: matched.email,
        },
      };
    }

    let inferredName = cleanContact.includes('@') ? cleanContact.split('@')[0] : cleanContact;
    inferredName = inferredName
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    let inferredRole = 'Patient';
    if (/dr\.|doctor|clinician/i.test(cleanContact)) inferredRole = 'Doctor';
    else if (/nurse|phm|health/i.test(cleanContact)) inferredRole = 'Healthcare Worker';

    return {
      matched: null,
      userSeed: {
        name: inferredName || 'Healora User',
        role: inferredRole,
        district: 'colombo',
        email: cleanContact,
      },
    };
  };

  const handleSendOtp = async () => {
    if (sendingOtp) return;
    setError('');
    setOtpToast('');

    const cleanEmail = contact.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(c.errMissingEmail);
      return;
    }

    setSendingOtp(true);
    try {
      const { otpCode, expiresAt, email } = await sendEmailOtp(cleanEmail);
      setOtpSession({ otpCode, expiresAt, email });
      setEnteredOtp('');
      setResendCooldown(30);
      setOtpToast(c.sentInboxToast);
    } catch (err) {
      setError(err?.message || c.errMissingEmail);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const cleanEmail = contact.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(c.errMissingEmail);
      return;
    }

    const cleanCode = enteredOtp.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setError(c.errOtpIncomplete);
      return;
    }

    if (
      !otpSession ||
      otpSession.email.toLowerCase() !== cleanEmail.toLowerCase() ||
      Date.now() > Number(otpSession.expiresAt || 0)
    ) {
      setError(c.errOtpExpired);
      return;
    }

    if (cleanCode !== String(otpSession.otpCode)) {
      setError(c.errOtpMismatch);
      return;
    }

    setSubmitting(true);
    try {
      const { userSeed } = resolveUserProfile(cleanEmail);
      const user = await loginViaBackend(userSeed);
      onAuthenticated?.({ ...user, is_verified: true });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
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

    const { matched, userSeed } = resolveUserProfile(cleanContact);
    if (matched && matched.password && matched.password !== cleanPassword) {
      setError(c.errInvalidCreds);
      return;
    }

    setSubmitting(true);
    try {
      const user = await loginViaBackend(userSeed);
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

          {/* Auth Mode Toggle: Email OTP vs Password */}
          <div className="grid grid-cols-2 gap-1 bg-slate-100 rounded-full p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode('otp');
                setError('');
              }}
              className={`py-2 px-3 rounded-full text-xs font-bold transition cursor-pointer ${
                authMode === 'otp'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {c.otpModeTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('password');
                setError('');
              }}
              className={`py-2 px-3 rounded-full text-xs font-bold transition cursor-pointer ${
                authMode === 'password'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {c.passwordModeTab}
            </button>
          </div>

          {authMode === 'otp' ? (
            <form id="healora-signin-otp-form" onSubmit={handleVerifyOtpSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {otpToast && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{otpToast}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 px-1">
                  {c.emailLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={c.emailPlaceholder}
                    autoComplete="email"
                    className="flex-1 min-w-0 bg-slate-100 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-slate-50 transition"
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={sendingOtp || (otpSession && resendCooldown > 0)}
                    className="px-4 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {sendingOtp ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>{c.sendingOtpBtn}</span>
                      </>
                    ) : otpSession && resendCooldown > 0 ? (
                      <span>{c.resendWait(resendCooldown)}</span>
                    ) : (
                      <>
                        <Mail className="w-3.5 h-3.5" />
                        <span>{otpSession ? c.resendOtpBtn : c.sendOtpBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {otpSession && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 px-1">
                    {c.otpInputLabel}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder={c.otpInputPlaceholder}
                    className="w-full bg-slate-100 rounded-xl px-4 py-3.5 text-center text-lg font-extrabold tracking-[0.35em] text-slate-900 placeholder:tracking-normal placeholder:text-xs placeholder:font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-slate-50 transition"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !otpSession}
                className="w-full rounded-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] py-4 px-6 text-white text-sm sm:text-base font-semibold shadow-lg transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {c.verifySignInBtn}
              </button>
            </form>
          ) : (
            <form id="healora-signin-form" onSubmit={handlePasswordSubmit} className="space-y-4">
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
                disabled={submitting}
                className="w-full rounded-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] py-4 px-6 text-white text-sm sm:text-base font-semibold shadow-lg transition cursor-pointer disabled:opacity-60"
              >
                {c.signInBtn}
              </button>
            </form>
          )}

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
