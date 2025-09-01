'use client';
import React from 'react';

import CrmListPage from '@/components/crm/CrmListPage';
import { EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { crm_types } from '@/types/api';

const Lead: React.FC = () => {
  return (
    <CrmListPage
      renderType={CrmRenderType.Lead}
      routeName={RouteNames.Crm.lead}
      entityName={EntityNames.Crm.lead}
      filterCrmType={crm_types.leads}
    />
  );
};

export default Lead;
