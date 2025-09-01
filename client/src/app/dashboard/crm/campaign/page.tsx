'use client';
import React from 'react';

import CrmListPage from '@/components/crm/CrmListPage';
import { EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { crm_types } from '@/types/api';

const Campaign: React.FC = () => {
  return (
    <CrmListPage
      renderType={CrmRenderType.Campaign}
      routeName={RouteNames.Crm.campaign}
      entityName={EntityNames.Crm.campaign}
      filterCrmType={crm_types.campaigns}
    />
  );
};

export default Campaign;
