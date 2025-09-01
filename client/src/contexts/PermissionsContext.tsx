'use client';
import React, { Dispatch, SetStateAction, createContext, useState } from 'react';

import { IEntityPermission } from '@/types/permissions';

type ContextType = {
  permissions?: IEntityPermission[];
  setPermissions: Dispatch<SetStateAction<IEntityPermission[] | undefined>>;
};

const PermissionsContext = createContext<ContextType>({ setPermissions: () => {} });

const PermissionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [permissions, setPermissions] = useState<IEntityPermission[]>();

  return <PermissionsContext.Provider value={{ permissions, setPermissions }}>{children}</PermissionsContext.Provider>;
};
export { PermissionsContext, PermissionsProvider };
