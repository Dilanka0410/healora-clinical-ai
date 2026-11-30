import React from 'react';
import { Play, Sparkles, ShieldCheck } from 'lucide-react';
import { HERO_IMG, LOGO_URL, DEMO_VIDEO_WATCH_URL } from '../data/clinicalData';

const WELCOME_COPY = {
  en: {
    tagline: 'Together we care',
    clinicalBadge: 'SRI LANKA CLINICAL AI TRIAGE',
    headlineLead: 'Check any skin spot',
    headlineAccent: 'anytime, anywhere.',
    subtitle:
      'Instant AI dermatology risk screening, Grad-CAM explainability, and Sri Lanka clinic referrals in Sinhala, Tamil, and English.',
    getStarted: 'Get started',
    alreadyHaveAccount: 'Already have an account?',
    signIn: 'Sign in',
    watchDemo: 'Watch Clinical Demo Video',
    judgeDemo: 'One-Tap Judge Demo Login',
    trustTitle: 'Clinical Triage Engine',
    trustCard: 'DenseNet-121 Dermoscopy AI • 3-Language Voice Assistant • Offline Rural Sync',
  },
  si: {
    tagline: 'එක්ව රැකවරණය සලසමු',
    clinicalBadge: 'ශ්‍රී ලංකා සායනික AI වර්ගීකරණය',
    headlineLead: 'ඕනෑම සමේ ලපයක් පරීක්ෂා කරන්න',
    headlineAccent: 'ඕනෑම වේලාවක, ඕනෑම තැනක.',
    subtitle:
      'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් ක්ෂණික AI චර්ම රෝග අවදානම් පරීක්ෂාව, Grad-CAM පැහැදිලි කිරීම් සහ ශ්‍රී ලංකා සායන යොමු කිරීම්.',
    getStarted: 'ආරම්භ කරන්න',
    alreadyHaveAccount: 'දැනටමත් ගිණුමක් තිබේද?',
    signIn: 'පිවිසෙන්න',
    watchDemo: 'සායනික වීඩියෝව බලන්න',
    judgeDemo: 'One-Tap Judge Demo Login',
    trustTitle: 'සායනික AI පද්ධතිය',
    trustCard: 'DenseNet-121 Dermoscopy AI • ත්‍රිභාෂා හඬ සහාය • නොබැඳි ග්‍රාමීය සමමුහුර්තකරණය',
  },
  ta: {
    tagline: 'இணைந்து அக்கறை கொள்வோம்',
    clinicalBadge: 'இலங்கை மருத்துவ AI வகைப்படுத்தல்',
    headlineLead: 'எந்த தோல் புள்ளியையும் சரிபார்க்கவும்',
    headlineAccent: 'எப்போதும், எங்கும்.',
    subtitle:
      'சிங்களம், தமிழ் மற்றும் ஆங்கிலத்தில் உடனடி AI தோல் நோய் அபாய மதிப்பீடு, Grad-CAM விளக்கங்கள் மற்றும் இலங்கை மருத்துவமனை பரிந்துரைகள்.',
    getStarted: 'தொடங்குங்கள்',
    alreadyHaveAccount: 'ஏற்கனவே கணக்கு உள்ளதா?',
    signIn: 'உள்நுழைக',
    watchDemo: 'மருத்துவ டெமோ வீடியோவைப் பார்',
    judgeDemo: 'One-Tap Judge Demo Login',
    trustTitle: 'மருத்துவ AI தளம்',
    trustCard: 'DenseNet-121 Dermoscopy AI • மும்மொழி குரல் உதவியாளர் • ஆஃப்லைன் ஒத்திசைவு',
  },
};

