import React, { useState } from 'react';
import { Building2, MapPin, ExternalLink, Stethoscope, AlertTriangle, Info, Navigation } from 'lucide-react';

const CLINIC_UI = {
  en: {
    title: 'Sri Lanka Government Dermatology Clinic Finder',
    subtitle: 'Locate free public Dermatology Units by district for specialist dermoscopy and biopsy referral.',
    urgentBadge: 'Priority Referral Recommended',
    urgentNote: 'Based on your current scan triage tier, visiting your nearest government Dermatology Clinic promptly is advised.',
    selectDistrict: 'Select Your District',
    departmentLabel: 'Clinic Unit / Department',
    referralLabel: 'Outpatient Referral Pathway (OPD → Dermatology Clinic)',
    mapsBtn: 'Open in Google Maps',
    freeCareBadge: 'Free Public Healthcare'
  },
  si: {
    title: 'ශ්‍රී ලංකා රජයේ චර්ම රෝග සායන සෙවුම',
    subtitle: 'විශේෂඥ Dermoscopy සහ Biopsy පරීක්ෂණ සඳහා ඔබේ දිස්ත්‍රික්කයේ නොමිලේ රජයේ චර්ම රෝග සායනය සොයාගන්න.',
    urgentBadge: 'කඩිනම් යොමුකිරීම නිර්දේශිතයි',
    urgentNote: 'ඔබගේ ස්කෑන් ප්‍රතිඵල මට්ටම අනුව, කඩිනමින් ළඟම ඇති රජයේ චර්ම රෝග සායනය වෙත යොමුවීම නිර්දේශ කෙරේ.',
    selectDistrict: 'ඔබේ දිස්ත්‍රික්කය තෝරන්න',
    departmentLabel: 'සායන අංශය',
    referralLabel: 'බාහිර රෝගී යොමු කිරීමේ ක්‍රියාවලිය (OPD → චර්ම රෝග සායනය)',
    mapsBtn: 'Google Maps හි බලන්න',
    freeCareBadge: 'නොමිලේ රාජ්‍ය සේවාව'
  },
  ta: {
    title: 'இலங்கை அரசு தோல் மருத்துவமனை தேடல்',
    subtitle: 'நிபுணர் டெர்மோஸ்கோபி மற்றும் பயாப்ஸி பரிசோதனைக்கு உங்கள் மாவட்டத்தில் உள்ள இலவச அரசு தோல் மருத்துவப் பிரிவைக் கண்டறியவும்.',
    urgentBadge: 'முன்னுரிமை பரிந்துரை',
    urgentNote: 'உங்கள் தற்போதைய பரிசோதனை அபாய நிலையின் அடிப்படையில், அருகிலுள்ள அரசு தோல் மருத்துவப் பிரிவை விரைவில் அணுகுமாறு பரிந்துரைக்கப்படுகிறது.',
    selectDistrict: 'உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்',
    departmentLabel: 'மருத்துவப் பிரிவு',
    referralLabel: 'வெளிநோயாளர் பரிந்துரை வழிமுறை (OPD → தோல் மருத்துவப் பிரிவு)',
    mapsBtn: 'Google Maps-இல் திறக்கவும்',
    freeCareBadge: 'இலவச பொது சுகாதார சேவை'
  }
};

