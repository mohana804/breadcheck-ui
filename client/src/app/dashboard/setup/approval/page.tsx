'use client';
import React from 'react';

import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { SetupRenderType } from '@/types/setup';

const Approval: React.FC = () => {
  return (
    <CommonSetupListPage
      renderType={SetupRenderType.Approval}
      routeName={RouteNames.Setup.approval}
      entityName={EntityNames.Setup.approvalProcess}
    />
  );
};

export default Approval;
