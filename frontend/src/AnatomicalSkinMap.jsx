import React, { useState, useEffect } from 'react';
import { ShieldAlert, Crosshair, Radar } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    mapTitle: "Interactive Anatomical Skin Map",
    vulnerability: "PHOTOBIOLOGICAL VULNERABILITY",
    selfExam: "SELF-EXAMINATION PROTOCOL",
    prevention: "CLINICAL PREVENTION DIRECTIVE",
    regions: {
      face: {
        name: "Craniofacial & Scalp Zone",
        risk: "HIGH CHRONIC UV",
        protocol: "Inspect nose bridge, ears, lips, and scalp parting lines using a mirror.",
        directive: "Apply Broad Spectrum SPF 50+ daily. Wear UV-protective sunglasses."
      },
      chest: {
        name: "Upper Torso / Chest",
        risk: "INTERMITTENT INTENSE UV",
        protocol: "Monitor for atypical nevi and irregular borders. Common site for melanoma in men.",
        directive: "Use UV-protective clothing and reapply sun defense during outdoor activities."
      },
      back: {
        name: "Posterior Trunk (High-Risk Hidden Zone)",
        risk: "INTERMITTENT INTENSE UV",
        protocol: "Self-inspection difficult. Use a dual-mirror setup or seek partner/clinician screening every 6 months.",
        directive: "Wear UPF 50+ rashguards during outdoor midday exposure."
      },
      arms: {
        name: "Upper Extremities (Arms & Hands)",
        risk: "CHRONIC OCCUPATIONAL UV",
        protocol: "Check forearms, dorsal hands, and examine nail beds for pigmented longitudinal streaks.",
        directive: "Keep hand barrier SPF creams available; use protective sleeves during driving."
      },
      legs: {
        name: "Lower Extremities (Legs)",
        risk: "INTERMITTENT UV",
        protocol: "Examine anterior and posterior calves and behind the knees. High incidence site in women.",
        directive: "Protect legs with long lightweight garments or SPF during prolonged sun exposure."
      }
    }
  },
  si: {
    mapTitle: "අන්තර්ක්‍රියාකාරී ශරීර චර්ම සිතියම",
    vulnerability: "පාරජම්බුල (UV) කිරණ අවදානම් මට්ටම",
    selfExam: "ස්වයං පරීක්ෂණ ක්‍රමවේදය",
    prevention: "සායනික වැළැක්වීමේ උපදෙස්",
    regions: {
      face: {
        name: "හිස, මුහුණ සහ බෙල්ල ආශ්‍රිත කලාපය",
        risk: "අධික අඛණ්ඩ UV අවදානම",
        protocol: "කණ්ණාඩියක් ආධාරයෙන් නාසය, කන් පෙති, තොල් සහ හිස්කබලේ හිසකෙස් බෙදෙන තැන් පරීක්ෂා කරන්න.",
        directive: "දිනපතා SPF 50+ හිරු ආවරණ ආලේපන භාවිත කරන්න. UV ආරක්ෂිත අව් කණ්ණාඩි පළඳින්න."
      },
      chest: {
        name: "ඉහළ පපුව සහ උරස් පෙදෙස",
        risk: "වරින් වර ඇතිවන දැඩි UV අවදානම",
        protocol: "අසාමාන්‍ය ලප සහ අසමමිතික දාර කෙරෙහි අවධානය යොමු කරන්න. පිරිමින් අතර මෙලනෝමා බහුල ප්‍රදේශයකි.",
        directive: "එළිමහන් ක්‍රියාකාරකම් වලදී UV ආරක්ෂිත ඇඳුම් අඳින්න; නිතර සන්ස්ක්‍රීන් ආලේප කරන්න."
      },
      back: {
        name: "පිටුපස කඳ පෙදෙස (අවධානය අඩු අධි-අවදානම් කලාපය)",
        risk: "වරින් වර ඇතිවන දැඩි UV අවදානම",
        protocol: "තනිව පරීක්ෂා කිරීම අපහසුය. දර්පණ යුගලයක් භාවිත කරන්න හෝ වෛද්‍ය පරීක්ෂාවක් කරගන්න.",
        directive: "දවල් කාලයේ එළිමහනේ සිටින විට UPF 50+ ආරක්ෂිත ඇඳුම් භාවිත කරන්න."
      },
      arms: {
        name: "අත් සහ බාහු පෙදෙස",
        risk: "දෛනික රැකියා ආශ්‍රිත UV අවදානම",
        protocol: "අත්ල පිටුපස, වැලමිට සහ නියපොතු යට අඳුරු ඉරි හෝ පැල්ලම් ඇත්දැයි නිරීක්ෂණය කරන්න.",
        directive: "වාහන පදවන විට හෝ ගමන් බිමන් වලදී UV ආවරණ අත් පළඳනා (UV sleeves) භාවිත කරන්න."
      },
      legs: {
        name: "පාද සහ කෙණ්ඩ පෙදෙස",
        risk: "වරින් වර ඇතිවන UV අවදානම",
        protocol: "දණහිස පිටුපස, වළලුකර සහ විලුඹ පරීක්ෂා කරන්න. කාන්තාවන් අතර මෙලනෝමා බහුලව වාර්තා වන ස්ථානයකි.",
        directive: "දැඩි හිරු එළියට නිරාවරණය වන විට දිගු සැහැල්ලු ඇඳුම් හෝ SPF ආලේපන භාවිත කරන්න."
      }
    }
  },
  ta: {
    mapTitle: "ஊடாடும் உடற்கூறியல் தோல் வரைபடம்",
    vulnerability: "புற ஊதாக் கதிர் (UV) பாதிப்பு நிலை",
    selfExam: "சுய பரிசோதனை நெறிமுறை",
    prevention: "மருத்துவ தடுப்பு வழிகாட்டுதல்",
    regions: {
      face: {
        name: "தலை, முகம் மற்றும் உச்சந்தலை பகுதி",
        risk: "அதிக தொடர்ச்சியான UV பாதிப்பு",
        protocol: "கண்ணாடி மூலம் மூக்கு, காதுகள், உதடுகள் மற்றும் உச்சந்தலை பகுதிகளை பரிசோதிக்கவும்.",
        directive: "தினசரி SPF 50+ சன்ஸ்கிரீன் பூசவும். UV பாதுகாப்பு கண்ணாடிகளை அணியவும்."
      },
      chest: {
        name: "மேல் மார்பு பகுதி",
        risk: "தீவிர மாறுபட்ட UV பாதிப்பு",
        protocol: "ஒழுங்கற்ற மச்சங்கள் உள்ளதா என கவனிக்கவும். ஆண்களுக்கு மெலனோமா அதிகம் ஏற்படும் இடம்.",
        directive: "வெளியில் செல்லும் போது UV பாதுகாப்பு ஆடைகளை அணியவும்."
      },
      back: {
        name: "முதுகுப் பகுதி (அதிக ஆபத்துள்ள மறைக்கப்பட்ட மண்டலம்)",
        risk: "தீவிர மாறுபட்ட UV பாதிப்பு",
        protocol: "சுயமாக பார்ப்பது கடினம். இரட்டைக் கண்ணாடியைப் பயன்படுத்தவும் அல்லது மருத்துவரை அணுகவும்.",
        directive: "நண்பகல் வெயிலில் UPF 50+ பாதுகாப்பு ஆடைகளை அணியவும்."
      },
      arms: {
        name: "கைகள் மற்றும் முழங்கைகள்",
        risk: "தொழில்சார் தொடர் UV பாதிப்பு",
        protocol: "முன்கைகள் மற்றும் நகங்களின் அடியில் நிறமிகள் உள்ளதா என பரிசோதிக்கவும்.",
        directive: "வாகனம் ஓட்டும்போது UV பாதுகாப்பு கை உறைகளைப் பயன்படுத்தவும்."
      },
      legs: {
        name: "கால்கள் மற்றும் கணுக்கால் பகுதி",
        risk: "மாறுபட்ட UV பாதிப்பு",
        protocol: "முழங்கால்களுக்குப் பின்புறம் பரிசோதிக்கவும். பெண்களிடையே மெலனோமா அதிகம் ஏற்படும் பகுதி.",
        directive: "நீண்ட நேரம் வெயிலில் இருக்கும் போது கால்களை பாதுகாக்கும் ஆடைகளை அணியவும்."
      }
    }
  }
};

