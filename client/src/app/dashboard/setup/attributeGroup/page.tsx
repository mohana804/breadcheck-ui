'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const AttributeGroupPage: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.AttributeGroup}
      routeName={RouteNames.Setup.attributeGroup}
      entityName={EntityNames.Setup.attributeGroup}
    />
  );
};

export default AttributeGroupPage;
