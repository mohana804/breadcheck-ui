import React from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { startCase } from 'lodash';

import { CrmRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import usePermissions from '@/hooks/usePermissions';
import { useDeleteCrmObjectByIdMutation } from '@/redux/actions';
import { crm_types } from '@/types/api';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { getCrmRelatedEntityByTab, getCrmTypeByEntityName, getCrmTypeByRenderType } from '@/utils/type';

import CrmModalForm from './CrmModalForm';
import ModalConfirm from '../common/modal/ModalConfirm';
import { CommonPageHeadingProps } from '../common/page/CommonPageHeading';
import CommonPageLayout from '../common/page/CommonPageLayout';

type Props = {
  error: any;
  children: React.ReactNode;
  modalState?: { mode: Mode; data?: any; entity: CrmRenderType };
  headingProps: CommonPageHeadingProps;
  onReload: () => any;
  onCloseModal: () => any;
  onAddCrmEntity?: () => any;
};

const CrmLayout: React.FC<Props> = ({
  error,
  children,
  onReload,
  modalState,
  headingProps,
  onCloseModal,
  onAddCrmEntity
}) => {
  const [deleteCrmEntity] = useDeleteCrmObjectByIdMutation();
  const { entityPermission } = usePermissions(headingProps.entityName);

  const handleConfirmDelete = async () => {
    if (modalState && headingProps.entityName) {
      const entityType = getCrmTypeByRenderType(modalState.entity);
      const payload = {
        id: modalState.data.id,
        entityType,
        isRelatedEntity: modalState.data.isRelatedEntity,
        parentId: modalState.data.parentId,
        parentType: getCrmTypeByEntityName(headingProps.entityName),
        relatedEntityName: getCrmRelatedEntityByTab(modalState.entity)
      };
      const response: any = await deleteCrmEntity(payload);
      dispatchResponseMessage({
        response,
        entity: startCase(modalState.entity),
        name: modalState.data.name,
        type: 'delete'
      });
      onCloseModal();
      onReload();
      headingProps.onBack?.();
    }
  };

  return (
    <>
      <CommonPageLayout
        error={error}
        headingProps={{
          ...(onAddCrmEntity && entityPermission?.permissionTypes?.includes(PermissionType.CREATE)
            ? {
                buttons: [
                  <>
                    {/* {(headingProps.entityName === EntityNames.Crm.opportunity || headingProps.entityName === EntityNames.Crm.account) && hasMapper &&
                      <Button
                        key="addCrmEntityButton"
                        size="large"
                        type="default"
                        icon={<PlusOutlined />}
                        onClick={() => alert('sync in progress')}
                      >
                        Sync From CRM
                      </Button>
                    } */}
                    <Button
                      key="addCrmEntityButton"
                      size="large"
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={onAddCrmEntity}
                    >
                      {startCase(headingProps.entityName)}
                    </Button>
                  </>
                ]
              }
            : {}),
          ...headingProps
        }}
        modals={[
          <CrmModalForm
            key={'Modal-crm-entity'}
            mode={modalState?.mode}
            open={!!modalState && modalState.mode !== Mode.Delete}
            onClose={onCloseModal}
            editedData={modalState?.mode === Mode.Create ? undefined : modalState?.data}
            parentType={getCrmTypeByEntityName(headingProps.entityName ?? crm_types.accounts)}
            openedEntity={modalState?.entity || CrmRenderType.Account}
            onSubmitSuccess={onReload}
            parentId={modalState?.data?.parentId}
          />,
          <ModalConfirm
            key={'modal-confirm-delete-crm-entity'}
            type="Delete"
            open={modalState?.mode === Mode.Delete}
            name={modalState?.data?.name || 'Unknown'}
            entity={modalState?.entity || CrmRenderType.Account}
            onCancel={onCloseModal}
            onConfirm={handleConfirmDelete}
          />
        ]}
      >
        {children}
      </CommonPageLayout>
    </>
  );
};

export default CrmLayout;
