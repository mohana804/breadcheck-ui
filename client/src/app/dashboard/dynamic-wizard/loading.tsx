'use client';
import React from 'react';

import Loading from '@/components/common/loading/Loading';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';

const DynamicWizardLoading = () => {
  return (
    <CommonPageLayout
      loading="indicator"
      headingProps={{
        title: 'Dynamic Wizard',
        desc: 'Please complete all steps to submit your dynamic wizard'
      }}
    >
      <Loading />
    </CommonPageLayout>
  );
};

export default DynamicWizardLoading;
