import React, { useState } from 'react';
import { ChevronLeft, Eye, EyeOff, AlertCircle, RefreshCw } from 'lucide-react';
import { API_BASE_URL, LOGO_URL, SRI_LANKA_DISTRICTS } from '../data/clinicalData';

const SIGNUP_COPY = {
  en: {
    headerNote: 'Trusted clinical AI dermatology triage',
    title: 'Sign up to Healora PRO',
    fullName: 'Full name',
    fullNamePlaceholder: 'e.g. Nimali Perera',
    contact: 'Email or Mobile Number',
    contactPlaceholder: 'name@example.com or 077 123 4567',
    district: 'District',
    role: 'Role',
    rolePatient: 'Patient',
    roleHealthWorker: 'Healthcare Worker',
    password: 'Password',
    passwordPlaceholder: 'Create a strong password',
    passwordHelper: 'At least 8 characters, 1 capital, 1 digit',
    termsPrefix: 'I agree to the',
    termsLink: 'Terms & Privacy Policy',
    termsSuffix: 'and consent to zero-retention clinical triage processing.',
    getStarted: 'Get started',
    sendingCode: 'Sending code...',
    errName: 'Please enter your full name.',
    errContact: 'Please enter a valid email or mobile number.',
    errPassword: 'Password must be at least 8 characters with 1 capital letter and 1 digit.',
    errTerms: 'Please accept the Terms & Privacy Policy to continue.',
  },
  si: {
    headerNote: 'විශ්වාසදායක සායනික AI චර්ම රෝග වර්ගීකරණය',
    title: 'Healora PRO වෙත ලියාපදිංචි වන්න',
    fullName: 'සම්පූර්ණ නම',
    fullNamePlaceholder: 'උදා: නිමාලි පෙරේරා',
    contact: 'විද්‍යුත් තැපෑල හෝ දුරකථන අංකය',
    contactPlaceholder: 'name@example.com හෝ 077 123 4567',
    district: 'දිස්ත්‍රික්කය',
    role: 'භූමිකාව',
    rolePatient: 'රෝගියා (Patient)',
    roleHealthWorker: 'සෞඛ්‍ය සේවක (Healthcare Worker)',
    password: 'මුරපදය',
    passwordPlaceholder: 'ශක්තිමත් මුරපදයක් යොදන්න',
    passwordHelper: 'අවම වශයෙන් අකුරු 8ක්, කැපිටල් අකුරක් (1) සහ ඉලක්කමක් (1)',
    termsPrefix: 'මම',
    termsLink: 'නියමයන් සහ පෞද්ගලිකත්ව ප්‍රතිපත්තිය',
    termsSuffix: 'පිළිගන්නා අතර දත්ත සුරැකීමකින් තොර AI පරීක්ෂාවට එකඟ වෙමි.',
    getStarted: 'ආරම්භ කරන්න',
    sendingCode: 'කේතය යවමින් පවතී...',
    errName: 'කරුණාකර ඔබේ සම්පූර්ණ නම ඇතුළත් කරන්න.',
    errContact: 'කරුණාකර වලංගු විද්‍යුත් තැපෑලක් හෝ දුරකථන අංකයක් ඇතුළත් කරන්න.',
    errPassword: 'මුරපදය අවම අකුරු 8ක්, කැපිටල් අකුරක් සහ ඉලක්කමක් අඩංගු විය යුතුය.',
    errTerms: 'ඉදිරියට යාමට කරුණාකර නියමයන් සහ පෞද්ගලිකත්ව ප්‍රතිපත්තියට එකඟ වන්න.',
  },
  ta: {
    headerNote: 'நம்பகமான மருத்துவ AI தோல் வகைப்படுத்தல்',
    title: 'Healora PRO-வில் பதிவு செய்க',
    fullName: 'முழுப் பெயர்',
    fullNamePlaceholder: 'எ.கா. நிமாலி பெரேரா',
    contact: 'மின்னஞ்சல் அல்லது கைபேசி எண்',
    contactPlaceholder: 'name@example.com அல்லது 077 123 4567',
    district: 'மாவட்டம்',
    role: 'பங்கு',
    rolePatient: 'நோயாளி (Patient)',
    roleHealthWorker: 'சுகாதார பணியாளர் (Healthcare Worker)',
    password: 'கடவுச்சொல்',
    passwordPlaceholder: 'வலுவான கடவுச்சொல்லை உள்ளிடவும்',
    passwordHelper: 'குறைந்தது 8 எழுத்துகள், 1 பெரிய எழுத்து, 1 எண்',
    termsPrefix: 'நான்',
    termsLink: 'விதிமுறைகள் மற்றும் தனியுரிமைக் கொள்கையை',
    termsSuffix: 'ஏற்கிறேன்.',
    getStarted: 'தொடங்குங்கள்',
    sendingCode: 'குறியீடு அனுப்பப்படுகிறது...',
    errName: 'உங்கள் முழுப் பெயரை உள்ளிடவும்.',
    errContact: 'செல்லுபடியாகும் மின்னஞ்சல் அல்லது கைபேசி எண்ணை உள்ளிடவும்.',
    errPassword: 'கடவுச்சொல்லில் குறைந்தது 8 எழுத்துகள், 1 பெரிய எழுத்து மற்றும் 1 எண் இருக்க வேண்டும்.',
    errTerms: 'தொடர விதிமுறைகள் மற்றும் தனியுரிமைக் கொள்கையை ஏற்கவும்.',
  },
};

