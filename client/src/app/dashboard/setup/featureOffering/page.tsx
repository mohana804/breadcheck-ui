'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const FeatureOfferingPage: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.FeatureOffering}
      routeName={RouteNames.Setup.featureOffering}
      entityName={EntityNames.Setup.featureOffering}
      disablePermission={true}
    />
  );
};

export default FeatureOfferingPage;