export default function WelcomeScreen({
  lang = 'en',
  onChangeLang,
  onGetStarted,
  onSignIn,
  onOpenVideo,
  onDemoLogin,
}) {
  const c = WELCOME_COPY[lang] || WELCOME_COPY.en;

  const handleOpenDemoVideo = () => {
    if (typeof onOpenVideo === 'function') {
      onOpenVideo();
    } else {
      window.open(DEMO_VIDEO_WATCH_URL, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden w-full bg-white text-slate-900 flex flex-col lg:grid lg:grid-cols-2">
      {/* Mobile View (< lg): Clean Top Rounded Hero Image Banner (No Text Over Face) */}
      <div className="lg:hidden w-full bg-white flex-shrink-0">
        <img
          src={HERO_IMG}
          alt="Healora PRO Clinical Dermatology"
          className="h-52 sm:h-60 w-full object-cover object-[center_20%] rounded-b-3xl shadow-sm"
        />
      </div>

      {/* Left Column: Clean Pure White Brand & Action Panel */}
      <div className="bg-white flex-1 flex flex-col justify-between h-full p-5 sm:p-8 lg:px-12 lg:py-7 gap-4 lg:gap-5">
        {/* Top Bar: Healora PRO Brand + Language Switcher */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={LOGO_URL}
              alt="Healora PRO"
              className="w-10 h-10 rounded-xl object-cover ring-2 ring-blue-100 shadow-xs flex-shrink-0"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-tight text-slate-900">
                  Healora
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-blue-600 text-white font-bold tracking-wide">
                  PRO
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 leading-tight">
                {c.tagline}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Language Selector"
            className="flex items-center gap-1 bg-slate-100 rounded-full p-1"
          >
            {[
              { code: 'en', label: 'EN' },
              { code: 'si', label: 'සිංහල' },
              { code: 'ta', label: 'தமிழ்' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLang?.(item.code)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  lang === item.code
                    ? 'bg-white text-blue-700 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        {/* Center Hero Copy & Primary CTAs (Zero Image Overlap) */}
        <main className="my-auto max-w-xl space-y-4 lg:space-y-5 py-1">
          <div>
            <span className="inline-block bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full tracking-wide">
              {c.clinicalBadge}
            </span>

            <h1 className="mt-3 text-3xl sm:text-4xl xl:text-[42px] font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              {c.headlineLead}{' '}
              <span className="text-blue-600">{c.headlineAccent}</span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base lg:text-[17px] mt-3 leading-relaxed">
              {c.subtitle}
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={onGetStarted}
                className="w-full sm:w-auto px-10 py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-sm sm:text-base font-semibold shadow-lg shadow-blue-600/25 transition cursor-pointer"
              >
                {c.getStarted}
              </button>
            </div>

            <p className="text-sm text-slate-600 text-center sm:text-left">
              {c.alreadyHaveAccount}{' '}
              <button
                type="button"
                onClick={onSignIn}
                className="font-bold text-blue-600 hover:text-blue-700 underline underline-offset-4 cursor-pointer"
              >
                {c.signIn}
              </button>
            </p>
          </div>
        </main>

        {/* Bottom Demo & Evaluator Action Pills */}
        <footer className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleOpenDemoVideo}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
            <span>{c.watchDemo}</span>
          </button>

          {typeof onDemoLogin === 'function' && (
            <button
              type="button"
              onClick={onDemoLogin}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>{c.judgeDemo}</span>
            </button>
          )}
        </footer>
      </div>

      {/* Right Column (Desktop >= lg): Crystal-Clear Unobstructed Visual Showcase */}
      <div className="relative hidden lg:block h-full bg-slate-100 overflow-hidden">
        <img
          src={HERO_IMG}
          alt="Healora PRO Clinician & Patient Care"
          className="w-full h-full object-cover object-[center_25%]"
        />

        {/* Single Tasteful Floating Glassmorphic Trust Card at Bottom-Left */}
        <div className="absolute bottom-6 left-6 z-10 backdrop-blur-md bg-white/90 rounded-2xl p-4 shadow-xl max-w-sm border border-white/70 space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="text-xs font-extrabold text-slate-900 tracking-tight">
              {c.trustTitle}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-700 leading-relaxed">
            {c.trustCard}
          </p>
        </div>
      </div>
    </div>
  );
}
