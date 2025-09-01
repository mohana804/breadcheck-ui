'use client';
import React from 'react';

import AdminListPage from '@/components/admin/AdminListPage';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';

const Group: React.FC = () => {
  return (
    <AdminListPage
      pathName={ApiPathNames.Rbac.user}
      routeName={RouteNames.Rbac.user}
      renderType={AdminRenderType.User}
      entityName={EntityNames.Rbac.user}
    />
  );
};

export default Group;
