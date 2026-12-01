import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '../data/clinicalData';

const VERIFY_COPY = {
  en: {
    verifyEmailTitle: 'Verify Email',
    verifyAccountTitle: 'Verify Account',
    sentPrompt: "Please enter the 6-digit verification code we've sent to:",
    demoToastTitle: 'Simulated Verification Code (SMTP not configured):',
    autoFillBtn: 'Auto-fill',
    verifyBtn: 'Verify & Continue',
    verifyingBtn: 'Verifying...',
    editContactBtn: 'Edit email address',
    editPhoneBtn: 'Edit mobile number',
    resendBtn: 'Resend code',
    resendWait: (sec) => `Resend code (${sec}s)`,
    resentSuccess: 'A new 6-digit verification code has been sent.',
    signOut: 'Sign out',
    errIncomplete: 'Please enter all 6 digits of your verification code.',
    errInvalid: 'Invalid or expired verification code. Please try again.',
  },
  si: {
    verifyEmailTitle: 'විද්‍යුත් තැපෑල තහවුරු කරන්න',
    verifyAccountTitle: 'ගිණුම තහවුරු කරන්න',
    sentPrompt: 'අප විසින් පහත සඳහන් ලිපිනයට එවන ලද ඉලක්කම් 6ක කේතය ඇතුළත් කරන්න:',
    demoToastTitle: 'අනුකරණ සත්‍යාපන කේතය (SMTP සකසා නොමැත):',
    autoFillBtn: 'ස්වයංක්‍රීයව පුරවන්න',
    verifyBtn: 'තහවුරු කර ඉදිරියට යන්න',
    verifyingBtn: 'තහවුරු වෙමින්...',
    editContactBtn: 'විද්‍යුත් තැපෑල සංස්කරණය කරන්න',
    editPhoneBtn: 'දුරකථන අංකය සංස්කරණය කරන්න',
    resendBtn: 'කේතය නැවත එවන්න',
    resendWait: (sec) => `නැවත එවන්න (${sec}s)`,
    resentSuccess: 'නව ඉලක්කම් 6ක කේතයක් එවන ලදී.',
    signOut: 'ඉවත් වන්න',
    errIncomplete: 'කරුණාකර ඉලක්කම් 6ම ඇතුළත් කරන්න.',
    errInvalid: 'වැරදි හෝ කල් ඉකුත් වූ කේතයකි. නැවත උත්සාහ කරන්න.',
  },
  ta: {
    verifyEmailTitle: 'மின்னஞ்சலைச் சரிபார்க்கவும்',
    verifyAccountTitle: 'கணக்கைச் சரிபார்க்கவும்',
    sentPrompt: 'நாங்கள் அனுப்பிய 6 இலக்க சரிபார்ப்புக் குறியீட்டை உள்ளிடவும்:',
    demoToastTitle: 'மாதிரி சரிபார்ப்புக் குறியீடு (SMTP அமைக்கப்படவில்லை):',
    autoFillBtn: 'தானாக நிரப்பு',
    verifyBtn: 'சரிபார்த்து தொடரவும்',
    verifyingBtn: 'சரிபார்க்கிறது...',
    editContactBtn: 'மின்னஞ்சலைத் திருத்து',
    editPhoneBtn: 'கைபேசி எண்ணைத் திருத்து',
    resendBtn: 'குறியீட்டை மீண்டும் அனுப்பு',
    resendWait: (sec) => `மீண்டும் அனுப்பு (${sec}s)`,
    resentSuccess: 'புதிய 6 இலக்க குறியீடு அனுப்பப்பட்டது.',
    signOut: 'வெளியேறு',
    errIncomplete: 'தயவுசெய்து 6 இலக்கங்களையும் உள்ளிடவும்.',
    errInvalid: 'தவறான அல்லது காலாவதியான குறியீடு. மீண்டும் முயற்சிக்கவும்.',
  },
};

