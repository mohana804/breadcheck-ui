import React from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { filter, startCase } from 'lodash';
import { useDispatch } from 'react-redux';

import { ApiPathNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteRbacObjectByIdMutation,
  useUpsertRbacObjectMutation,
  useUpsertTerritoryMutation
} from '@/redux/actions';
import rbacAPI from '@/redux/actions/rbacAPI';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

import { getAdminPathNameByType } from './adminHelper';
import GroupModalForm from './group/GroupModalForm';
import ContractTeamModalForm from './manageCustomerTeam/ContractTeamModalForm';
import CustomerTeamModalForm from './manageCustomerTeam/CustomerTeamModalForm';
import PolicyModalForm from './policy/PolicyModalForm';
import RoleModalForm from './role/RoleModalForm';
import TerritoryModalForm from './territory/TerritoryModalForm';
import UserModalForm from './user/UserModalForm';
import ModalConfirm from '../common/modal/ModalConfirm';
import { CommonPageHeadingProps } from '../common/page/CommonPageHeading';
import CommonPageLayout from '../common/page/CommonPageLayout';

type Props = {
  error: any;
  children: React.ReactNode;
  modalState?: { entity: AdminRenderType; mode: Mode; data?: any; parentEntity?: any; parentData?: any };
  headingProps: CommonPageHeadingProps;
  onReload: () => any;
  onCloseModal: () => any;
  onAddRbacEntity?: () => any;
};

