'use client';
import React from 'react';

import AdminListPage from '@/components/admin/AdminListPage';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';

const Group: React.FC = () => {
  return (
    <AdminListPage
      pathName={ApiPathNames.Rbac.role}
      routeName={RouteNames.Rbac.role}
      renderType={AdminRenderType.Role}
      entityName={EntityNames.Rbac.role}
    />
  );
};

export default Group;