export default function VerifyScreen({
  lang = 'en',
  onChangeLang,
  pendingUser,
  otpState,
  onUpdateOtpState,
  onEditContact,
  onVerified,
  onSignOut,
}) {
  const c = VERIFY_COPY[lang] || VERIFY_COPY.en;
  const contact = pendingUser?.email || '';
  const isEmail = contact.includes('@');

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const inputRefs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleDigitChange = (idx, rawValue) => {
    const clean = rawValue.replace(/\D/g, '');
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev];
        next[idx] = '';
        return next;
      });
      return;
    }

    if (clean.length > 1) {
      const nextDigits = ['', '', '', '', '', ''];
      for (let i = 0; i < 6; i += 1) {
        nextDigits[i] = clean[i] || '';
      }
      setDigits(nextDigits);
      const focusIdx = Math.min(5, clean.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[idx] = clean;
      return next;
    });

    if (idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const nextDigits = ['', '', '', '', '', ''];
    for (let i = 0; i < 6; i += 1) {
      nextDigits[i] = pasted[i] || '';
    }
    setDigits(nextDigits);
    inputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const handleAutoFillDemo = () => {
    if (!otpState?.demoOtp) return;
    const chars = String(otpState.demoOtp).replace(/\D/g, '').slice(0, 6).split('');
    if (chars.length === 6) {
      setDigits(chars);
      setError('');
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (verifying) return;
    setError('');
    setInfoMsg('');

    const code = digits.join('');
    if (code.length !== 6) {
      setError(c.errIncomplete);
      return;
    }

    setVerifying(true);
    let verified = false;
    let verifiedProfileId = pendingUser?.id || null;
    let verifiedProfile = null;

    const profilePayload = {
      contact,
      otp: code,
      full_name: pendingUser?.full_name || pendingUser?.name || '',
      email: contact.includes('@') ? contact : pendingUser?.email || null,
      phone: contact.includes('@') ? pendingUser?.phone || null : contact,
      district: pendingUser?.district || 'colombo',
      role: pendingUser?.role || 'Patient',
      preferred_lang: lang,
    };

    try {
      if (otpState?.usedLocalFallback) {
        verified = code === String(otpState?.demoOtp || '');
        if (verified) {
          try {
            const syncRes = await fetch(`${API_BASE_URL}/auth/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(profilePayload),
            });
            if (syncRes.ok) {
              const syncData = await syncRes.json();
              verifiedProfileId = syncData?.id || syncData?.user?.id || verifiedProfileId;
              verifiedProfile = syncData?.user || null;
            }
          } catch {
            // Backend offline; continue with local verified user
          }
        }
      } else {
        const res = await fetch(`${API_BASE_URL}/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profilePayload),
        });

        if (res.ok) {
          const data = await res.json();
          verified = Boolean(data?.verified);
          verifiedProfileId = data?.id || data?.profile?.id || verifiedProfileId;
          verifiedProfile = data?.profile || null;
        } else {
          const errData = await res.json().catch(() => null);
          setError(errData?.detail || c.errInvalid);
          setVerifying(false);
          return;
        }
      }
    } catch {
      // Offline / unreachable backend fallback check against local demoOtp
      if (otpState?.demoOtp && code === String(otpState.demoOtp)) {
        verified = true;
      }
    } finally {
      setVerifying(false);
    }

    if (!verified) {
      setError(c.errInvalid);
      return;
    }

    onVerified?.({
      ...pendingUser,
      id: verifiedProfileId || verifiedProfile?.id || null,
      full_name: verifiedProfile?.full_name || pendingUser?.full_name || pendingUser?.name,
      is_verified: true,
    });
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setError('');
    setInfoMsg('');
    setResending(true);

    let simulated = true;
    let demoOtp = String(Math.floor(100000 + Math.random() * 900000));
    let usedLocalFallback = false;

    try {
      const res = await fetch(`${API_BASE_URL}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact,
          name: pendingUser?.name || '',
          lang,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        simulated = Boolean(data?.simulated);
        demoOtp = data?.demo_otp || null;
      } else {
        usedLocalFallback = true;
      }
    } catch {
      usedLocalFallback = true;
    } finally {
      setResending(false);
    }

    onUpdateOtpState?.({
      simulated: usedLocalFallback ? true : simulated,
      demoOtp,
      usedLocalFallback,
    });
    setCountdown(30);
    setDigits(['', '', '', '', '', '']);
    setInfoMsg(c.resentSuccess);
    inputRefs.current[0]?.focus();
  };

  return (
    <div className="bg-white min-h-screen w-full px-6 py-8 flex flex-col items-center justify-between text-center text-slate-900">
      {/* Top Bar: Language Switcher + Simulated OTP Toast */}
      <div className="w-full max-w-md space-y-3">
        <div className="flex justify-end">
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

        {otpState?.simulated && otpState?.demoOtp && (
          <div
            role="status"
            className="w-full px-3.5 py-2.5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center justify-between gap-2 text-left shadow-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span className="truncate">
                {c.demoToastTitle}{' '}
                <strong className="font-mono font-extrabold tracking-widest text-blue-700">
                  {otpState.demoOtp}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={handleAutoFillDemo}
              className="px-2.5 py-1 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex-shrink-0 cursor-pointer"
            >
              {c.autoFillBtn}
            </button>
          </div>
        )}
      </div>

      {/* Main Centered Verification Content */}
      <div className="w-full max-w-md mx-auto my-auto py-6 space-y-6">
        <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
          {isEmail ? c.verifyEmailTitle : c.verifyAccountTitle}
        </h1>

        {/* Crisp Line-Art Blue Envelope / Verification SVG Illustration */}
        <div className="flex justify-center">
          <div className="w-28 h-28 rounded-full bg-blue-50 flex items-center justify-center">
            <svg
              viewBox="0 0 96 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-20 h-20"
              aria-hidden="true"
            >
              <rect
                x="14"
                y="26"
                width="68"
                height="46"
                rx="8"
                stroke="#2563eb"
                strokeWidth="3"
                fill="#ffffff"
              />
              <path
                d="M16 30L48 53L80 30"
                stroke="#2563eb"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="72" cy="26" r="12" fill="#2563eb" />
              <path
                d="M66.5 26L70.2 29.7L77.5 22.3"
                stroke="#ffffff"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-sm text-slate-600 leading-relaxed">{c.sentPrompt}</p>
          <p className="text-sm sm:text-base font-extrabold text-slate-900 break-all">
            {contact}
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-5">
          {/* 6-Digit OTP Input Boxes */}
          <div
            className="grid grid-cols-6 gap-2 sm:gap-3 max-w-xs mx-auto"
            onPaste={handlePaste}
          >
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                aria-label={`Verification digit ${idx + 1}`}
                className="w-full h-12 sm:h-14 bg-slate-100 rounded-xl text-center text-lg sm:text-xl font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
              />
            ))}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          <div className="space-y-3 pt-1">
            <button
              type="submit"
              disabled={verifying}
              className="w-full rounded-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] py-3.5 px-6 text-white text-sm sm:text-base font-semibold shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {verifying && <RefreshCw className="w-4 h-4 animate-spin" />}
              <span>{verifying ? c.verifyingBtn : c.verifyBtn}</span>
            </button>

            <button
              type="button"
              onClick={onEditContact}
              className="w-full rounded-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-3 px-6 text-sm font-semibold transition cursor-pointer"
            >
              {isEmail ? c.editContactBtn : c.editPhoneBtn}
            </button>

            <button
              type="button"
              onClick={handleResend}
              disabled={countdown > 0 || resending}
              className="w-full rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 py-3 px-6 text-sm font-semibold transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {countdown > 0 ? c.resendWait(countdown) : c.resendBtn}
            </button>
          </div>
        </form>

        <div className="pt-1">
          <button
            type="button"
            onClick={onSignOut}
            className="text-sm font-semibold text-slate-500 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
          >
            {c.signOut}
          </button>
        </div>
      </div>

      <div className="h-4" />
    </div>
  );
}
