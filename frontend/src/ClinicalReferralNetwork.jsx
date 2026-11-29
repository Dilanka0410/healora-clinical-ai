import React from 'react';
import { Hospital, Stethoscope, Building2, MapPin } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    title: "Accredited Clinical Referral Network (Sri Lanka)",
    subtitle: "Recommended tertiary oncology centers and dermatology clinics for confirmatory dermoscopy and histopathological biopsy.",
    govTitle: "Government Referral Centers",
    privTitle: "Private Oncology Clinics",
    govBadge: "Free Public Care",
    privBadge: "Rapid Access"
  },
  si: {
    title: "අනුමත සායනික යොමු කිරීමේ ජාලය (ශ්‍රී ලංකාව)",
    subtitle: "තහවුරු කිරීමේ පරීක්ෂණ (Dermoscopy) සහ බයොප්සි (Biopsy) සඳහා නිර්දේශිත පිළිකා සහ චර්ම රෝග මධ්‍යස්ථාන.",
    govTitle: "රජයේ ප්‍රමුඛ පිළිකා සහ චර්ම රෝග සායන",
    privTitle: "පෞද්ගලික රෝහල් සහ විශේෂඥ මධ්‍යස්ථාන",
    govBadge: "නොමිලේ රාජ්‍ය සේවා",
    privBadge: "ඉක්මන් ප්‍රතිකාර සඳහා"
  },
  ta: {
    title: "அங்கீகரிக்கப்பட்ட மருத்துவ பரிந்துரை வலையமைப்பு (இலங்கை)",
    subtitle: "உறுதிப்படுத்தும் டெர்மோஸ்கோபி மற்றும் பயாப்ஸி பரிசோதனைகளுக்கு பரிந்துரைக்கப்படும் புற்றுநோய் மற்றும் தோல் மருத்துவ மையங்கள்.",
    govTitle: "அரசு பரிந்துரை புற்றுநோய் மையங்கள்",
    privTitle: "தனியார் மருத்துவமனைகள்",
    govBadge: "இலவச பொது சேவை",
    privBadge: "விரைவான அணுகல்"
  }
};

const HOSPITALS = {
  government: [
    {
      name: "Apeksha Hospital (National Cancer Institute Sri Lanka - NCISL), Maharagama",
      scope: "Comprehensive Surgical Oncology, Radiation Therapy & Dermato-Oncology MDT"
    },
    {
      name: "National Hospital of Sri Lanka (NHSL), Colombo",
      scope: "Department of Dermatology, Outpatient Lesion Screening & Biopsy Unit"
    },
    {
      name: "Colombo North Teaching Hospital (CNTH), Ragama",
      scope: "Dermatology & Plastic / Reconstructive Surgery Unit"
    },
    {
      name: "Teaching Hospital Karapitiya, Galle",
      scope: "Southern Province Regional Oncology & Dermatology Referral Center"
    },
    {
      name: "Teaching Hospital Kandy",
      scope: "Central Province Oncology & Specialized Dermatology Clinic"
    }
  ],
  private: [
    {
      name: "Asiri Surgical Hospital / Asiri Central Hospital, Colombo",
      scope: "Specialized Oncology Unit, Digital Dermoscopy & Day Surgery"
    },
    {
      name: "Lanka Hospitals, Colombo",
      scope: "Clinical Dermatology, Surgical Excision & Histopathology Lab"
    },
    {
      name: "Nawaloka Hospital, Colombo",
      scope: "Advanced Dermatology Clinic & Skin Care Center"
    },
    {
      name: "Hemas Hospitals (Wattala / Thalawathugoda)",
      scope: "Outpatient Dermatology & Specialist Biopsy Services"
    }
  ]
};

export default function ClinicalReferralNetwork({ lang = 'en' }) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  return (
    <div className="no-print bg-white border border-slate-200 rounded-3xl p-4 shadow-xs space-y-4">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
        <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl flex-shrink-0">
          <Stethoscope className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-black text-slate-900 tracking-tight">{t.title}</h3>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
            {t.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        
        {/* Government Network */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600" />
              {t.govTitle}
            </h4>
            <span className="text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-200 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
              {t.govBadge}
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {HOSPITALS.government.map((hospital, idx) => (
              <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl hover:shadow-sm transition-shadow">
                <h5 className="text-sm font-bold text-slate-800 flex items-start gap-2 leading-tight">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                  {hospital.name}
                </h5>
                <p className="text-[11px] text-slate-500 mt-1.5 ml-5.5 font-medium leading-relaxed">
                  {hospital.scope}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Private Network */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Hospital className="w-4 h-4 text-blue-600" />
              {t.privTitle}
            </h4>
            <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
              {t.privBadge}
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {HOSPITALS.private.map((hospital, idx) => (
              <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl hover:shadow-sm transition-shadow">
                <h5 className="text-sm font-bold text-slate-800 flex items-start gap-2 leading-tight">
                  <MapPin className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                  {hospital.name}
                </h5>
                <p className="text-[11px] text-slate-500 mt-1.5 ml-5.5 font-medium leading-relaxed">
                  {hospital.scope}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
