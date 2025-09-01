'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const OptionGroupPage: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.OptionGroup}
      routeName={RouteNames.Setup.optionGroup}
      entityName={EntityNames.Setup.optionGroup}
      disablePermission={true}
    />
  );
};

export default OptionGroupPage;
