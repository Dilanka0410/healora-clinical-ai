import React, { useState } from 'react';
import {
  Scan,
  ShieldCheck,
  MapPin,
  ArrowRight,
  ChevronLeft,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

const ONBOARDING_SLIDES = [
  {
    id: 'screening',
    badge: {
      en: 'Multimodal AI Engine',
      si: 'බහුවිධ AI තාක්ෂණය',
      ta: 'பலதரவு AI இயந்திரம்',
    },
    title: {
      en: 'Instant AI Skin Screening',
      si: 'ක්ෂණික AI සම පරීක්ෂාව',
      ta: 'உடனடி AI தோல் பரிசோதனை',
    },
    subtitle: {
      en: 'DenseNet-121 Multimodal Risk Analysis',
      si: 'DenseNet-121 බහුවිධ අවදානම් විශ්ලේෂණය',
      ta: 'DenseNet-121 பலதரவு அபாய பகுப்பாய்வு',
    },
    description: {
      en: 'Capture a skin lesion with your phone camera and combine it with age, anatomical site, and ABCDE symptoms for rapid clinical triage.',
      si: 'ඔබේ දුරකථන කැමරාවෙන් සමේ ඡායාරූපයක් ගෙන වයස, ශරීර ස්ථානය සහ ABCDE රෝග ලක්ෂණ සමඟ ක්ෂණික සායනික තක්සේරුවක් ලබාගන්න.',
      ta: 'உங்கள் தொலைபேசி கேமரா மூலம் தோல் புகைப்படத்தை எடுத்து வயது, உடற்பகுதி மற்றும் ABCDE அறிகுறிகளுடன் விரைவான மருத்துவ மதிப்பீட்டைப் பெறுங்கள்.',
    },
    highlights: {
      en: ['7-Class HAM10000 Lesion Triage', 'ABCDE Symptom Escalation Logic', 'Zero-Retention Volatile Processing'],
      si: ['වර්ග 7ක සමේ රෝග හඳුනාගැනීම', 'ABCDE අවදානම් සලකුණු පරීක්ෂාව', 'දත්ත සුරැකීමකින් තොර පෞද්ගලිකත්වය'],
      ta: ['7-வகை தோல் பாதிப்பு கண்டறிதல்', 'ABCDE அபாய முன்னுரிமை', 'தரவு சேமிப்பற்ற தனியுரிமை பாதுகாப்பு'],
    },
    icon: Scan,
    accent: 'from-blue-600 to-indigo-600',
    iconBg: 'bg-blue-50 text-blue-600 border-blue-200',
  },
  {
    id: 'xai',
    badge: {
      en: 'Clinical Safety & XAI',
      si: 'සායනික ආරක්ෂාව සහ XAI',
      ta: 'மருத்துவ பாதுகாப்பு & XAI',
    },
    title: {
      en: 'Explainable Grad-CAM & Safety',
      si: 'පැහැදිලි Grad-CAM සහ ආරක්ෂාව',
      ta: 'விளக்கமளிக்கும் Grad-CAM & பாதுகாப்பு',
    },
    subtitle: {
      en: 'Visual Heatmaps + OOD Image Protection',
      si: 'දෘශ්‍ය Heatmap සිතියම් + OOD ආරක්ෂාව',
      ta: 'காட்சி வெப்ப வரைபடம் + OOD பாதுகாப்பு',
    },
    description: {
      en: 'See exactly which pigment patterns the AI focused on via Grad-CAM overlays, backed by 3-stage out-of-distribution & blur/glare guardrails.',
      si: 'Grad-CAM සිතියම් මඟින් AI අවධානය යොමු කළ කලාප පැහැදිලිව දැකගන්න. නුසුදුසු හෝ බොඳ වූ ඡායාරූප ස්වයංක්‍රීයව හඳුනාගෙන වළක්වයි.',
      ta: 'Grad-CAM வரைபடங்கள் மூலம் AI கவனம் செலுத்திய பகுதிகளைப் பாருங்கள். மங்கலான அல்லது தவறான படங்களைத் தானாகத் தடுக்கும் பாதுகாப்பு உள்ளது.',
    },
    highlights: {
      en: ['Grad-CAM Attention Heatmaps', '3-Stage OOD & Blur/Glare Guardrail', '65% Confidence Safety Threshold'],
      si: ['Grad-CAM අවධානම් සිතියම්', 'අදියර 3ක OOD සහ බොඳවීම් ආරක්ෂාව', '65% ආරක්ෂිත විශ්වාසනීයත්ව සීමාව'],
      ta: ['Grad-CAM கவன வரைபடங்கள்', '3-நிலை OOD மற்றும் ஒளித் தடுப்பு', '65% நம்பகத்தன்மை பாதுகாப்பு வரம்பு'],
    },
    icon: ShieldCheck,
    accent: 'from-emerald-600 to-teal-600',
    iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  },
  {
    id: 'network',
    badge: {
      en: 'Island-Wide Care',
      si: 'දිවයින පුරා සේවාව',
      ta: 'நாடு தழுவிய சேவை',
    },
    title: {
      en: 'Sri Lanka Care & Referral Network',
      si: 'ශ්‍රී ලංකා සායන හා යොමු ජාලය',
      ta: 'இலங்கை மருத்துவ பரிந்துரை வலையமைப்பு',
    },
    subtitle: {
      en: 'Trilingual Voice AI & Hospital Referrals',
      si: 'ත්‍රිභාෂා හඬ සහාය සහ රජයේ රෝහල් යොමු',
      ta: 'மும்மொழி குரல் AI & அரசு மருத்துவமனைகள்',
    },
    description: {
      en: 'Ask questions by voice in Sinhala, Tamil, or English, export Clinical Referral PDFs, and locate free Government Dermatology Clinics in your district.',
      si: 'සිංහල, දෙමළ හෝ ඉංග්‍රීසි හඬින් AI සහායකයාගෙන් අසන්න, PDF වාර්තා ලබාගන්න, සහ ඔබේ දිස්ත්‍රික්කයේ රජයේ චර්ම රෝග සායන සොයාගන්න.',
      ta: 'சிங்களம், தமிழ் அல்லது ஆங்கிலத்தில் குரல் மூலம் கேளுங்கள், PDF அறிக்கைகளைப் பெறுங்கள், உங்கள் மாவட்ட அரசு தோல் மருத்துவமனைகளைக் கண்டறியுங்கள்.',
    },
    highlights: {
      en: ['Sinhala, Tamil & English Voice AI', 'One-Tap Clinical Referral PDF', '25-District Sri Lanka Clinic Finder'],
      si: ['සිංහල, දෙමළ හා ඉංග්‍රීසි හඬ AI', 'ක්ෂණික සායනික PDF වාර්තාව', 'දිස්ත්‍රික් 25හි රජයේ සායන සෙවුම'],
      ta: ['சிங்களம், தமிழ் & ஆங்கில குரல் AI', 'உடனடி மருத்துவ பரிந்துரை PDF', '25 மாவட்ட அரசு மருத்துவமனை தேடல்'],
    },
    icon: MapPin,
    accent: 'from-indigo-600 to-blue-700',
    iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-200',
  },
];

export default function OnboardingScreen({ lang = 'en', onChangeLang, onComplete }) {
  const [step, setStep] = useState(0);
  const slide = ONBOARDING_SLIDES[step];
  const Icon = slide.icon;
  const isLast = step === ONBOARDING_SLIDES.length - 1;

  return (
    <div className="flex-1 min-h-screen w-full bg-slate-50 md:bg-gradient-to-br md:from-slate-100 md:via-blue-50/70 md:to-indigo-100/60 md:flex md:items-center md:justify-center md:p-6">
      <div className="min-h-screen md:min-h-[640px] w-full md:max-w-md mx-auto flex flex-col justify-between bg-slate-50 md:bg-white md:rounded-3xl md:shadow-2xl md:border md:border-slate-200/80 px-6 py-6 md:p-8">
        {/* Top Bar: Language + Skip */}
      <div className="flex items-center justify-between gap-2">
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
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                lang === item.code
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition cursor-pointer"
        >
          {lang === 'si' ? 'මඟ හරින්න' : lang === 'ta' ? 'தவிர்' : 'Skip'}
        </button>
      </div>

      {/* Main Slide Content */}
      <div className="flex-1 flex flex-col justify-center py-6 space-y-6">
        <div className="relative mx-auto w-full">
          <div className={`w-20 h-20 mx-auto rounded-3xl border-2 flex items-center justify-center shadow-lg ${slide.iconBg}`}>
            <Icon className="w-10 h-10" />
          </div>
        </div>

        <div className="text-center space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-bold">
            <Sparkles className="w-3 h-3" />
            {slide.badge[lang] || slide.badge.en}
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
            {slide.title[lang] || slide.title.en}
          </h2>
          <p className="text-xs font-bold text-blue-700 uppercase tracking-wide">
            {slide.subtitle[lang] || slide.subtitle.en}
          </p>
          <p className="text-sm text-slate-600 leading-relaxed pt-1">
            {slide.description[lang] || slide.description.en}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5">
          {(slide.highlights[lang] || slide.highlights.en).map((point, idx) => (
            <div key={idx} className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{point}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Controls: Dots + Next/Start */}
      <div className="space-y-5 pb-2">
        <div className="flex items-center justify-center gap-2">
          {ONBOARDING_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === step ? 'w-8 bg-blue-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((prev) => Math.max(0, prev - 1))}
              className="min-h-[48px] px-4 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center hover:bg-slate-100 transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (isLast) {
                onComplete?.();
              } else {
                setStep((prev) => prev + 1);
              }
            }}
            className={`flex-1 min-h-[48px] rounded-2xl bg-gradient-to-r ${slide.accent} text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer`}
          >
            <span>
              {isLast
                ? lang === 'si'
                  ? 'ආරම්භ කරන්න'
                  : lang === 'ta'
                  ? 'தொடங்குங்கள்'
                  : 'Get Started'
                : lang === 'si'
                ? 'ඊළඟ'
                : lang === 'ta'
                ? 'அடுத்து'
                : 'Continue'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
