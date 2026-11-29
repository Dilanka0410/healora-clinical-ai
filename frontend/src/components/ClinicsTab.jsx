import React from 'react';
import ClinicFinder from '../ClinicFinder';
import ClinicalReferralNetwork from '../ClinicalReferralNetwork';

export default function ClinicsTab({ lang = 'en', userDistrict = 'colombo', latestRiskLevel = '' }) {
  return (
    <div className="px-4 py-4 md:px-0 md:py-0 space-y-6">
      <ClinicFinder
        lang={lang}
        riskLevel={latestRiskLevel}
        initialDistrict={userDistrict}
      />

      <ClinicalReferralNetwork lang={lang} />
    </div>
  );
}
