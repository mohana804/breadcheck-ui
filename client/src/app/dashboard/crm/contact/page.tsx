'use client';
import React from 'react';

import CrmListPage from '@/components/crm/CrmListPage';
import { EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { crm_types } from '@/types/api';

const Contact: React.FC = () => {
  return (
    <CrmListPage
      renderType={CrmRenderType.Contact}
      routeName={RouteNames.Crm.contact}
      entityName={EntityNames.Crm.contact}
      filterCrmType={crm_types.contacts}
    />
  );
};

export default Contact;
