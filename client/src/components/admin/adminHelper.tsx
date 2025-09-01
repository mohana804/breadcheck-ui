import { ApiPathNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';

export const getAdminPathNameByType = ({ type }: { type: AdminRenderType }) => {
  let pathName = null;
  switch (type) {
    case AdminRenderType.Group:
      pathName = ApiPathNames.Rbac.group;
      break;
    case AdminRenderType.Policy:
      pathName = ApiPathNames.Rbac.policy;
      break;
    case AdminRenderType.Role:
      pathName = ApiPathNames.Rbac.role;
      break;
    case AdminRenderType.CustomerTeam:
      pathName = ApiPathNames.Rbac.customerTeam;
      break;
    case AdminRenderType.ContractTeam:
      pathName = ApiPathNames.Rbac.contractTeam;
      break;
    default:
      pathName = ApiPathNames.Rbac.user;
  }
  return pathName;
};

export const getAdminRouteNameByType = ({ type }: { type: AdminRenderType }) => {
  let pathName = null;
  switch (type) {
    case AdminRenderType.Group:
      pathName = RouteNames.Rbac.group;
      break;
    case AdminRenderType.Policy:
      pathName = RouteNames.Rbac.policy;
      break;
    case AdminRenderType.Role:
      pathName = RouteNames.Rbac.role;
      break;
    case AdminRenderType.CustomerTeam:
    case AdminRenderType.ContractTeam:
      pathName = RouteNames.Rbac.manage_ct;
      break;
    default:
      pathName = RouteNames.Rbac.user;
  }
  return pathName;
};
