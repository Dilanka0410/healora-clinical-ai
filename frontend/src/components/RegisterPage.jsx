import React, { useState } from 'react';
import {
  User,
  Mail,
  Lock,
  MapPin,
  Stethoscope,
  BriefcaseMedical,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { LOGO_URL, SRI_LANKA_DISTRICTS } from '../data/clinicalData';

const REGISTER_COPY = {
  en: {
    backToLogin: '← Back to Login',
    title: 'Create Account',
    subtitle: 'Join Healora PRO for instant AI skin screening & Sri Lanka clinic referrals.',
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Nimali Perera',
    roleLabel: 'Select Your Role',
    rolePatient: 'Patient',
    roleDoctor: 'Doctor',
    roleNurse: 'Nurse / PHM',
    districtLabel: 'District (Sri Lanka)',
    contactLabel: 'Email or Mobile Number',
    contactPlaceholder: 'name@example.com or 077 123 4567',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 4 characters',
    createBtn: 'Create Account',
    privacyNote: 'Your profile and triage history stay securely on this device.',
    errMissingName: 'Please enter your full name.',
    errMissingContact: 'Please enter your email or mobile number.',
    errMissingPassword: 'Please choose a password (at least 4 characters).',
  },
  si: {
    backToLogin: '← පිවිසුමට ආපසු',
    title: 'නව ගිණුමක් සාදන්න',
    subtitle: 'ක්ෂණික AI සම පරීක්ෂාව සහ ශ්‍රී ලංකා රජයේ සායන සේවා සඳහා ලියාපදිංචි වන්න.',
    fullName: 'සම්පූර්ණ නම',
    fullNamePlaceholder: 'උදා: නිමාලි පෙරේරා',
    roleLabel: 'ඔබේ භූමිකාව තෝරන්න',
    rolePatient: 'රෝගියා (Patient)',
    roleDoctor: 'වෛද්‍ය (Doctor)',
    roleNurse: 'හෙද / PHM',
    districtLabel: 'දිස්ත්‍රික්කය (ශ්‍රී ලංකාව)',
    contactLabel: 'විද්‍යුත් තැපෑල හෝ දුරකථන අංකය',
    contactPlaceholder: 'name@example.com හෝ 077 123 4567',
    passwordLabel: 'මුරපදය',
    passwordPlaceholder: 'අවම වශයෙන් අකුරු 4ක්',
    createBtn: 'ගිණුම සාදන්න',
    privacyNote: 'ඔබේ ගිණුම සහ ස්කෑන් ඉතිහාසය මෙම උපාංගයේ ආරක්ෂිතව සුරැකේ.',
    errMissingName: 'කරුණාකර ඔබේ සම්පූර්ණ නම ඇතුළත් කරන්න.',
    errMissingContact: 'කරුණාකර විද්‍යුත් තැපෑල හෝ දුරකථන අංකය ඇතුළත් කරන්න.',
    errMissingPassword: 'කරුණාකර අකුරු 4කට වැඩි මුරපදයක් යොදන්න.',
  },
  ta: {
    backToLogin: '← உள்நுழைவுக்குத் திரும்பு',
    title: 'புதிய கணக்கை உருவாக்கவும்',
    subtitle: 'உடனடி AI தோல் பரிசோதனை மற்றும் இலங்கை மருத்துவமனை பரிந்துரைக்குப் பதிவு செய்யுங்கள்.',
    fullName: 'முழுப் பெயர்',
    fullNamePlaceholder: 'எ.கா. நிமாலி பெரேரா',
    roleLabel: 'உங்கள் பங்கைத் தேர்ந்தெடுக்கவும்',
    rolePatient: 'நோயாளி (Patient)',
    roleDoctor: 'மருத்துவர் (Doctor)',
    roleNurse: 'செவிலியர் / PHM',
    districtLabel: 'மாவட்டம் (இலங்கை)',
    contactLabel: 'மின்னஞ்சல் அல்லது கைபேசி எண்',
    contactPlaceholder: 'name@example.com அல்லது 077 123 4567',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: 'குறைந்தது 4 எழுத்துகள்',
    createBtn: 'கணக்கை உருவாக்கவும்',
    privacyNote: 'உங்கள் சுயவிவரம் மற்றும் வரலாறு இந்த சாதனத்தில் பாதுகாப்பாக சேமிக்கப்படும்.',
    errMissingName: 'உங்கள் முழுப் பெயரை உள்ளிடவும்.',
    errMissingContact: 'மின்னஞ்சல் அல்லது கைபேசி எண்ணை உள்ளிடவும்.',
    errMissingPassword: 'குறைந்தது 4 எழுத்துகள் கொண்ட கடவுச்சொல்லை உள்ளிடவும்.',
  },
};

const USERS_STORAGE_KEY = 'healora_registered_users';

export default function RegisterPage({
  lang = 'en',
  onChangeLang,
  onAuthenticated,
  onBackToLogin,
}) {
  const c = REGISTER_COPY[lang] || REGISTER_COPY.en;

  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Patient');
  const [district, setDistrict] = useState('colombo');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanContact = contact.trim();
    const cleanPassword = password.trim();

    if (!cleanName) {
      setError(c.errMissingName);
      return;
    }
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
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/50 to-teal-50/40 flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-lg space-y-4">
        {/* Top Bar: Back to Login + Language Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToLogin}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-blue-700 hover:border-blue-300 text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 hidden" />
            <span>{c.backToLogin}</span>
          </button>

          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
            {[
              { code: 'en', label: 'English' },
              { code: 'si', label: 'සිංහල' },
              { code: 'ta', label: 'தமிழ்' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLang?.(item.code)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  lang === item.code
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Focused Registration Card */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4">
            <img
              src={LOGO_URL}
              alt="Healora PRO"
              className="w-12 h-12 rounded-2xl object-cover ring-2 ring-blue-100 flex-shrink-0"
            />
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {c.title}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{c.subtitle}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { value: 'Patient', label: c.rolePatient, icon: User },
                  { value: 'Doctor', label: c.roleDoctor, icon: Stethoscope },
                  { value: 'Nurse / PHM', label: c.roleNurse, icon: BriefcaseMedical },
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
              className="w-full min-h-[50px] bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>{c.createBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed">{c.privacyNote}</p>
        </div>
      </div>
    </div>
  );
}
