import React from 'react';
import { Play, Sparkles } from 'lucide-react';
import { HERO_IMG, LOGO_URL, DEMO_VIDEO_WATCH_URL } from '../data/clinicalData';

const WELCOME_COPY = {
  en: {
    tagline: 'Together we care',
    headlineLead: 'Check any skin spot',
    headlineBold: 'anytime, anywhere.',
    subtitle: 'AI dermatology triage & Sri Lanka clinic network.',
    getStarted: 'Get started',
    alreadyHaveAccount: 'Already have an account?',
    signIn: 'Sign in',
    watchDemo: 'Watch Clinical Demo Video',
    judgeDemo: 'One-Tap Judge Demo Login',
  },
  si: {
    tagline: 'එක්ව රැකවරණය සලසමු',
    headlineLead: 'ඕනෑම සමේ ලපයක් පරීක්ෂා කරන්න',
    headlineBold: 'ඕනෑම වේලාවක, ඕනෑම තැනක.',
    subtitle: 'AI චර්ම රෝග වර්ගීකරණය සහ ශ්‍රී ලංකා රෝහල් ජාලය.',
    getStarted: 'ආරම්භ කරන්න',
    alreadyHaveAccount: 'දැනටමත් ගිණුමක් තිබේද?',
    signIn: 'පිවිසෙන්න',
    watchDemo: 'සායනික වීඩියෝව බලන්න',
    judgeDemo: 'One-Tap Judge Demo Login',
  },
  ta: {
    tagline: 'இணைந்து அக்கறை கொள்வோம்',
    headlineLead: 'எந்த தோல் புள்ளியையும் சரிபார்க்கவும்',
    headlineBold: 'எப்போதும், எங்கும்.',
    subtitle: 'AI தோல் மருத்துவ வகைப்படுத்தல் & இலங்கை மருத்துவமனை வலையமைப்பு.',
    getStarted: 'தொடங்குங்கள்',
    alreadyHaveAccount: 'ஏற்கனவே கணக்கு உள்ளதா?',
    signIn: 'உள்நுழைக',
    watchDemo: 'மருத்துவ டெமோ வீடியோவைப் பார்',
    judgeDemo: 'One-Tap Judge Demo Login',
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
    <div className="min-h-screen w-full relative flex flex-col justify-between bg-white text-slate-900 overflow-hidden">
      {/* Full-Bleed Hero Background Photograph */}
      <img
        src={HERO_IMG}
        alt="Healora PRO Clinical Dermatology"
        className="absolute inset-0 w-full h-full object-cover object-[center_15%]"
      />

      {/* Soft Top White Scrim */}
      <header className="relative z-10 w-full bg-gradient-to-b from-white/95 via-white/85 to-transparent pt-5 pb-12 px-5 sm:px-8">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src={LOGO_URL}
              alt="Healora PRO"
              className="w-10 h-10 rounded-2xl object-cover ring-2 ring-blue-100 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-tight text-slate-900">
                  Healora
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-blue-600 text-white font-bold tracking-wide">
                  PRO
                </span>
              </div>
              <p className="text-[11px] font-semibold text-blue-700 leading-tight">
                {c.tagline}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Language Selector"
            className="flex items-center gap-1 bg-white/95 border border-slate-200 rounded-full p-1 shadow-xs"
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
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Smooth Dark Bottom Scrim for High-Contrast White Typography */}
      <div className="relative z-10 w-full bg-gradient-to-t from-slate-950/92 via-slate-900/70 to-transparent pt-28 pb-9 px-6">
        <div className="max-w-md mx-auto w-full space-y-5 text-center sm:text-left">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-[1.15]">
              {c.headlineLead}{' '}
              <span className="font-extrabold text-white">{c.headlineBold}</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-200 font-medium leading-relaxed">
              {c.subtitle}
            </p>
          </div>

          <div className="space-y-4 pt-1">
            <button
              type="button"
              onClick={onGetStarted}
              className="w-full rounded-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] py-4 px-6 text-white text-sm sm:text-base font-semibold shadow-lg transition cursor-pointer"
            >
              {c.getStarted}
            </button>

            <p className="text-center text-sm text-slate-200">
              {c.alreadyHaveAccount}{' '}
              <button
                type="button"
                onClick={onSignIn}
                className="font-bold text-white underline underline-offset-4 hover:text-blue-200 cursor-pointer"
              >
                {c.signIn}
              </button>
            </p>

            {/* Sleek Evaluator / Demo Controls */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleOpenDemoVideo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/25 text-white text-xs font-semibold transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-rose-500 text-rose-400" />
                <span>{c.watchDemo}</span>
              </button>

              {typeof onDemoLogin === 'function' && (
                <button
                  type="button"
                  onClick={onDemoLogin}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-500/20 hover:bg-emerald-500/35 backdrop-blur-xs border border-emerald-300/40 text-emerald-100 text-xs font-semibold transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{c.judgeDemo}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
