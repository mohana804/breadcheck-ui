'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const UnitOfMeasureConversion: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.UnitOfMeasureConversion}
      routeName={RouteNames.Setup.uomc}
      entityName={EntityNames.Setup.unitOfMeasureConversion}
    />
  );
};

export default UnitOfMeasureConversion;