const AdminLayout: React.FC<Props> = ({
  error,
  children,
  modalState,
  headingProps,
  onReload,
  onCloseModal,
  onAddRbacEntity
}) => {
  const dispatch = useDispatch();
  const [deleteRbacObject] = useDeleteRbacObjectByIdMutation();
  const [upsertRbacObject, { isLoading: upserting }] = useUpsertRbacObjectMutation();
  const [upsertTerritory, { isLoading: upsertingTerritory }] = useUpsertTerritoryMutation();
  const { entityPermission } = usePermissions(headingProps.entityName);

  const handleGroupAndRoleAssociations = async (id: string) => {
    if (modalState) {
      // take care of policies array in Group object
      if (AdminRenderType.Policy === modalState.entity && modalState.data) {
        let policies: any[] =
          Mode.Delete === modalState.mode
            ? filter(modalState.data?.policies, (e: string) => e !== id)
            : [...modalState.data.policies, ...[id]];
        const updatedGroup = { ...modalState.data, policies };

        const groupResponse: any = await upsertRbacObject({ pathName: ApiPathNames.Rbac.group, payload: updatedGroup });
        await dispatchResponseMessage({
          response: groupResponse,
          entity: 'Group-Policy associations',
          name: modalState.data?.name
        });
      }
    }
  };

  const handleUserAssociations = async (id: string, data: any) => {
    if (modalState && AdminRenderType.User !== modalState.entity && AdminRenderType.Territory !== modalState.entity) {
      let updatedUser = { ...data };
      if (Mode.Delete === modalState.mode) {
        const groups =
          AdminRenderType.Group === modalState.entity
            ? filter(updatedUser?.groups, (e: string) => e !== id)
            : updatedUser?.groups;
        const policies =
          AdminRenderType.Policy === modalState.entity
            ? filter(updatedUser?.policies, (e: string) => e !== id)
            : updatedUser?.policies;
        const roles =
          AdminRenderType.Role === modalState.entity
            ? filter(updatedUser?.roles, (e: string) => e !== id)
            : updatedUser?.roles;
        const territories =
          AdminRenderType.Role === modalState.entity
            ? filter(updatedUser?.territories, (e: string) => e !== id)
            : updatedUser?.territories;
        updatedUser = {
          ...updatedUser,
          groups,
          roles,
          policies,
          territories
        };
      } else {
        const groups =
          AdminRenderType.Group === modalState.entity ? [...updatedUser.groups, ...[id]] : updatedUser?.groups;
        const policies =
          AdminRenderType.Policy === modalState.entity ? [...updatedUser.policies, ...[id]] : updatedUser?.policies;
        const roles = AdminRenderType.Role === modalState.entity ? [...updatedUser.roles, ...[id]] : updatedUser?.roles;
        const territories =
          AdminRenderType.Role === modalState.entity ? [...updatedUser.territories, ...[id]] : updatedUser?.territories;
        updatedUser = {
          ...updatedUser,
          groups,
          roles,
          policies,
          territories
        };
      }

      const userResponse: any = await upsertRbacObject({ pathName: ApiPathNames.Rbac.user, payload: updatedUser });
      await dispatch(
        rbacAPI.endpoints.getAllRbacObjects.initiate({ pathName: ApiPathNames.Rbac.policy }, { forceRefetch: true })
      );
      dispatchResponseMessage({
        response: userResponse,
        entity: 'User-Policy associations',
        name: modalState.data?.name
      });
    }
  };

  const handleSubmit = async (payload: any) => {
    let upsertSuccess = false;
    if (modalState) {
      if (modalState.entity == AdminRenderType.Territory) {
        const response: any = await upsertTerritory(payload);
        upsertSuccess = dispatchResponseMessage({ response, entity: 'Territory', name: payload?.name });
      } else {
        const pathName = getAdminPathNameByType({ type: modalState.entity });
        const response: any = await upsertRbacObject({ pathName, payload });
        upsertSuccess = dispatchResponseMessage({
          response,
          entity: startCase(modalState.entity),
          name: payload?.name
        });
        if (upsertSuccess) {
          const newId = response?.data?.data;
          //if (modalState.entity !== AdminRenderType.User) await handleUserAssociations(newId);
          if (modalState?.parentEntity === 'user' && modalState?.parentData) {
            await handleUserAssociations(newId, modalState?.parentData);
          }
          if ([AdminRenderType.Group, AdminRenderType.Role].includes(modalState.entity))
            await handleGroupAndRoleAssociations(newId);
        }
      }

      if (upsertSuccess) {
        // take care of updating association to the parent object
        onReload();
        onCloseModal();
      }
    }
  };
  const handleConfirmDelete = async () => {
    if (modalState) {
      const pathName = getAdminPathNameByType({ type: modalState.entity });
      const { id, name } = modalState.data;

      const response: any = await deleteRbacObject({ id, pathName });
      dispatchResponseMessage({ response, entity: startCase(modalState.entity), type: 'delete', name });
      onCloseModal();
      onReload();
      headingProps.onBack?.();
    }
  };

  const commonModalProps = {
    mode: modalState?.mode,
    editedData: modalState?.data,
    onClose: onCloseModal,
    onSubmit: handleSubmit
  };

  return (
    <CommonPageLayout
      error={error}
      headingProps={{
        ...(onAddRbacEntity && entityPermission?.permissionTypes?.includes(PermissionType.CREATE)
          ? {
              buttons: [
                <Button
                  key="addCrmEntityButton"
                  size="large"
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={onAddRbacEntity}
                >
                  {headingProps?.title || startCase(headingProps.entityName)}
                </Button>
              ]
            }
          : {}),
        ...headingProps
      }}
      modals={[
        <GroupModalForm
          key={'Modal-admin-group'}
          {...commonModalProps}
          open={modalState?.mode !== Mode.Delete && modalState?.entity == AdminRenderType.Group}
          isUpserting={upserting}
        />,
        <PolicyModalForm
          key={'Modal-admin-policy'}
          {...commonModalProps}
          open={modalState?.mode !== Mode.Delete && modalState?.entity == AdminRenderType.Policy}
        />,
        <RoleModalForm
          key={'Modal-admin-role'}
          {...commonModalProps}
          isUpserting={upserting}
          open={modalState?.mode !== Mode.Delete && modalState?.entity == AdminRenderType.Role}
        />,
        <UserModalForm
          key={'Modal-admin-user'}
          {...commonModalProps}
          isUpserting={upserting}
          open={modalState?.mode !== Mode.Delete && modalState?.entity == AdminRenderType.User}
        />,
        <TerritoryModalForm
          key={'Modal-admin-territory'}
          {...commonModalProps}
          isUpserting={upsertingTerritory}
          open={modalState?.mode !== Mode.Delete && modalState?.entity == AdminRenderType.Territory}
        />,
        <CustomerTeamModalForm
          key={'Modal-admin-cust-tem'}
          {...commonModalProps}
          open={modalState?.mode !== Mode.Delete && modalState?.entity == AdminRenderType.CustomerTeam}
          isUpserting={upserting}
        />,
        <ContractTeamModalForm
          key={'Modal-admin-cont-team'}
          {...commonModalProps}
          open={modalState?.mode !== Mode.Delete && modalState?.entity == AdminRenderType.ContractTeam}
          isUpserting={upserting}
        />,
        <ModalConfirm
          key={'Modal-admin-confirm-delete'}
          type="Delete"
          open={modalState?.mode === Mode.Delete}
          name={modalState?.data?.name || 'Unknown'}
          entity={modalState?.entity || AdminRenderType.Group}
          onCancel={onCloseModal}
          onConfirm={handleConfirmDelete}
        />
      ]}
    >
      {children}
    </CommonPageLayout>
  );
};

export default AdminLayout;
