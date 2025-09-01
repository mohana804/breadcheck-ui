'use client';
import React from 'react';

import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import { QSmartRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteQSmartObjectByIdMutation, useUpsertQSmartObjectMutation } from '@/redux/actions';
import qSmartAPI from '@/redux/actions/qSmartAPI';
import { Mode } from '@/types/modal';

import { getPathNameByChildType, getPathNameByType } from './qSmartHelper';
import RevenueEntitlementForm from './RevenueEntitlementForm';
import ModalConfirm from '../common/modal/ModalConfirm';
import TimelineModal from '../common/modal/TimelineModal';
import { CommonPageHeadingProps } from '../common/page/CommonPageHeading';
import CommonPageLayout from '../common/page/CommonPageLayout';

type Props = {
  error: any;
  children: React.ReactNode;
  modalState?: { mode: Mode; data?: any; entity: QSmartRenderType };
  headingProps: CommonPageHeadingProps;
  onReload: () => any;
  onCloseModal: () => any;
};

const RevenueEntitlementLayout: React.FC<Props> = ({ ...props }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { error, children, modalState, headingProps, onReload, onCloseModal } = props;

  const [upsertQSmartObject] = useUpsertQSmartObjectMutation();
  const [deleteQSmartObject] = useDeleteQSmartObjectByIdMutation();

  const handleSubmit = async (payload: any) => {
    if (modalState) {
      const pathName = getPathNameByType({ type: modalState.entity });
      const response: any = await upsertQSmartObject({ pathName, payload });

      const status = response?.data?.statusCode;
      if (status === 200 || status === 201) {
        dispatchResponseMessage({
          response: '',
          entity: modalState.entity,
          messageType: 'info',
          name: '',
          infoMessage: (
            <>
              Saved {modalState.entity} <b>{payload.name}</b> changes successfully
            </>
          )
        });
      } else {
        const type = modalState.mode === Mode.Create ? 'Create' : 'Update';
        dispatchResponseMessage({
          response: '',
          entity: modalState.entity,
          messageType: 'error',
          name: '',
          errorMessage: (
            <>
              {type} {modalState.entity} <b>{payload.name}</b> failed:: {response?.error?.error}
            </>
          )
        });
      }
      if (modalState.entity === QSmartRenderType.RevenueEntitlement && modalState.mode === Mode.Create) {
        router.push('/dashboard/revenueEntitlement');
      }
      handleRefreshChild();
      onReload();
      onCloseModal();
    }
  };

  const handleRefreshChild = async () => {
    if (modalState) {
      let parentId = '';
      switch (modalState.entity) {
        case QSmartRenderType.Plan:
        default:
          parentId = modalState.data?.subscriptionId;
          break;
        case QSmartRenderType.Adjustment:
        case QSmartRenderType.Feature:
        case QSmartRenderType.Matrix:
        case QSmartRenderType.Preference:
        case QSmartRenderType.Pricing:
        case QSmartRenderType.Transaction:
          parentId = modalState.data?.subscriptionPlanId;
          break;
      }
      const pathName = getPathNameByChildType({ childType: modalState.entity, parentId });
      await dispatch(qSmartAPI.endpoints.getQSmartObjectsByParent.initiate({ pathName }, { forceRefetch: true }));
    }
  };

  const handleConfirmDelete = async () => {
    if (modalState) {
      console.log({ modalState });

      const pathName = getPathNameByType({ type: modalState.entity });
      console.log({ pathName });
      const response: any = await deleteQSmartObject({ id: modalState.data?.id, pathName });
      dispatchResponseMessage({
        response,
        entity: modalState.entity,
        type: 'delete'
      });
      onReload();
      onCloseModal();
      headingProps.onBack?.();
    }
  };

  return (
    <>
      {modalState && (
        <RevenueEntitlementForm
          editedData={modalState.mode === Mode.Create ? null : modalState?.data}
          mode={modalState?.mode}
          open={modalState.mode !== Mode.Delete && modalState.mode !== Mode.Custom}
          openedEntity={modalState.entity}
          onClose={onCloseModal}
          onSubmit={handleSubmit}
        />
      )}

      {modalState && modalState.mode === Mode.Delete && (
        <ModalConfirm
          type="Delete"
          open={modalState.mode === Mode.Delete}
          name={modalState.data.name}
          entity={modalState.entity}
          onCancel={onCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      {modalState && modalState.mode === Mode.Custom && (
        <TimelineModal
          open={modalState.mode === Mode.Custom}
          editedData={modalState.data}
          openedEntity={modalState.entity}
          onClose={onCloseModal}
        />
      )}

      <div style={{ overflow: 'hidden', height: '100%' }}>
        {/* <PermissionGuard entityName={EntityNames.QSmart.revenue_entitlement}>
          <PageHeading
            breadcrumb={breadcrumb}
            entityName={EntityNames.QSmart.revenue_entitlement}
            onClickDelete={onClickDelete}
            onClickEdit={onClickEdit}
            onClickPrimary={handleAddSubscription}
            primaryButton={{
              icon: <PlusOutlined />,
              name: 'Subscription'
            }}
            title={detailName || 'Subscription'}
          />
          <div style={{ height: `calc(100% - ${breadcrumb ? '140px' : '65px'})` }}>{children}</div>
        </PermissionGuard> */}
        <CommonPageLayout
          error={error}
          headingProps={{
            disablePermissions: true,
            ...headingProps
          }}
          modals={[]}
        >
          {children}
        </CommonPageLayout>
      </div>
    </>
  );
};

export default RevenueEntitlementLayout;
