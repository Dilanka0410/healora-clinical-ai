import React, { useState } from 'react';
import {
  ShieldPlus,
  User,
  Mail,
  Lock,
  MapPin,
  BriefcaseMedical,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { SRI_LANKA_DISTRICTS } from '../data/clinicalData';

const AUTH_COPY = {
  en: {
    welcomeTitle: 'Welcome to Healora PRO',
    welcomeSub: 'Sri Lanka Clinical AI Dermatology Triage',
    loginTab: 'Sign In',
    registerTab: 'Create Account',
    demoBtn: 'One-Tap Demo Login (Judge / Guest Mode)',
    demoHint: 'Instant access with sample profile • No typing required',
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Nimali Perera',
    roleLabel: 'Account Role',
    rolePatient: 'Patient',
    rolePhm: 'Healthcare Worker / PHM',
    districtLabel: 'District (Sri Lanka)',
    contactLabel: 'Email or Phone Number',
    contactPlaceholder: 'name@example.com or 077 123 4567',
    passwordLabel: 'Password',
    passwordPlaceholder: '••••••••',
    signInBtn: 'Sign In to Healora PRO',
    signUpBtn: 'Create Clinical Account',
    orDivider: 'OR SIGN IN WITH CREDENTIALS',
    privacyNote: 'Your session is stored locally on this device for instant clinical triage access.',
    errMissingContact: 'Please enter your email or phone number.',
    errMissingPassword: 'Please enter a password (at least 4 characters).',
    errMissingName: 'Please enter your full name.',
    errInvalidCreds: 'Invalid email/phone or password. Please check your credentials or use One-Tap Demo Login.',
  },
  si: {
    welcomeTitle: 'Healora PRO වෙත සාදරයෙන් පිළිගනිමු',
    welcomeSub: 'ශ්‍රී ලංකා සායනික AI චර්ම රෝග වර්ගීකරණ පද්ධතිය',
    loginTab: 'පිවිසෙන්න',
    registerTab: 'ලියාපදිංචි වන්න',
    demoBtn: 'One-Tap Demo Login (Judge / Guest Mode)',
    demoHint: 'ටයිප් කිරීමකින් තොරව ක්ෂණිකව පිවිසෙන්න',
    fullName: 'සම්පූර්ණ නම',
    fullNamePlaceholder: 'උදා: නිමාලි පෙරේරා',
    roleLabel: 'භූමිකාව (Role)',
    rolePatient: 'රෝගියා (Patient)',
    rolePhm: 'සෞඛ්‍ය සේවක / PHM',
    districtLabel: 'දිස්ත්‍රික්කය (ශ්‍රී ලංකාව)',
    contactLabel: 'විද්‍යුත් තැපෑල හෝ දුරකථන අංකය',
    contactPlaceholder: 'name@example.com හෝ 077 123 4567',
    passwordLabel: 'මුරපදය (Password)',
    passwordPlaceholder: '••••••••',
    signInBtn: 'Healora PRO වෙත පිවිසෙන්න',
    signUpBtn: 'ගිණුමක් සාදන්න',
    orDivider: 'හෝ ගිණුම් තොරතුරු ඇතුළත් කරන්න',
    privacyNote: 'ඔබගේ පිවිසුම් තොරතුරු මෙම උපාංගයේ පමණක් ආරක්ෂිතව තැන්පත් කෙරේ.',
    errMissingContact: 'කරුණාකර ඔබගේ විද්‍යුත් තැපෑල හෝ දුරකථන අංකය ඇතුළත් කරන්න.',
    errMissingPassword: 'කරුණාකර මුරපදයක් ඇතුළත් කරන්න.',
    errMissingName: 'කරුණාකර ඔබගේ සම්පූර්ණ නම ඇතුළත් කරන්න.',
    errInvalidCreds: 'ඇතුළත් කළ තොරතුරු වැරදියි. නැතහොත් One-Tap Demo Login භාවිත කරන්න.',
  },
  ta: {
    welcomeTitle: 'Healora PRO-விற்கு நல்வரவு',
    welcomeSub: 'இலங்கை மருத்துவ AI தோல் பரிசோதனை தளம்',
    loginTab: 'உள்நுழைக',
    registerTab: 'பதிவு செய்க',
    demoBtn: 'One-Tap Demo Login (Judge / Guest Mode)',
    demoHint: 'தட்டச்சு செய்யாமல் உடனடியாக உள்நுழையவும்',
    fullName: 'முழுப் பெயர்',
    fullNamePlaceholder: 'எ.கா. நிமாலி பெரேரா',
    roleLabel: 'பயனர் வகை (Role)',
    rolePatient: 'நோயாளி (Patient)',
    rolePhm: 'சுகாதார பணியாளர் / PHM',
    districtLabel: 'மாவட்டம் (இலங்கை)',
    contactLabel: 'மின்னஞ்சல் அல்லது தொலைபேசி எண்',
    contactPlaceholder: 'name@example.com அல்லது 077 123 4567',
    passwordLabel: 'கடவுச்சொல் (Password)',
    passwordPlaceholder: '••••••••',
    signInBtn: 'Healora PRO-வில் உள்நுழைக',
    signUpBtn: 'கணக்கை உருவாக்கவும்',
    orDivider: 'அல்லது விவரங்களுடன் உள்நுழையவும்',
    privacyNote: 'உங்கள் அமர்வு இந்த சாதனத்தில் மட்டுமே பாதுகாப்பாக சேமிக்கப்படும்.',
    errMissingContact: 'உங்கள் மின்னஞ்சல் அல்லது தொலைபேசி எண்ணை உள்ளிடவும்.',
    errMissingPassword: 'கடவுச்சொல்லை உள்ளிடவும்.',
    errMissingName: 'உங்கள் முழுப் பெயரை உள்ளிடவும்.',
    errInvalidCreds: 'தவறான விவரங்கள். மீண்டும் முயற்சிக்கவும் அல்லது One-Tap Demo Login-ஐப் பயன்படுத்தவும்.',
  },
};

const USERS_STORAGE_KEY = 'healora_registered_users';

export default function AuthScreen({ lang = 'en', onChangeLang, onAuthenticated }) {
  const c = AUTH_COPY[lang] || AUTH_COPY.en;

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Patient');
  const [district, setDistrict] = useState('colombo');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleJudgeDemoLogin = () => {
    const demoUser = {
      name: 'Kasun Jayawardena',
      role: 'Patient',
      district: 'colombo',
      email: 'judge.demo@healora.lk',
      isDemo: true,
    };
    onAuthenticated?.(demoUser);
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

    if (mode === 'register') {
      const cleanName = fullName.trim();
      if (!cleanName) {
        setError(c.errMissingName);
        return;
      }

      const newUser = {
        name: cleanName,
        role,
        district,
        email: cleanContact,
        password: cleanPassword,
      };

      const filtered = existingUsers.filter(
        (u) => (u.email || '').toLowerCase() !== cleanContact.toLowerCase()
      );
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([newUser, ...filtered]));

      onAuthenticated?.({
        name: newUser.name,
        role: newUser.role,
        district: newUser.district,
        email: newUser.email,
      });
      return;
    }

    // Login mode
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

    // Fallback: allow signing in directly with any valid email/phone for convenience, inferring name/role
    let inferredName = cleanContact.includes('@') ? cleanContact.split('@')[0] : cleanContact;
    inferredName = inferredName
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    const inferredRole =
      /dr\.|doctor|phm|nurse|clinician/i.test(cleanContact) ? 'Healthcare Worker / PHM' : 'Patient';

    onAuthenticated?.({
      name: inferredName || 'Healora User',
      role: inferredRole,
      district: 'colombo',
      email: cleanContact,
    });
  };

  return (
    <div className="flex-1 min-h-screen w-full bg-slate-50 md:bg-gradient-to-br md:from-slate-100 md:via-blue-50/70 md:to-indigo-100/60 md:flex md:items-center md:justify-center md:py-10 md:px-4 overflow-y-auto">
      <div className="w-full md:max-w-md mx-auto flex flex-col bg-slate-50 md:bg-white md:rounded-3xl md:shadow-2xl md:border md:border-slate-200/80 px-5 py-6 md:p-7">
        {/* Top Language Pills */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <ShieldPlus className="w-5 h-5" />
          </div>
          <div>
            <span className="text-sm font-black text-slate-900 tracking-tight">Healora PRO</span>
            <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">Sri Lanka</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
          {[
            { code: 'en', label: 'EN' },
            { code: 'si', label: 'සිං' },
            { code: 'ta', label: 'தமி' },
          ].map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => onChangeLang?.(item.code)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                lang === item.code ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Greeting */}
      <div className="mb-5">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">{c.welcomeTitle}</h1>
        <p className="text-xs text-slate-500 font-medium mt-1">{c.welcomeSub}</p>
      </div>

      {/* Prominent One-Tap Demo Login Card */}
      <div className="mb-5 p-3.5 rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-blue-700 text-white shadow-lg space-y-2">
        <button
          type="button"
          onClick={handleJudgeDemoLogin}
          className="w-full min-h-[48px] bg-white text-slate-900 hover:bg-emerald-50 rounded-xl px-4 py-2.5 font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition cursor-pointer active:scale-[0.99]"
        >
          <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{c.demoBtn}</span>
          <ArrowRight className="w-4 h-4 text-blue-600 flex-shrink-0" />
        </button>
        <p className="text-[11px] text-emerald-50 text-center font-medium">{c.demoHint}</p>
      </div>

      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/80 rounded-2xl mb-5">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`min-h-[42px] rounded-xl text-xs font-extrabold transition cursor-pointer ${
            mode === 'login'
              ? 'bg-white text-blue-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {c.loginTab}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`min-h-[42px] rounded-xl text-xs font-extrabold transition cursor-pointer ${
            mode === 'register'
              ? 'bg-white text-blue-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {c.registerTab}
        </button>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 pb-1">
          <div className="h-px flex-1 bg-slate-100" />
          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{c.orDivider}</span>
          <div className="h-px flex-1 bg-slate-100" />
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'register' && (
          <>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">{c.fullName}</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={c.fullNamePlaceholder}
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">{c.roleLabel}</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'Patient', label: c.rolePatient, icon: User },
                  { value: 'Healthcare Worker / PHM', label: c.rolePhm, icon: BriefcaseMedical },
                ].map((opt) => {
                  const OptIcon = opt.icon;
                  const active = role === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRole(opt.value)}
                      className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        active
                          ? 'bg-blue-50 border-blue-500 text-blue-800 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <OptIcon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">{c.districtLabel}</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                >
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {lang === 'en' ? d.en : `${d[lang] || d.en} (${d.en})`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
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
              className="w-full min-h-[46px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
              className="w-full min-h-[46px] pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
          className="w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          <span>{mode === 'login' ? c.signInBtn : c.signUpBtn}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-[11px] text-slate-400 text-center mt-5 px-4 leading-relaxed">
        {c.privacyNote}
      </p>
      </div>
    </div>
  );
}
