import React from 'react';
import { DERM_SAMPLE_IMG, LOGO_URL } from '../data/clinicalData';

const POST_VERIFY_COPY = {
  en: {
    scanBadge: 'AI Skin Scanner Ready',
    title: 'Welcome to Healora PRO',
    subtitle:
      "We're here to support you on your skin health journey — continue to the body map or take your first skin photo",
    getStarted: 'Get started',
  },
  si: {
    scanBadge: 'AI සමේ ස්කෑනරය සූදානම්',
    title: 'Healora PRO වෙත සාදරයෙන් පිළිගනිමු',
    subtitle:
      'ඔබේ සමේ සෞඛ්‍ය ගමනට සහාය වීමට අපි මෙහි සිටිමු — ශරීර සිතියම වෙත යන්න හෝ ඔබේ පළමු සමේ ඡායාරූපය ගන්න',
    getStarted: 'ආරම්භ කරන්න',
  },
  ta: {
    scanBadge: 'AI தோல் ஸ்கேனர் தயார்',
    title: 'Healora PRO-விற்கு நல்வரவு',
    subtitle:
      'உங்கள் தோல் ஆரோக்கிய பயணத்தில் உங்களுக்கு உதவ நாங்கள் உள்ளோம் — உடல் வரைபடத்திற்குச் செல்லவும் அல்லது உங்கள் முதல் தோல் புகைப்படத்தை எடுக்கவும்',
    getStarted: 'தொடங்குங்கள்',
  },
};

export default function PostVerifyWelcome({
  lang = 'en',
  onChangeLang,
  onComplete,
}) {
  const c = POST_VERIFY_COPY[lang] || POST_VERIFY_COPY.en;

  return (
    <div className="min-h-screen w-full bg-white flex flex-col text-slate-900">
      {/* Top 55%: Smartphone Camera Scanning a Skin Spot with Circular Focus Ring */}
      <div className="relative h-[55vh] min-h-[340px] w-full overflow-hidden bg-slate-100 flex items-center justify-center">
        <img
          src={DERM_SAMPLE_IMG}
          alt="Smartphone camera scanning a skin spot"
          className="absolute inset-0 w-full h-full object-cover object-center brightness-95"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/35 via-slate-900/15 to-slate-900/45" />

        {/* Language Switcher Pill at Top-Right */}
        <div className="absolute top-5 right-5 z-20 flex items-center gap-1 bg-white/95 border border-slate-200 rounded-full p-1 shadow-sm">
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
                  ? 'bg-blue-600 text-white shadow-xs font-bold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Sleek Smartphone Camera Frame + Circular Focus Ring Overlay */}
        <div className="relative z-10 w-56 sm:w-64 h-64 sm:h-72 rounded-[2rem] border-4 border-white/90 bg-slate-950/15 shadow-2xl overflow-hidden flex flex-col items-center justify-center backdrop-blur-[1px]">
          {/* Phone notch */}
          <div className="absolute top-2.5 w-16 h-1.5 rounded-full bg-white/80" />

          {/* Dermoscopy image inside phone lens */}
          <img
            src={DERM_SAMPLE_IMG}
            alt="Lesion inside smartphone viewfinder"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/15" />

          {/* Circular Target Focus Ring */}
          <div className="relative z-10 w-36 h-36 rounded-full border-2 border-white/90 shadow-[0_0_0_999px_rgba(15,23,42,0.25)] flex items-center justify-center">
            <div className="w-24 h-24 rounded-full border border-dashed border-cyan-300/90" />
            <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-white rounded-full" />
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-white rounded-full" />
            <span className="absolute -left-2 top-1/2 -translate-y-1/2 h-0.5 w-4 bg-white rounded-full" />
            <span className="absolute -right-2 top-1/2 -translate-y-1/2 h-0.5 w-4 bg-white rounded-full" />
          </div>

          <span className="absolute bottom-3 z-10 px-3 py-1 rounded-full bg-white/90 text-slate-900 text-[10px] font-bold shadow-sm">
            {c.scanBadge}
          </span>
        </div>
      </div>

      {/* Bottom 45%: Overlapping Pure-White Rounded Card with Centered Emblem */}
      <div className="relative z-20 -mt-8 flex-1 rounded-t-3xl bg-white px-6 pt-12 pb-8 text-center shadow-xl flex flex-col items-center justify-between">
        {/* Centered Circular Healora PRO Emblem on the Top Edge */}
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 w-18 h-18 rounded-full bg-white p-1.5 shadow-lg ring-1 ring-slate-200 flex items-center justify-center">
          <img
            src={LOGO_URL}
            alt="Healora PRO Emblem"
            className="w-full h-full rounded-full object-cover"
          />
        </div>

        <div className="max-w-md mx-auto w-full space-y-3 pt-2 my-auto">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {c.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {c.subtitle}
          </p>
        </div>

        <div className="max-w-md mx-auto w-full pt-6">
          <button
            type="button"
            onClick={onComplete}
            className="w-full rounded-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] py-4 px-6 text-white text-sm sm:text-base font-semibold shadow-lg transition cursor-pointer"
          >
            {c.getStarted}
          </button>
        </div>
      </div>
    </div>
  );
}