export default function SignUpScreen({
  lang = 'en',
  onChangeLang,
  initialValues = null,
  onBack,
  onOtpSent,
}) {
  const c = SIGNUP_COPY[lang] || SIGNUP_COPY.en;

  const [fullName, setFullName] = useState(initialValues?.name || '');
  const [contact, setContact] = useState(initialValues?.email || '');
  const [district, setDistrict] = useState(initialValues?.district || 'colombo');
  const [role, setRole] = useState(initialValues?.role || 'Patient');
  const [password, setPassword] = useState(initialValues?.password || '');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(Boolean(initialValues?.acceptedTerms));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (submitting) return;
    setError('');

    const cleanName = fullName.trim();
    const cleanContact = contact.trim();
    const cleanPassword = password;

    if (!cleanName) {
      setError(c.errName);
      return;
    }
    if (!cleanContact) {
      setError(c.errContact);
      return;
    }
    const hasUpper = /[A-Z]/.test(cleanPassword);
    const hasDigit = /\d/.test(cleanPassword);
    if (cleanPassword.length < 8 || !hasUpper || !hasDigit) {
      setError(c.errPassword);
      return;
    }
    if (!acceptedTerms) {
      setError(c.errTerms);
      return;
    }

    setSubmitting(true);

    let simulated = true;
    let demoOtp = String(Math.floor(100000 + Math.random() * 900000));
    let usedLocalFallback = false;

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 5000) : null;

    try {
      const res = await fetch(`${API_BASE_URL}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: cleanContact,
          name: cleanName,
          district,
          role,
          lang,
        }),
        signal: controller?.signal,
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
      if (timeoutId) clearTimeout(timeoutId);
      setSubmitting(false);
    }

    onOtpSent?.({
      pendingUser: {
        name: cleanName,
        full_name: cleanName,
        email: cleanContact,
        phone: cleanContact.includes('@') ? null : cleanContact,
        district,
        role,
        password: cleanPassword,
        acceptedTerms: true,
      },
      simulated: usedLocalFallback ? true : simulated,
      demoOtp,
      usedLocalFallback,
    });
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

          {/* Brand Header + Centered Title */}
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2.5">
              <img
                src={LOGO_URL}
                alt="Healora PRO"
                className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200"
              />
              <span className="text-xs font-medium text-slate-500">
                {c.headerNote}
              </span>
            </div>

            <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 text-center tracking-tight">
              {c.title}
            </h1>
          </div>

          {/* Clean Borderless Light-Gray Rounded Form */}
          <form
            id="healora-signup-form"
            onSubmit={handleSubmit}
            className="flex-1 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3.5">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 px-1">
                {c.fullName}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={c.fullNamePlaceholder}
                autoComplete="name"
                className="w-full bg-slate-100 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-slate-50 transition"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 px-1">
                {c.contact}
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={c.contactPlaceholder}
                autoComplete="email"
                className="w-full bg-slate-100 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-slate-50 transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 px-1">
                  {c.district}
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full bg-slate-100 rounded-xl px-4 py-3.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
                >
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {lang === 'en' ? d.en : `${d[lang] || d.en} (${d.en})`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 px-1">
                  {c.role}
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-100 rounded-xl px-4 py-3.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
                >
                  <option value="Patient">{c.rolePatient}</option>
                  <option value="Healthcare Worker">{c.roleHealthWorker}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 px-1">
                {c.password}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={c.passwordPlaceholder}
                  autoComplete="new-password"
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
              <p className="text-[11px] text-slate-500 px-1 pt-0.5">
                {c.passwordHelper}
              </p>
            </div>

            <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 flex-shrink-0 cursor-pointer"
              />
              <span className="text-xs text-slate-600 leading-relaxed">
                {c.termsPrefix}{' '}
                <span className="font-semibold text-blue-600">{c.termsLink}</span>{' '}
                {c.termsSuffix}
              </span>
            </label>
            </div>

            {/* Bottom Primary Pill CTA */}
            <div className="pt-2 pb-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] py-4 px-6 text-white text-sm sm:text-base font-semibold shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting && <RefreshCw className="w-4 h-4 animate-spin" />}
                <span>{submitting ? c.sendingCode : c.getStarted}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
