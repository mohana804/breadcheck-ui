import { useContext, useEffect, useState } from 'react';

import { find, includes, isEmpty } from 'lodash';

import { EntityNames } from '@/constants/entity';
import { PermissionsContext } from '@/contexts/PermissionsContext';
import { IEntityPermission, PermissionType } from '@/types/permissions';
import { getLocalStorage } from '@/utils/localStorage';

const usePermissions = (entityName = '') => {
  const permissionsContext = useContext(PermissionsContext);
  const roles = getLocalStorage('roles');

  // console.log(permissionsContext);
  // undefined --> process does not done yet
  // null --> entity have no permissions
  const [entityPermission, setEntityPermission] = useState<IEntityPermission | null>();

  useEffect(() => {
    if (includes([EntityNames.Setup.userPreference], entityName)) {
      setEntityPermission({ entityName, permissionTypes: Object.values(PermissionType), fieldPermissions: null });
    } else if (permissionsContext.permissions) {
      const findAllPermissions = find(permissionsContext.permissions, (per) => per?.entityName === 'ALL');
      if (!isEmpty(findAllPermissions)) {
        setEntityPermission({ entityName, permissionTypes: Object.values(PermissionType), fieldPermissions: null });
      } else {
        setEntityPermission(
          find(
            permissionsContext.permissions,
            (per) => per?.entityName?.toLowerCase() === entityName?.toLowerCase()
          ) ?? {
            entityName,
            permissionTypes: [PermissionType.READ as PermissionType],
            fieldPermissions: null
          }
        );
      }
    }
  }, [permissionsContext, entityName, roles]);

  return { ...permissionsContext, entityPermission };
};

export default usePermissions;
