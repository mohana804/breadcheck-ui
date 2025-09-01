'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const ProductRulesList = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.ProductRule}
      routeName={RouteNames.Setup.productRule}
      entityName={EntityNames.Setup.productRule}
    />
  );
};

export default ProductRulesList;
