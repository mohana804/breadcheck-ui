'use client';
import React from 'react';

import AdminListPage from '@/components/admin/AdminListPage';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';

const Group: React.FC = () => {
  return (
    <AdminListPage
      pathName={ApiPathNames.Rbac.policy}
      routeName={RouteNames.Rbac.policy}
      renderType={AdminRenderType.Policy}
      entityName={EntityNames.Rbac.policy}
    />
  );
};

export default Group;
