'use client';
import React, { useState } from 'react';

import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import DynamicWizardForm from '@/components/dynamic-wizard/DynamicWizardForm';

const DynamicSubmissionPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  return (
    <CommonPageLayout
      headingProps={{
        title: 'Dynamic Wizard',
        desc: 'Please complete all steps to submit your dynamic wizard'
      }}
    >
      <div className="h-full flex flex-col gap-6">
        <DynamicWizardForm currentStep={currentStep} onStepChange={setCurrentStep} />
      </div>
    </CommonPageLayout>
  );
};

export default DynamicSubmissionPage;
