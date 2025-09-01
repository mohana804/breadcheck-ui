'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const PriceDimensionPage: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.PriceDimension}
      routeName={RouteNames.Setup.dimension}
      entityName={EntityNames.Setup.dimension}
    />
  );
};

export default PriceDimensionPage;