const SRI_LANKA_DERM_CLINICS = [
  {
    id: 'colombo',
    district: { en: 'Colombo', si: 'කොළඹ (Colombo)', ta: 'கொழும்பு (Colombo)' },
    hospitals: [
      {
        name: 'National Hospital of Sri Lanka (NHSL) - Colombo',
        department: {
          en: 'Department of Dermatology (Room 29 / Outpatient Skin Clinic)',
          si: 'චර්ම රෝග අංශය (බාහිර රෝගී සමේ සායනය)',
          ta: 'தோல் மருத்துவப் பிரிவு (வெளிநோயாளர் தோல் கிளினிக்)'
        },
        guidance: {
          en: 'Register at the NHSL OPD (morning session from 7:30 AM) with your NIC and Healora AI Dossier to obtain an OPD referral slip to the Dermatology Clinic.',
          si: 'උදෑසන 7:30 සිට NHSL බාහිර රෝගී අංශයේ (OPD) ලියාපදිංචි වී, ජාතික හැඳුනුම්පත සහ Healora වාර්තාව ඉදිරිපත් කර චර්ම රෝග සායනය වෙත යොමු පත්‍රයක් ලබාගන්න.',
          ta: 'காலை 7:30 முதல் NHSL வெளிநோயாளர் பிரிவில் (OPD) பதிவு செய்து, தேசிய அடையாள அட்டை மற்றும் Healora அறிக்கையுடன் தோல் மருத்துவப் பிரிவு பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'National Hospital of Sri Lanka Dermatology Colombo'
      },
      {
        name: 'Apeksha Hospital (NCISL) - Maharagama',
        department: {
          en: 'Dermato-Oncology & Surgical Oncology Referral Unit',
          si: 'චර්ම පිළිකා සහ ශල්‍ය පිළිකා විශේෂඥ ඒකකය',
          ta: 'தோல் புற்றுநோய் மற்றும் அறுவை சிகிச்சை பிரிவு'
        },
        guidance: {
          en: 'Tertiary oncology referral center for biopsy-confirmed or high-suspicion melanoma/BCC cases referred via OPD or regional dermatologists.',
          si: 'ඉහළ අවදානම් හෝ Biopsy තහවුරු කළ රෝගීන් සඳහා විශේෂඥ යොමු කිරීමේ ප්‍රධාන මධ්‍යස්ථානයයි.',
          ta: 'உயர் அபாய அல்லது பயாப்ஸி உறுதி செய்யப்பட்ட நோயாளிகளுக்கான முதன்மை புற்றுநோய் பரிந்துரை மையம்.'
        },
        mapsQuery: 'Apeksha Hospital Maharagama Sri Lanka'
      }
    ]
  },
  {
    id: 'kandy',
    district: { en: 'Kandy', si: 'මහනුවර (Kandy)', ta: 'கண்டி (Kandy)' },
    hospitals: [
      {
        name: 'National Hospital Kandy',
        department: {
          en: 'Dermatology & Skin Clinic Unit',
          si: 'චර්ම රෝග සහ සමේ සායන ඒකකය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Visit the Main OPD with your NIC and printed Healora report to request an OPD → Dermatology Clinic referral.',
          si: 'ප්‍රධාන OPD අංශය වෙත ජාතික හැඳුනුම්පත සහ Healora වාර්තාව සමඟ පැමිණ චර්ම රෝග සායනයට යොමු කිරීමක් ලබාගන්න.',
          ta: 'பிரதான OPD பிரிவிற்கு அடையாள அட்டை மற்றும் Healora அறிக்கையுடன் சென்று தோல் மருத்துவப் பிரிவு பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'National Hospital Kandy Sri Lanka'
      }
    ]
  },
  {
    id: 'galle',
    district: { en: 'Galle', si: 'ගාල්ල (Galle)', ta: 'காலி (Galle)' },
    hospitals: [
      {
        name: 'Teaching Hospital Karapitiya, Galle',
        department: {
          en: 'Department of Dermatology & Histopathology Unit',
          si: 'චර්ම රෝග සහ පටක පරීක්ෂණ (Biopsy) ඒකකය',
          ta: 'தோல் மருத்துவம் மற்றும் திசு பரிசோதனைப் பிரிவு'
        },
        guidance: {
          en: 'Present at Karapitiya Hospital OPD in the morning to receive a referral ticket for the Specialist Dermatology Clinic.',
          si: 'උදෑසන කාලයේ කරාපිටිය රෝහලේ OPD අංශය හරහා විශේෂඥ චර්ම රෝග සායනය වෙත යොමු වන්න.',
          ta: 'காலை வேளையில் கராப்பிட்டிய மருத்துவமனை OPD மூலம் சிறப்பு தோல் மருத்துவப் பிரிவிற்குப் பரிந்துரை சீட்டு பெறவும்.'
        },
        mapsQuery: 'Teaching Hospital Karapitiya Galle Sri Lanka'
      }
    ]
  },
  {
    id: 'jaffna',
    district: { en: 'Jaffna', si: 'යාපනය (Jaffna)', ta: 'யாழ்ப்பாணம் (Jaffna)' },
    hospitals: [
      {
        name: 'Teaching Hospital Jaffna',
        department: {
          en: 'Dermatology Outpatient Clinic',
          si: 'බාහිර රෝගී චර්ම රෝග සායනය',
          ta: 'வெளிநோயாளர் தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Register at Teaching Hospital Jaffna OPD with your ID and report for same-day triage or scheduled Dermatology Clinic referral.',
          si: 'යාපනය ශික්ෂණ රෝහලේ OPD අංශයේ ලියාපදිංචි වී චර්ම රෝග සායනයට යොමු වන්න.',
          ta: 'யாழ்ப்பாணம் போதனா வைத்தியசாலையின் OPD பிரிவில் பதிவு செய்து தோல் மருத்துவப் பிரிவிற்குப் பரிந்துரை பெறவும்.'
        },
        mapsQuery: 'Teaching Hospital Jaffna Sri Lanka'
      }
    ]
  },
  {
    id: 'kurunegala',
    district: { en: 'Kurunegala', si: 'කුරුණෑගල (Kurunegala)', ta: 'குருநாகல் (Kurunegala)' },
    hospitals: [
      {
        name: 'Teaching Hospital Kurunegala',
        department: {
          en: 'Dermatology Unit & Minor Surgical Excision Clinic',
          si: 'චර්ම රෝග ඒකකය සහ කුඩා ශල්‍ය සායනය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Obtain an OPD referral slip at Kurunegala Teaching Hospital to see the Consultant Dermatologist.',
          si: 'කුරුණෑගල ශික්ෂණ රෝහලේ OPD අංශයෙන් විශේෂඥ චර්ම රෝග වෛද්‍යවරයා හමුවීම සඳහා යොමු පත්‍රයක් ලබාගන්න.',
          ta: 'குருநாகல் போதனா வைத்தியசாலையின் OPD பிரிவில் தோல் மருத்துவ நிபுணருக்கான பரிந்துரை சீட்டைப் பெறவும்.'
        },
        mapsQuery: 'Teaching Hospital Kurunegala Sri Lanka'
      }
    ]
  },
  {
    id: 'anuradhapura',
    district: { en: 'Anuradhapura', si: 'අනුරාධපුර (Anuradhapura)', ta: 'அனுராதபுரம் (Anuradhapura)' },
    hospitals: [
      {
        name: 'Teaching Hospital Anuradhapura',
        department: {
          en: 'Dermatology Clinic (North Central Referral Unit)',
          si: 'චර්ම රෝග සායනය (උතුරු මැද පළාත් යොමු ඒකකය)',
          ta: 'தோல் மருத்துவப் பிரிவு (வடமத்திய மாகாண மையம்)'
        },
        guidance: {
          en: 'Visit OPD Reception (7:30 AM – 12:00 PM) for referral from General OPD to the Dermatology Clinic.',
          si: 'උදෑසන 7:30 – 12:00 අතර OPD අංශයට පැමිණ චර්ම රෝග සායනයට යොමු කිරීම ලබාගන්න.',
          ta: 'காலை 7:30 – 12:00 மணிக்குள் OPD பிரிவிற்குச் சென்று தோல் மருத்துவப் பிரிவு பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'Teaching Hospital Anuradhapura Sri Lanka'
      }
    ]
  },
  {
    id: 'badulla',
    district: { en: 'Badulla', si: 'බදුල්ල (Badulla)', ta: 'பதுளை (Badulla)' },
    hospitals: [
      {
        name: 'Provincial General Hospital Badulla',
        department: {
          en: 'Dermatology & Skin Care Clinic',
          si: 'චර්ම රෝග සායන අංශය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Request an OPD → Dermatology Clinic referral at the outpatient counter with your clinical dossier.',
          si: 'ඔබේ සායනික වාර්තාව සමඟ OPD කවුළුවෙන් චර්ම රෝග සායනයට යොමු කිරීමක් ඉල්ලා සිටින්න.',
          ta: 'உங்கள் மருத்துவ அறிக்கையுடன் OPD பிரிவில் தோல் மருத்துவப் பிரிவு பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'Provincial General Hospital Badulla Sri Lanka'
      }
    ]
  },
  {
    id: 'batticaloa',
    district: { en: 'Batticaloa', si: 'මඩකලපුව (Batticaloa)', ta: 'மட்டக்களப்பு (Batticaloa)' },
    hospitals: [
      {
        name: 'Teaching Hospital Batticaloa',
        department: {
          en: 'Department of Dermatology',
          si: 'චර්ම රෝග අංශය',
          ta: 'தோல் மருத்துவத் துறை'
        },
        guidance: {
          en: 'Register at the Teaching Hospital Batticaloa OPD for referral to the specialist Dermatology Unit.',
          si: 'මඩකලපුව ශික්ෂණ රෝහලේ OPD හි ලියාපදිංචි වී විශේෂඥ චර්ම රෝග ඒකකයට යොමු වන්න.',
          ta: 'மட்டக்களப்பு போதனா வைத்தியசாலையின் OPD பிரிவில் பதிவு செய்து தோல் மருத்துவப் பிரிவிற்குச் செல்லவும்.'
        },
        mapsQuery: 'Teaching Hospital Batticaloa Sri Lanka'
      }
    ]
  },
  {
    id: 'ratnapura',
    district: { en: 'Ratnapura', si: 'රත්නපුර (Ratnapura)', ta: 'இரத்தினபுரி (Ratnapura)' },
    hospitals: [
      {
        name: 'Teaching Hospital Ratnapura',
        department: {
          en: 'Dermatology & Outpatient Skin Clinic',
          si: 'චර්ම රෝග සහ බාහිර සමේ සායනය',
          ta: 'தோல் மருத்துவம் மற்றும் வெளிநோயாளர் பிரிவு'
        },
        guidance: {
          en: 'Attend the morning OPD clinic to receive a referral note to the Dermatology Clinic with your Healora report.',
          si: 'Healora වාර්තාව සමඟ උදෑසන OPD සායනයට පැමිණ චර්ම රෝග සායනය වෙත යොමු පත්‍රයක් ලබාගන්න.',
          ta: 'Healora அறிக்கையுடன் காலை OPD பிரிவிற்குச் சென்று தோல் மருத்துவப் பிரிவுக்கான பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'Teaching Hospital Ratnapura Sri Lanka'
      }
    ]
  },
  {
    id: 'trincomalee',
    district: { en: 'Trincomalee', si: 'ත්‍රිකුණාමලය (Trincomalee)', ta: 'திருகோணமலை (Trincomalee)' },
    hospitals: [
      {
        name: 'District General Hospital Trincomalee',
        department: {
          en: 'Dermatology Unit (Outpatient Clinic)',
          si: 'චර්ම රෝග ඒකකය (බාහිර සායනය)',
          ta: 'தோல் மருத்துவப் பிரிவு (வெளிநோயாளர் கிளினிக்)'
        },
        guidance: {
          en: 'Check in at the DGH Trincomalee OPD desk for evaluation and referral to the visiting/resident Dermatology Clinic.',
          si: 'ත්‍රිකුණාමලය මහ රෝහලේ OPD අංශය හරහා චර්ම රෝග සායනයට යොමු වන්න.',
          ta: 'திருகோணமலை மாவட்ட பொது வைத்தியசாலையின் OPD பிரிவில் தோல் மருத்துவப் பிரிவு பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'District General Hospital Trincomalee Sri Lanka'
      }
    ]
  },
  {
    id: 'matara',
    district: { en: 'Matara', si: 'මාතර (Matara)', ta: 'மாத்தறை (Matara)' },
    hospitals: [
      {
        name: 'District General Hospital Matara',
        department: {
          en: 'Dermatology Clinic Unit',
          si: 'චර්ම රෝග සායන ඒකකය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Visit DGH Matara OPD with your NIC to obtain a clinic referral to the Dermatology Unit.',
          si: 'මාතර මහ රෝහලේ OPD අංශයට පැමිණ චර්ම රෝග ඒකකය සඳහා සායන යොමු කිරීම ලබාගන්න.',
          ta: 'மாத்தறை மாவட்ட பொது வைத்தியசாலையின் OPD பிரிவிற்குச் சென்று தோல் மருத்துவப் பிரிவு பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'District General Hospital Matara Sri Lanka'
      }
    ]
  },
  {
    id: 'kalutara',
    district: { en: 'Kalutara', si: 'කළුතර (Kalutara)', ta: 'களுத்துறை (Kalutara)' },
    hospitals: [
      {
        name: 'Teaching Hospital Kalutara (Nagoda)',
        department: {
          en: 'Dermatology & Skin Clinic Unit',
          si: 'චර්ම රෝග සායන ඒකකය (නාගොඩ)',
          ta: 'தோல் மருத்துவப் பிரிவு (நாகொடை)'
        },
        guidance: {
          en: 'Register at Nagoda Hospital OPD in the morning for referral to the Dermatology Clinic.',
          si: 'උදෑසන නාගොඩ රෝහලේ OPD අංශයේ ලියාපදිංචි වී චර්ම රෝග සායනයට යොමු වන්න.',
          ta: 'காலை வேளையில் நாகொடை வைத்தியசாலையின் OPD பிரிவில் பதிவு செய்து தோல் மருத்துவப் பிரிவிற்குப் பரிந்துரை பெறவும்.'
        },
        mapsQuery: 'Teaching Hospital Kalutara Nagoda Sri Lanka'
      }
    ]
  },
  {
    id: 'gampaha',
    district: { en: 'Gampaha', si: 'ගම්පහ (Gampaha)', ta: 'கம்பஹா (Gampaha)' },
    hospitals: [
      {
        name: 'Colombo North Teaching Hospital (CNTH), Ragama',
        department: {
          en: 'Department of Dermatology & Plastic Surgery Unit',
          si: 'චර්ම රෝග සහ ප්ලාස්ටික් ශල්‍ය ඒකකය (රාගම)',
          ta: 'தோல் மருத்துவம் மற்றும் பிளாஸ்டிக் அறுவை சிகிச்சை பிரிவு (ராகம)'
        },
        guidance: {
          en: 'Register at Ragama Teaching Hospital OPD with your NIC and Healora Dossier for Dermatology Clinic referral.',
          si: 'රාගම ශික්ෂණ රෝහලේ OPD හි ලියාපදිංචි වී චර්ම රෝග සායනය වෙත යොමු පත්‍රයක් ලබාගන්න.',
          ta: 'ராகம போதனா வைத்தியசாலையின் OPD பிரிவில் பதிவு செய்து தோல் மருத்துவப் பிரிவு பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'Colombo North Teaching Hospital Ragama Sri Lanka'
      },
      {
        name: 'District General Hospital Gampaha',
        department: {
          en: 'Outpatient Dermatology Clinic',
          si: 'බාහිර රෝගී චර්ම රෝග සායනය',
          ta: 'வெளிநோயாளர் தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Obtain a morning OPD referral ticket at Gampaha Hospital to attend the Dermatology Clinic.',
          si: 'ගම්පහ රෝහලේ උදෑසන OPD අංශයෙන් චර්ම රෝග සායනය සඳහා යොමු ටිකට්පතක් ලබාගන්න.',
          ta: 'கம்பஹா வைத்தியசாலையின் காலை OPD பிரிவில் தோல் மருத்துவப் பிரிவுக்கான பரிந்துரை சீட்டைப் பெறவும்.'
        },
        mapsQuery: 'District General Hospital Gampaha Sri Lanka'
      }
    ]
  },
  {
    id: 'matale',
    district: { en: 'Matale', si: 'මාතලේ (Matale)', ta: 'மாத்தளை (Matale)' },
    hospitals: [
      {
        name: 'District General Hospital Matale',
        department: {
          en: 'Dermatology Clinic Unit (Outpatient)',
          si: 'චර්ම රෝග සායන ඒකකය (බාහිර රෝගී)',
          ta: 'தோல் மருத்துவப் பிரிவு (வெளிநோயாளர்)'
        },
        guidance: {
          en: 'Visit DGH Matale morning OPD for specialist Dermatology Clinic referral or National Hospital Kandy tertiary transfer.',
          si: 'මාතලේ මහ රෝහලේ උදෑසන OPD හරහා චර්ම රෝග සායනයට යොමු වන්න.',
          ta: 'மாத்தளை மாவட்ட பொது வைத்தியசாலையின் காலை OPD மூலம் தோல் மருத்துவப் பிரிவு பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'District General Hospital Matale Sri Lanka'
      }
    ]
  },
  {
    id: 'nuwara_eliya',
    district: { en: 'Nuwara Eliya', si: 'නුවරඑළිය (Nuwara Eliya)', ta: 'நுவரெலியா (Nuwara Eliya)' },
    hospitals: [
      {
        name: 'District General Hospital Nuwara Eliya',
        department: {
          en: 'Dermatology Outpatient Clinic',
          si: 'බාහිර රෝගී චර්ම රෝග සායනය',
          ta: 'வெளிநோயாளர் தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Present at DGH Nuwara Eliya OPD with your NIC and Healora Dossier for Dermatology Clinic scheduling.',
          si: 'නුවරඑළිය මහ රෝහලේ OPD අංශයට පැමිණ චර්ම රෝග සායනයට යොමු වන්න.',
          ta: 'நுவரெலியா மாவட்ட பொது வைத்தியசாலையின் OPD பிரிவில் பதிவு செய்து தோல் மருத்துவப் பிரிவுக்குச் செல்லவும்.'
        },
        mapsQuery: 'District General Hospital Nuwara Eliya Sri Lanka'
      }
    ]
  },
  {
    id: 'hambantota',
    district: { en: 'Hambantota', si: 'හම්බන්තොට (Hambantota)', ta: 'அம்பாந்தோட்டை (Hambantota)' },
    hospitals: [
      {
        name: 'District General Hospital Hambantota',
        department: {
          en: 'Dermatology Clinic Unit',
          si: 'චර්ම රෝග සායන ඒකකය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Register at DGH Hambantota morning OPD for consultant dermatology evaluation or Karapitiya Teaching Hospital referral.',
          si: 'හම්බන්තොට මහ රෝහලේ OPD හරහා චර්ම රෝග සායනයට යොමු වන්න.',
          ta: 'அம்பாந்தோட்டை மாவட்ட பொது வைத்தியசாலையின் OPD பிரிவில் தோல் மருத்துவப் பிரிவு பரிந்துரையைப் பெறவும்.'
        },
        mapsQuery: 'District General Hospital Hambantota Sri Lanka'
      }
    ]
  },
  {
    id: 'kilinochchi',
    district: { en: 'Kilinochchi', si: 'කිලිනොච්චි (Kilinochchi)', ta: 'கிளிநொச்சி (Kilinochchi)' },
    hospitals: [
      {
        name: 'District General Hospital Kilinochchi',
        department: {
          en: 'Outpatient Dermatology Unit',
          si: 'බාහිර රෝගී චර්ම රෝග ඒකකය',
          ta: 'வெளிநோயாளர் தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Attend DGH Kilinochchi OPD for initial dermatology screening and Teaching Hospital Jaffna specialist referral if needed.',
          si: 'කිලිනොච්චි මහ රෝහලේ OPD අංශය හරහා යොමු වන්න.',
          ta: 'கிளிநொச்சி மாவட்ட பொது வைத்தியசாலையின் OPD பிரிவு மூலம் தோல் மருத்துவப் பிரிவிற்குச் செல்லவும்.'
        },
        mapsQuery: 'District General Hospital Kilinochchi Sri Lanka'
      }
    ]
  },
  {
    id: 'mannar',
    district: { en: 'Mannar', si: 'මන්නාරම (Mannar)', ta: 'மன்னார் (Mannar)' },
    hospitals: [
      {
        name: 'District General Hospital Mannar',
        department: {
          en: 'Dermatology Clinic Unit',
          si: 'චර්ම රෝග සායන ඒකකය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Check in at DGH Mannar OPD desk for visiting Consultant Dermatologist clinic dates.',
          si: 'මන්නාරම මහ රෝහලේ OPD අංශයෙන් සායන දිනයන් ලබාගන්න.',
          ta: 'மன்னார் மாவட்ட பொது வைத்தியசாலையின் OPD பிரிவில் தோல் மருத்துவப் பிரிவு பரிந்துரை பெறவும்.'
        },
        mapsQuery: 'District General Hospital Mannar Sri Lanka'
      }
    ]
  },
  {
    id: 'vavuniya',
    district: { en: 'Vavuniya', si: 'වවුනියාව (Vavuniya)', ta: 'வவுனியா (Vavuniya)' },
    hospitals: [
      {
        name: 'District General Hospital Vavuniya',
        department: {
          en: 'Dermatology Clinic Unit',
          si: 'චර්ම රෝග සායන ඒකකය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Register at DGH Vavuniya morning OPD with your Healora report for Dermatology Clinic triage.',
          si: 'වවුනියාව මහ රෝහලේ OPD අංශය හරහා චර්ම රෝග සායනයට යොමු වන්න.',
          ta: 'வவுனியா மாவட்ட பொது வைத்தியசாலையின் OPD பிரிவில் பதிவு செய்யவும்.'
        },
        mapsQuery: 'District General Hospital Vavuniya Sri Lanka'
      }
    ]
  },
  {
    id: 'mullaitivu',
    district: { en: 'Mullaitivu', si: 'මුලතිව් (Mullaitivu)', ta: 'முல்லைத்தீவு (Mullaitivu)' },
    hospitals: [
      {
        name: 'District General Hospital Mullaitivu',
        department: {
          en: 'Outpatient Skin & Dermatology Referral Unit',
          si: 'බාහිර රෝගී චර්ම රෝග යොමු ඒකකය',
          ta: 'வெளிநோயாளர் தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Obtain an OPD referral at DGH Mullaitivu for regional dermatology clinic review.',
          si: 'මුලතිව් මහ රෝහලේ OPD අංශය හරහා යොමු පත්‍රයක් ලබාගන්න.',
          ta: 'முல்லைத்தீவு மாவட்ட பொது வைத்தியசாலையின் OPD பிரிவு மூலம் பரிந்துரை பெறவும்.'
        },
        mapsQuery: 'District General Hospital Mullaitivu Sri Lanka'
      }
    ]
  },
  {
    id: 'ampara',
    district: { en: 'Ampara', si: 'අම්පාර (Ampara)', ta: 'அம்பாறை (Ampara)' },
    hospitals: [
      {
        name: 'District General Hospital Ampara',
        department: {
          en: 'Department of Dermatology',
          si: 'චර්ම රෝග අංශය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Visit DGH Ampara OPD in the morning with your NIC to receive a Dermatology Clinic referral.',
          si: 'අම්පාර මහ රෝහලේ උදෑසන OPD අංශයෙන් චර්ම රෝග සායනයට යොමු වන්න.',
          ta: 'அம்பாறை மாவட்ட பொது வைத்தியசாலையின் காலை OPD பிரிவில் பரிந்துரை பெறவும்.'
        },
        mapsQuery: 'District General Hospital Ampara Sri Lanka'
      }
    ]
  },
  {
    id: 'puttalam',
    district: { en: 'Puttalam', si: 'පුත්තලම (Puttalam)', ta: 'புத்தளம் (Puttalam)' },
    hospitals: [
      {
        name: 'Base Hospital Puttalam / DGH Chilaw',
        department: {
          en: 'Dermatology Outpatient Clinic',
          si: 'බාහිර රෝගී චර්ම රෝග සායනය',
          ta: 'வெளிநோயாளர் தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Register at DGH Chilaw or Base Hospital Puttalam OPD for specialist Dermatology Clinic referral.',
          si: 'හලාවත මහ රෝහලේ හෝ පුත්තලම මූලික රෝහලේ OPD අංශය හරහා යොමු වන්න.',
          ta: 'புத்தளம் அல்லது சிலாபம் வைத்தியசாலையின் OPD பிரிவில் பரிந்துரை பெறவும்.'
        },
        mapsQuery: 'District General Hospital Chilaw Sri Lanka'
      }
    ]
  },
  {
    id: 'polonnaruwa',
    district: { en: 'Polonnaruwa', si: 'පොළොන්නරුව (Polonnaruwa)', ta: 'பொலன்னறுவை (Polonnaruwa)' },
    hospitals: [
      {
        name: 'District General Hospital Polonnaruwa',
        department: {
          en: 'Dermatology Clinic Unit',
          si: 'චර්ම රෝග සායන ඒකකය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Visit DGH Polonnaruwa OPD counter (7:30 AM – 12:00 PM) for Consultant Dermatologist referral.',
          si: 'පොළොන්නරුව මහ රෝහලේ OPD අංශයෙන් විශේෂඥ චර්ම රෝග සායනයට යොමු වන්න.',
          ta: 'பொலன்னறுவை மாவட்ட பொது வைத்தியசாலையின் OPD பிரிவில் பரிந்துரை பெறவும்.'
        },
        mapsQuery: 'District General Hospital Polonnaruwa Sri Lanka'
      }
    ]
  },
  {
    id: 'moneragala',
    district: { en: 'Moneragala', si: 'මොණරාගල (Moneragala)', ta: 'மொணராகலை (Moneragala)' },
    hospitals: [
      {
        name: 'District General Hospital Moneragala',
        department: {
          en: 'Dermatology Clinic Unit',
          si: 'චර්ම රෝග සායන ඒකකය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Present at DGH Moneragala morning OPD for Dermatology Unit evaluation.',
          si: 'මොණරාගල මහ රෝහලේ උදෑසන OPD අංශයට පැමිණ යොමු වන්න.',
          ta: 'மொணராகலை மாவட்ட பொது வைத்தியசாலையின் காலை OPD பிரிவிற்குச் செல்லவும்.'
        },
        mapsQuery: 'District General Hospital Moneragala Sri Lanka'
      }
    ]
  },
  {
    id: 'kegalle',
    district: { en: 'Kegalle', si: 'කෑගල්ල (Kegalle)', ta: 'கேகாலை (Kegalle)' },
    hospitals: [
      {
        name: 'District General Hospital Kegalle',
        department: {
          en: 'Dermatology & Skin Clinic Unit',
          si: 'චර්ම රෝග සායන ඒකකය',
          ta: 'தோல் மருத்துவப் பிரிவு'
        },
        guidance: {
          en: 'Obtain a morning OPD referral ticket at DGH Kegalle to consult the Dermatology Unit.',
          si: 'කෑගල්ල මහ රෝහලේ උදෑසන OPD අංශයෙන් චර්ම රෝග සායනයට යොමු ටිකට්පත ලබාගන්න.',
          ta: 'கேகாலை மாவட்ட பொது வைத்தியசாலையின் காலை OPD பிரிவில் பரிந்துரை சீட்டைப் பெறவும்.'
        },
        mapsQuery: 'District General Hospital Kegalle Sri Lanka'
      }
    ]
  }
];

export default function ClinicFinder({ lang = 'en', riskLevel = '', initialDistrict = 'colombo' }) {
  const normalizedInitial = SRI_LANKA_DERM_CLINICS.some((e) => e.id === initialDistrict)
    ? initialDistrict
    : 'colombo';
  const [overrideDistrictId, setOverrideDistrictId] = useState(null);
  const selectedDistrictId =
    overrideDistrictId && SRI_LANKA_DERM_CLINICS.some((e) => e.id === overrideDistrictId)
      ? overrideDistrictId
      : normalizedInitial;
  const setSelectedDistrictId = setOverrideDistrictId;

  const ui = CLINIC_UI[lang] || CLINIC_UI.en;

  const selectedEntry =
    SRI_LANKA_DERM_CLINICS.find((entry) => entry.id === selectedDistrictId) ||
    SRI_LANKA_DERM_CLINICS[0];

  const isGeneralDermatitis = /General Dermatitis|General Rash/i.test(riskLevel || '');
  const isPriorityRisk =
    !isGeneralDermatitis && /Moderate|High|Critical|Inconclusive/i.test(riskLevel || '');

  return (
    <div
      className={`no-print rounded-2xl border-2 p-5 sm:p-6 space-y-5 shadow-sm ${
        isPriorityRisk
          ? 'bg-gradient-to-br from-blue-50/70 via-white to-emerald-50/50 border-blue-300'
          : 'bg-slate-50/80 border-slate-200'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-xs flex-shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-base font-black text-slate-900">{ui.title}</h4>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                {ui.freeCareBadge}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">{ui.subtitle}</p>
          </div>
        </div>

        {isPriorityRisk && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 self-start sm:self-center flex-shrink-0">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
            {ui.urgentBadge}
          </span>
        )}
      </div>

      {isPriorityRisk && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900 font-medium">
          <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
          <span>{ui.urgentNote}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="clinic-district-select"
          className="block text-xs font-bold text-slate-700 flex items-center gap-1.5"
        >
          <Navigation className="w-3.5 h-3.5 text-blue-600" />
          {ui.selectDistrict}
        </label>
        <select
          id="clinic-district-select"
          value={selectedDistrictId}
          onChange={(e) => setSelectedDistrictId(e.target.value)}
          className="w-full sm:max-w-sm bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition cursor-pointer"
        >
          {SRI_LANKA_DERM_CLINICS.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.district[lang] || entry.district.en}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {selectedEntry.hospitals.map((hospital, idx) => {
          const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            hospital.mapsQuery
          )}`;

          return (
            <div
              key={idx}
              className="p-4 sm:p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <h5 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-start gap-2">
                    <Building2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <span>{hospital.name}</span>
                  </h5>
                  <p className="text-xs font-semibold text-blue-700 pl-6">
                    <span className="text-slate-500 font-medium">{ui.departmentLabel}: </span>
                    {hospital.department[lang] || hospital.department.en}
                  </p>
                </div>

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs flex-shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {ui.mapsBtn}
                  <ExternalLink className="w-3 h-3 opacity-85" />
                </a>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 space-y-1">
                <p className="font-bold text-slate-800 text-[11px] uppercase tracking-wide">
                  {ui.referralLabel}
                </p>
                <p className="leading-relaxed">
                  {hospital.guidance[lang] || hospital.guidance.en}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
