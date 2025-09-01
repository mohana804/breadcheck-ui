'use client';
import React from 'react';

import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import DynamicView from '@/components/settings/view/DynamicView';

const DynamicPage: React.FC = () => {
  return (
    <CommonPageLayout headingProps={{ title: 'Dynamic UI' }}>
      <DynamicView />
    </CommonPageLayout>
  );
};

export default DynamicPage;
