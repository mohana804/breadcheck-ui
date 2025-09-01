'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const CategoryPage: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.Category}
      routeName={RouteNames.Setup.category}
      entityName={EntityNames.Setup.category}
    />
  );
};

export default CategoryPage;
