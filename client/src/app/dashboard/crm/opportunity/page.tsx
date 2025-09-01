'use client';
import React from 'react';

import CrmListPage from '@/components/crm/CrmListPage';
import { EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { crm_types } from '@/types/api';

const Opportunity: React.FC = () => {
  return (
    <CrmListPage
      renderType={CrmRenderType.Opportunity}
      routeName={RouteNames.Crm.opportunity}
      entityName={EntityNames.Crm.opportunity}
      filterCrmType={crm_types.opportunities}
    />
  );
};

export default Opportunity;
