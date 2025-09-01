/* eslint-disable no-unused-vars */
'use client';
import React from 'react';

import { Flex, Result, Spin } from 'antd';

import usePermissions from '@/hooks/usePermissions';

const PermissionGuard: React.FC<{ children: React.ReactNode; entityName?: string; message?: string }> = ({
  message,
  children,
  entityName
}) => {
  const { entityPermission } = usePermissions(entityName);

  if (!entityName) return <>{children}</>;

  return entityPermission ? (
    <>{children}</>
  ) : (
    <Flex className="size-full items-center justify-center">
      {entityPermission === undefined && <Spin />}
      {entityPermission === null && (
        <Result status="error" title="No Access!" subTitle={message || 'You have no permissions to access this page'} />
      )}
    </Flex>
  );

  //return <>{children}</>;
};

export default PermissionGuard;
