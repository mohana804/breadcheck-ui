export type IEntityPermission = {
  entityName: string;
  permissionTypes: PermissionType[];
  fieldPermissions: any;
};

export type IPermissions = {
  userId: string;
  email: string;
  roles: string[];
  groups: any[];
  permissions: IEntityPermission[];
};

/* eslint-disable */
export enum PermissionType {
  READ = 'READ',
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE'
}
/* eslint-enable */
