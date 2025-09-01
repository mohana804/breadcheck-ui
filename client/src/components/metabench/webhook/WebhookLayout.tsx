'use client';
import React, { useEffect, useState } from 'react';

import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { useRouter } from 'next/navigation';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import PageHeading from '@/components/common/page/PageHeading';
import PermissionGuard from '@/components/guards/PermissionGuard';
import { EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteMetabenchObjectsMutation, useUpsertTriggerCallbackMutation } from '@/redux/actions';
import { ITrigger } from '@/types/metabench/metabench';
import { Mode } from '@/types/modal';

import WebhookModalForm from './WebhookModalForm';

type Props = {
  mode?: Mode;
  children: React.ReactNode;
  breadcrumb?: ItemType[];
  detailName?: string;
  openedFormType: MetabenchRenderType;
  parentData?: ITrigger;

  onBack?: () => any;
  onClickEdit?: () => any;
  onCloseModal: () => any;
  onClickDelete?: () => any;
  onRefetchData: () => any;
};

const WebhookLayout: React.FC<Props> = ({ children, ...props }) => {
  const router = useRouter();

  const {
    mode: modeProp,
    breadcrumb,
    detailName,
    openedFormType,
    parentData,
    onBack,
    onClickDelete,
    onClickEdit,
    onCloseModal,
    onRefetchData
  } = props;

  const [formType, setFormType] = useState<MetabenchRenderType>(MetabenchRenderType.Webhook);

  const [mode, setMode] = useState<Mode>();
  const [upsertWebhook] = useUpsertTriggerCallbackMutation();
  const [deleteWebhook] = useDeleteMetabenchObjectsMutation();

  useEffect(() => {
    setFormType(openedFormType);
  }, [openedFormType]);

  useEffect(() => {
    setMode(modeProp);
  }, [modeProp]);

  const handleCloseModal = () => {
    setMode(undefined);
    onCloseModal();
  };

  const handleSubmit = async (payload: any) => {
    const response: any = await upsertWebhook(payload);

    const status = response?.data?.statusCode;
    if (status === 200 || status === 201) {
      dispatchResponseMessage({
        response: '',
        entity: 'Webhook',
        messageType: 'info',
        name: '',
        infoMessage: (
          <>
            Saved {formType} <b>{payload.name}</b> changes successfully!
          </>
        )
      });
    } else {
      const type = mode === Mode.Create ? 'Create' : 'Update';
      dispatchResponseMessage({
        response: '',
        entity: 'Webhook',
        messageType: 'error',
        name: '',
        errorMessage: (
          <>
            {type} {formType} <b>{payload.name}</b> failed:: {response?.error?.error}
          </>
        )
      });
    }
    if (formType === MetabenchRenderType.Webhook && mode === Mode.Create) {
      router.push('/dashboard/metabench/webhook');
    }
    onRefetchData();
    handleCloseModal();
  };

  const handleConfirmDelete = async () => {
    const response: any = await deleteWebhook({ pathName: '', requestBody: parentData?.id });
    const status = response?.data?.statusCode;
    if (status === 200) {
      dispatchResponseMessage({
        response: '',
        entity: 'Webhook',
        messageType: 'info',
        name: '',
        infoMessage: (
          <>
            Delete {formType} <b>{parentData?.name}</b> successful.
          </>
        )
      });
    } else {
      dispatchResponseMessage({
        response: '',
        entity: 'Webhook',
        messageType: 'error',
        name: '',
        errorMessage: (
          <>
            Delete {formType} <b>{parentData?.name}</b> failed:: {response?.error?.error}
          </>
        )
      });
    }
    onRefetchData();
    handleCloseModal();
    if (onBack) onBack();
  };

  const handleAddGroup = () => {
    setFormType(MetabenchRenderType.Webhook);
    setMode(Mode.Create);
  };

  return (
    <>
      {mode && formType && (
        <WebhookModalForm
          editedData={mode === Mode.Create ? null : parentData}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          openedEntity={formType}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
        />
      )}

      {mode === Mode.Delete && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={parentData?.name}
          entity={formType as string}
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div style={{ overflow: 'hidden', height: '100%' }}>
        <PermissionGuard entityName={EntityNames.Metabench.trigger}>
          <PageHeading
            breadcrumb={breadcrumb}
            entityName={EntityNames.Metabench.trigger}
            title={detailName || 'Webhook'}
            onClickDelete={onClickDelete}
            onClickEdit={onClickEdit}
            onClickPrimary={handleAddGroup}
          />
          <div style={{ height: `calc(100% - ${breadcrumb ? '140px' : '65px'})` }}>{children}</div>
        </PermissionGuard>
      </div>
    </>
  );
};

export default WebhookLayout;
