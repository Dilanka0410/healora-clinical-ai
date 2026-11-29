import React, { useState, useEffect } from 'react';
import { ShieldAlert, Crosshair, Radar, MapPin } from 'lucide-react';

const SITE_TO_ZONE = {
  face: 'face',
  ear: 'face',
  neck: 'face',
  scalp: 'face',
  chest: 'chest',
  abdomen: 'chest',
  trunk: 'chest',
  back: 'back',
  hand: 'arms',
  acral: 'arms',
  'upper extremity': 'arms',
  foot: 'legs',
  'lower extremity': 'legs',
  genital: 'legs',
};

const ZONE_TO_SITE = {
  face: 'face',
  chest: 'chest',
  back: 'back',
  arms: 'upper extremity',
  legs: 'lower extremity',
};

const TRANSLATIONS = {
  en: {
    mapTitle: 'Interactive Body Map',
    tapHint: 'Tap region to select',
    vulnerability: 'UV Risk',
    selfExam: 'Self-Exam Tip',
    prevention: 'Prevention Tip',
    unknownTitle: 'Unspecified Body Region',
    unknownDesc: 'Tap any hotspot on the silhouette or choose a specific site from the dropdown below.',
    shortLabels: {
      face: 'Head',
      chest: 'Chest',
      back: 'Back',
      arms: 'Arms',
      legs: 'Legs',
    },
    regions: {
      face: {
        name: 'Head, Face & Neck Zone',
        risk: 'High Chronic UV',
        protocol: 'Inspect nose bridge, ears, lips, and scalp parting lines using a mirror.',
        directive: 'Apply Broad Spectrum SPF 50+ daily and wear UV-protective sunglasses.',
      },
      chest: {
        name: 'Anterior Trunk / Chest',
        risk: 'Intermittent Intense UV',
        protocol: 'Monitor for atypical nevi and irregular borders; common site for melanoma in men.',
        directive: 'Use UV-protective clothing and reapply sunscreen during outdoor activities.',
      },
      back: {
        name: 'Posterior Trunk / Back',
        risk: 'High Hidden UV Zone',
        protocol: 'Self-inspection is difficult. Use dual mirrors or schedule clinician screening every 6 months.',
        directive: 'Wear UPF 50+ sun-protective shirts during midday outdoor exposure.',
      },
      arms: {
        name: 'Upper Extremities (Arms & Hands)',
        risk: 'Chronic Daily UV',
        protocol: 'Check forearms, backs of hands, and nail beds for pigmented longitudinal streaks.',
        directive: 'Keep hand SPF barrier cream handy and use protective sleeves when driving.',
      },
      legs: {
        name: 'Lower Extremities (Legs & Feet)',
        risk: 'Intermittent UV',
        protocol: 'Examine shins, calves, behind the knees, and soles. Common site in women.',
        directive: 'Cover legs with lightweight garments or apply SPF 50+ during prolonged sun exposure.',
      },
    },
  },
  si: {
    mapTitle: 'අන්තර්ක්‍රියාකාරී ශරීර සිතියම',
    tapHint: 'ප්‍රදේශය තෝරන්න',
    vulnerability: 'UV අවදානම',
    selfExam: 'ස්වයං පරීක්ෂණ උපදෙස',
    prevention: 'වැළැක්වීමේ උපදෙස',
    unknownTitle: 'නොදන්නා ශරීර ප්‍රදේශයක්',
    unknownDesc: 'සිතියමේ ඇති ලක්ෂ්‍යයක් මත click කරන්න හෝ පහත ලැයිස්තුවෙන් ප්‍රදේශය තෝරන්න.',
    shortLabels: {
      face: 'හිස',
      chest: 'පපුව',
      back: 'පිටුපස',
      arms: 'අත්',
      legs: 'පාද',
    },
    regions: {
      face: {
        name: 'හිස, මුහුණ සහ බෙල්ල කලාපය',
        risk: 'අධික අඛණ්ඩ UV',
        protocol: 'කණ්ණාඩියක් ආධාරයෙන් නාසය, කන් පෙති, තොල් සහ හිස්කබල පරීක්ෂා කරන්න.',
        directive: 'දිනපතා SPF 50+ හිරු ආවරණ ආලේප කර UV අව් කණ්ණාඩි පළඳින්න.',
      },
      chest: {
        name: 'ඉදිරිපස කඳ / පපුව',
        risk: 'වරින් වර දැඩි UV',
        protocol: 'අසාමාන්‍ය ලප සහ අසමමිතික දාර පරීක්ෂා කරන්න. පිරිමින් අතර බහුල ප්‍රදේශයකි.',
        directive: 'එළිමහනේදී UV ආරක්ෂිත ඇඳුම් ඇඳ නිතර සන්ස්ක්‍රීන් ආලේප කරන්න.',
      },
      back: {
        name: 'පිටුපස කඳ / කොන්ද',
        risk: 'අධි-අවදානම් කලාපය',
        protocol: 'තනිව බැලීම අපහසුය. කණ්ණාඩි දෙකක් භාවිත කරන්න හෝ මාස 6කට වරක් වෛද්‍ය පරීක්ෂාවක් කරන්න.',
        directive: 'දවල් අව්වේදී UPF 50+ ආරක්ෂිත ඇඳුම් භාවිත කරන්න.',
      },
      arms: {
        name: 'අත් සහ බාහු පෙදෙස',
        risk: 'දෛනික UV අවදානම',
        protocol: 'අත්ල පිටුපස, වැලමිට සහ නියපොතු යට අඳුරු ඉරි ඇත්දැයි නිරීක්ෂණය කරන්න.',
        directive: 'වාහන පදවන විට UV ආවරණ අත් පළඳනා හෝ SPF ආලේපන භාවිත කරන්න.',
      },
      legs: {
        name: 'පාද සහ යටිපතුල්',
        risk: 'වරින් වර UV අවදානම',
        protocol: 'දණහිස පිටුපස, කෙණ්ඩ සහ යටිපතුල් පරීක්ෂා කරන්න. කාන්තාවන් අතර බහුල ස්ථානයකි.',
        directive: 'දැඩි හිරු එළියේදී දිගු සැහැල්ලු ඇඳුම් හෝ SPF 50+ ආලේප කරන්න.',
      },
    },
  },
  ta: {
    mapTitle: 'ஊடாடும் உடல் வரைபடம்',
    tapHint: 'பகுதியைத் தட்டவும்',
    vulnerability: 'UV அபாயம்',
    selfExam: 'சுய பரிசோதனை குறிப்பு',
    prevention: 'தடுப்பு வழிகாட்டுதல்',
    unknownTitle: 'குறிப்பிடப்படாத உடல் பகுதி',
    unknownDesc: 'உடல் வரைபடத்தில் உள்ள புள்ளியைத் தட்டவும் அல்லது கீழே உள்ள பட்டியலில் தேர்ந்தெடுக்கவும்.',
    shortLabels: {
      face: 'தலை',
      chest: 'மார்பு',
      back: 'முதுகு',
      arms: 'கைகள்',
      legs: 'கால்கள்',
    },
    regions: {
      face: {
        name: 'தலை, முகம் மற்றும் கழுத்து பகுதி',
        risk: 'அதிக தொடர் UV',
        protocol: 'கண்ணாடி மூலம் மூக்கு, காதுகள், உதடுகள் மற்றும் உச்சந்தலையை பரிசோதிக்கவும்.',
        directive: 'தினசரி SPF 50+ சன்ஸ்கிரீன் பூசி UV கண்ணாடிகளை அணியவும்.',
      },
      chest: {
        name: 'முன் உடல் / மார்பு பகுதி',
        risk: 'மாறுபடும் தீவிர UV',
        protocol: 'ஒழுங்கற்ற மச்சங்களை கவனிக்கவும். ஆண்களுக்கு மெலனோமா அதிகம் ஏற்படும் பகுதி.',
        directive: 'வெளியில் செல்லும்போது UV பாதுகாப்பு ஆடைகள் மற்றும் சன்ஸ்கிரீன் பயன்படுத்தவும்.',
      },
      back: {
        name: 'பின் உடல் / முதுகு பகுதி',
        risk: 'அதிக மறைமுக அபாயம்',
        protocol: 'சுயமாகப் பார்ப்பது கடினம். இரட்டைக் கண்ணாடி அல்லது 6 மாதத்திற்கு ஒருமுறை மருத்துவ பரிசோதனை செய்யவும்.',
        directive: 'நண்பகல் வெயிலில் UPF 50+ பாதுகாப்பு ஆடைகளை அணியவும்.',
      },
      arms: {
        name: 'கைகள் மற்றும் முன்கைகள்',
        risk: 'தினசரி UV பாதிப்பு',
        protocol: 'முன்கைகள், கைகளின் பின்புறம் மற்றும் நகங்களின் அடியில் நிறமிகளை பரிசோதிக்கவும்.',
        directive: 'வாகனம் ஓட்டும்போது UV கை உறைகள் அல்லது SPF கிரீம் பயன்படுத்தவும்.',
      },
      legs: {
        name: 'கால்கள் மற்றும் பாதங்கள்',
        risk: 'மாறுபடும் UV பாதிப்பு',
        protocol: 'முழங்காலுக்குப் பின்புறம், கால் மற்றும் பாதங்களை பரிசோதிக்கவும். பெண்களிடம் அதிகம் காணப்படும்.',
        directive: 'வெயிலில் நீண்ட நேரம் இருக்கும்போது கால்களை மூடும் ஆடைகள் அல்லது SPF 50+ பயன்படுத்தவும்.',
      },
    },
  },
};

