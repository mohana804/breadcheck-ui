'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const UnitOfMeasure: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.UnitOfMeasure}
      routeName={RouteNames.Setup.uom}
      entityName={EntityNames.Setup.unitOfMeasure}
    />
  );
};

export default UnitOfMeasure;
