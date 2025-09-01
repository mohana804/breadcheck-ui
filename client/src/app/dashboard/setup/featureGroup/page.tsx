'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup/common';

const FeatureGroup: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.FeatureGroup}
      routeName={RouteNames.Setup.featureGroup}
      entityName={EntityNames.Setup.featureGroup}
    />
  );
};

export default FeatureGroup;