const RISK_LEVELS = {
  face: 'high',
  chest: 'moderate',
  back: 'high',
  arms: 'moderate',
  legs: 'low',
};

const HOTSPOTS = [
  { id: 'face', zone: 'face', left: '50%', top: '10%' },
  { id: 'chest', zone: 'chest', left: '50%', top: '23%' },
  { id: 'back', zone: 'back', left: '50%', top: '34%' },
  { id: 'arm-left', zone: 'arms', left: '21%', top: '35%' },
  { id: 'arm-right', zone: 'arms', left: '79%', top: '35%' },
  { id: 'leg-left', zone: 'legs', left: '41%', top: '71%' },
  { id: 'leg-right', zone: 'legs', left: '59%', top: '71%' },
];

const ZONE_KEYS = ['face', 'chest', 'back', 'arms', 'legs'];

export default function AnatomicalSkinMap({ activeSite, onSelectSite, lang = 'en' }) {
  const normalizedSite = String(activeSite || '').trim().toLowerCase();
  const mappedZone = SITE_TO_ZONE[normalizedSite] ?? null;

  const [selectedZone, setSelectedZone] = useState(() =>
    normalizedSite === 'unknown' ? null : mappedZone || 'back'
  );

  useEffect(() => {
    if (normalizedSite === 'unknown') {
      setSelectedZone(null);
    } else if (mappedZone) {
      setSelectedZone(mappedZone);
    }
  }, [normalizedSite, mappedZone]);

  const handleSelectZone = (zoneId) => {
    setSelectedZone(zoneId);
    if (typeof onSelectSite === 'function') {
      const targetSite = ZONE_TO_SITE[zoneId];
      if (targetSite && SITE_TO_ZONE[normalizedSite] !== zoneId) {
        onSelectSite(targetSite);
      }
    }
  };

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const zoneData = selectedZone ? t.regions[selectedZone] : null;
  const riskLevel = selectedZone ? RISK_LEVELS[selectedZone] : null;

  const getRiskBadgeClass = (level) => {
    switch (level) {
      case 'high':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'moderate':
        return 'bg-sky-50 border-sky-200 text-sky-800';
      case 'low':
        return 'bg-emerald-50 border-emerald-200 text-emerald-800';
      default:
        return 'bg-slate-100 border-slate-200 text-slate-600';
    }
  };

  return (
    <div className="no-print w-full bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
        <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
          <Radar className="w-4 h-4 text-blue-600 flex-shrink-0" />
          {t.mapTitle}
        </span>
        <span className="text-[10px] font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
          {t.tapHint}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3.5 items-center sm:items-stretch">
        {/* Soft Clinical Silhouette + Interactive Hotspots */}
        <div className="w-full sm:w-36 flex-shrink-0 bg-white border border-slate-200/80 rounded-xl p-2.5 flex flex-col items-center justify-center gap-2">
          <div className="relative w-[100px] h-[200px] select-none">
            <svg viewBox="0 0 100 200" className="w-full h-full">
              <path
                d="M50 10 C45 10, 42 15, 42 20 C42 25, 45 28, 45 30 L45 35 C35 35, 25 40, 20 50 C15 60, 15 90, 18 100 C20 105, 25 105, 25 100 L28 65 L32 65 L32 100 C32 120, 35 140, 35 180 C35 190, 42 195, 45 195 L48 195 L48 110 L52 110 L52 195 L55 195 C58 195, 65 190, 65 180 C65 140, 68 120, 68 100 L68 65 L72 65 L75 100 C75 105, 80 105, 82 100 C85 90, 85 60, 80 50 C75 40, 65 35, 55 35 L55 30 C55 28, 58 25, 58 20 C58 15, 55 10, 50 10 Z"
                className="fill-blue-50/60 stroke-blue-300"
                strokeWidth="1.25"
              />
              {/* Subtle clinical reference midline */}
              <line
                x1="50"
                y1="34"
                x2="50"
                y2="98"
                className="stroke-blue-200/80"
                strokeWidth="0.75"
                strokeDasharray="2 2"
              />
            </svg>

            {HOTSPOTS.map((spot) => {
              const isActive = selectedZone === spot.zone;
              const label = t.regions[spot.zone]?.name || spot.zone;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleSelectZone(spot.zone)}
                  title={label}
                  aria-label={label}
                  aria-pressed={isActive}
                  style={{ left: spot.left, top: spot.top }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center cursor-pointer group focus:outline-none"
                >
                  {isActive && (
                    <span className="absolute w-5 h-5 rounded-full bg-blue-400/35 animate-ping pointer-events-none" />
                  )}
                  <span
                    className={`relative rounded-full transition-all duration-200 ${
                      isActive
                        ? 'w-3.5 h-3.5 bg-blue-600 ring-4 ring-blue-100 border-2 border-white shadow-sm'
                        : 'w-2.5 h-2.5 bg-white border-2 border-blue-400 group-hover:bg-blue-500 group-hover:border-blue-600 group-hover:scale-125 shadow-xs'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Compact Zone Selector Pills for Quick Disambiguation (e.g. Chest vs Back) */}
          <div className="flex flex-wrap items-center justify-center gap-1 w-full">
            {ZONE_KEYS.map((zoneKey) => {
              const active = selectedZone === zoneKey;
              return (
                <button
                  key={zoneKey}
                  type="button"
                  onClick={() => handleSelectZone(zoneKey)}
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700'
                  }`}
                >
                  {t.shortLabels[zoneKey]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Clinical Guidance Panel */}
        <div className="flex-1 min-w-0 w-full flex flex-col justify-center gap-2">
          {zoneData ? (
            <>
              <div className="space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                  {zoneData.name}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {t.vulnerability}:
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRiskBadgeClass(
                      riskLevel
                    )}`}
                  >
                    {zoneData.risk}
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-white border border-slate-200/80 rounded-xl space-y-0.5">
                <p className="text-[10px] font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                  {t.selfExam}
                </p>
                <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                  {zoneData.protocol}
                </p>
              </div>

              <div className="p-2.5 bg-white border border-slate-200/80 rounded-xl space-y-0.5">
                <p className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  {t.prevention}
                </p>
                <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                  {zoneData.directive}
                </p>
              </div>
            </>
          ) : (
            <div className="p-3 bg-white border border-dashed border-slate-300 rounded-xl text-center space-y-1">
              <MapPin className="w-4 h-4 text-blue-500 mx-auto" />
              <p className="text-xs font-bold text-slate-800">{t.unknownTitle}</p>
              <p className="text-[11px] text-slate-500 leading-relaxed">{t.unknownDesc}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
