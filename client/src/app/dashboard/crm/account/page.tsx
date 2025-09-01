'use client';
import React from 'react';

import CrmListPage from '@/components/crm/CrmListPage';
import { EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { crm_types } from '@/types/api';

const Account: React.FC = () => {
  return (
    <CrmListPage
      renderType={CrmRenderType.Account}
      routeName={RouteNames.Crm.account}
      entityName={EntityNames.Crm.account}
      filterCrmType={crm_types.accounts}
    />
  );
};

export default Account;