const RISK_LEVELS = {
  face: 'high',
  chest: 'moderate',
  back: 'high',
  arms: 'moderate',
  legs: 'low'
};

export default function AnatomicalSkinMap({ activeSite, lang = 'en' }) {
  const [selectedZone, setSelectedZone] = useState('back');

  useEffect(() => {
    if (!activeSite) return;
    const siteMap = {
      'face': 'face',
      'ear': 'face',
      'neck': 'face',
      'scalp': 'face',
      'chest': 'chest',
      'abdomen': 'chest',
      'trunk': 'chest',
      'back': 'back',
      'hand': 'arms',
      'acral': 'arms',
      'upper extremity': 'arms',
      'foot': 'legs',
      'lower extremity': 'legs',
      'genital': 'legs'
    };
    const zone = siteMap[activeSite];
    if (zone && TRANSLATIONS.en.regions[zone]) {
      setSelectedZone(zone);
    }
  }, [activeSite]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const zoneData = t.regions[selectedZone];
  const riskLevel = RISK_LEVELS[selectedZone];

  const getRiskColor = (level) => {
    switch (level) {
      case 'high': return 'border-amber-500/50 bg-amber-500/10 text-amber-400';
      case 'moderate': return 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400';
      case 'low': return 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';
      default: return 'border-slate-500/50 bg-slate-500/10 text-slate-400';
    }
  };

  return (
    <div className="no-print w-full bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-5 md:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="flex items-center justify-between border-b border-slate-800 pb-3 md:pb-4 mb-5 md:mb-8 relative z-10">
        <h2 className="text-sm md:text-lg font-bold text-slate-100 flex items-center gap-2 tracking-tight">
          <Radar className="w-4 h-4 md:w-5 md:h-5 text-cyan-400" /> {t.mapTitle}
        </h2>
      </div>
      
      <div className="flex flex-col md:flex-row gap-5 md:gap-10 items-center md:items-stretch relative z-10">
        {/* Holographic Mannequin SVG */}
        <div className="relative w-48 h-72 md:w-64 md:h-96 flex-shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 100 200" className="w-full h-full drop-shadow-[0_0_15px_rgba(56,189,248,0.3)]">
            <defs>
              <linearGradient id="holoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Base Hologram Silhouette */}
            <path 
              d="M50 10 C45 10, 42 15, 42 20 C42 25, 45 28, 45 30 L45 35 C35 35, 25 40, 20 50 C15 60, 15 90, 18 100 C20 105, 25 105, 25 100 L28 65 L32 65 L32 100 C32 120, 35 140, 35 180 C35 190, 42 195, 45 195 L48 195 L48 110 L52 110 L52 195 L55 195 C58 195, 65 190, 65 180 C65 140, 68 120, 68 100 L68 65 L72 65 L75 100 C75 105, 80 105, 82 100 C85 90, 85 60, 80 50 C75 40, 65 35, 55 35 L55 30 C55 28, 58 25, 58 20 C58 15, 55 10, 50 10 Z"
              fill="url(#holoGradient)" 
              stroke="#38bdf8" 
              strokeWidth="0.75"
              strokeDasharray="2 1"
              opacity="0.8"
            />

            {/* Target Nodes Wrapper */}
            <g filter="url(#glow)">
              {/* Face */}
              <circle cx="50" cy="20" r="3.5" 
                className={`cursor-pointer transition-all duration-300 ${selectedZone === 'face' ? 'fill-cyan-400 stroke-cyan-300 stroke-1' : 'fill-slate-600 hover:fill-cyan-500 hover:stroke-cyan-400 hover:stroke-[0.5]'}`}
                onClick={() => setSelectedZone('face')}
              />
              {selectedZone === 'face' && <circle cx="50" cy="20" r="7" className="fill-none stroke-cyan-400 stroke-[0.5] animate-ping opacity-75 pointer-events-none" />}

              {/* Chest */}
              <circle cx="50" cy="45" r="3.5" 
                className={`cursor-pointer transition-all duration-300 ${selectedZone === 'chest' ? 'fill-cyan-400 stroke-cyan-300 stroke-1' : 'fill-slate-600 hover:fill-cyan-500 hover:stroke-cyan-400 hover:stroke-[0.5]'}`}
                onClick={() => setSelectedZone('chest')}
              />
              {selectedZone === 'chest' && <circle cx="50" cy="45" r="7" className="fill-none stroke-cyan-400 stroke-[0.5] animate-ping opacity-75 pointer-events-none" />}

              {/* Back */}
              <circle cx="50" cy="65" r="3.5" 
                className={`cursor-pointer transition-all duration-300 ${selectedZone === 'back' ? 'fill-cyan-400 stroke-cyan-300 stroke-1' : 'fill-slate-600 hover:fill-cyan-500 hover:stroke-cyan-400 hover:stroke-[0.5]'}`}
                onClick={() => setSelectedZone('back')}
              />
              {selectedZone === 'back' && <circle cx="50" cy="65" r="7" className="fill-none stroke-cyan-400 stroke-[0.5] animate-ping opacity-75 pointer-events-none" />}

              {/* Arms (Left & Right) */}
              <circle cx="22" cy="70" r="3.5" 
                className={`cursor-pointer transition-all duration-300 ${selectedZone === 'arms' ? 'fill-cyan-400 stroke-cyan-300 stroke-1' : 'fill-slate-600 hover:fill-cyan-500 hover:stroke-cyan-400 hover:stroke-[0.5]'}`}
                onClick={() => setSelectedZone('arms')}
              />
              <circle cx="78" cy="70" r="3.5" 
                className={`cursor-pointer transition-all duration-300 ${selectedZone === 'arms' ? 'fill-cyan-400 stroke-cyan-300 stroke-1' : 'fill-slate-600 hover:fill-cyan-500 hover:stroke-cyan-400 hover:stroke-[0.5]'}`}
                onClick={() => setSelectedZone('arms')}
              />
              {selectedZone === 'arms' && (
                <>
                  <circle cx="22" cy="70" r="7" className="fill-none stroke-cyan-400 stroke-[0.5] animate-ping opacity-75 pointer-events-none" />
                  <circle cx="78" cy="70" r="7" className="fill-none stroke-cyan-400 stroke-[0.5] animate-ping opacity-75 pointer-events-none" />
                </>
              )}

              {/* Legs (Left & Right) */}
              <circle cx="40" cy="140" r="3.5" 
                className={`cursor-pointer transition-all duration-300 ${selectedZone === 'legs' ? 'fill-cyan-400 stroke-cyan-300 stroke-1' : 'fill-slate-600 hover:fill-cyan-500 hover:stroke-cyan-400 hover:stroke-[0.5]'}`}
                onClick={() => setSelectedZone('legs')}
              />
              <circle cx="60" cy="140" r="3.5" 
                className={`cursor-pointer transition-all duration-300 ${selectedZone === 'legs' ? 'fill-cyan-400 stroke-cyan-300 stroke-1' : 'fill-slate-600 hover:fill-cyan-500 hover:stroke-cyan-400 hover:stroke-[0.5]'}`}
                onClick={() => setSelectedZone('legs')}
              />
              {selectedZone === 'legs' && (
                <>
                  <circle cx="40" cy="140" r="7" className="fill-none stroke-cyan-400 stroke-[0.5] animate-ping opacity-75 pointer-events-none" />
                  <circle cx="60" cy="140" r="7" className="fill-none stroke-cyan-400 stroke-[0.5] animate-ping opacity-75 pointer-events-none" />
                </>
              )}
            </g>
          </svg>
        </div>

        {/* Info Cards Panel */}
        <div className="w-full space-y-4 flex flex-col justify-center">
          
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white tracking-tight">
              {zoneData.name}
            </h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">{t.vulnerability}</span>
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getRiskColor(riskLevel)}`}>
                {zoneData.risk}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="p-5 bg-slate-800/60 border border-slate-700 rounded-2xl backdrop-blur-md shadow-inner transition hover:bg-slate-800">
              <p className="text-xs font-bold text-cyan-400 uppercase flex items-center gap-2 mb-2 tracking-wider">
                <Crosshair className="w-4 h-4" /> {t.selfExam}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed font-medium">
                {zoneData.protocol}
              </p>
            </div>
            <div className="p-5 bg-slate-800/60 border border-slate-700 rounded-2xl backdrop-blur-md shadow-inner transition hover:bg-slate-800">
              <p className="text-xs font-bold text-emerald-400 uppercase flex items-center gap-2 mb-2 tracking-wider">
                <ShieldAlert className="w-4 h-4" /> {t.prevention}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed font-medium">
                {zoneData.directive}
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
