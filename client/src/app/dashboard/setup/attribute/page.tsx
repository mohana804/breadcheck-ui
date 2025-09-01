'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const AttributePage: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.Attribute}
      routeName={RouteNames.Setup.attribute}
      entityName={EntityNames.Setup.attribute}
    />
  );
};

export default AttributePage;
