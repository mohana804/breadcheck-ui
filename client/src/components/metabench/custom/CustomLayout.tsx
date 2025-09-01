'use client';
import React, { useEffect, useState } from 'react';

import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { useRouter } from 'next/navigation';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import PageHeading from '@/components/common/page/PageHeading';
import { EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteRbacObjectByIdMutation, useUpsertRbacObjectMutation } from '@/redux/actions';
import { IEntityDefinition } from '@/types/metabench/metabench';
import { Mode } from '@/types/modal';

import CustomModalForm from './CustomModalForm';

type Props = {
  mode?: Mode;
  children: React.ReactNode;
  childData?: any;
  breadcrumb?: ItemType[];
  detailName?: string;
  openedFormType: MetabenchRenderType;
  parentData?: IEntityDefinition;

  onBack?: () => any;
  onClickEdit?: () => any;
  onCloseModal: () => any;
  onClickDelete?: () => any;
  onRefetchData: () => any;
};

const CustomLayout: React.FC<Props> = ({ children, ...props }) => {
  const router = useRouter();

  const {
    mode: modeProp,
    childData,
    breadcrumb,
    detailName,
    openedFormType,
    parentData,
    onBack,
    // onClickEdit,
    onCloseModal,
    onRefetchData
  } = props;

  const [formType, setFormType] = useState<MetabenchRenderType>(MetabenchRenderType.Custom);

  const [mode, setMode] = useState<Mode>();
  const [upsertRbacObject] = useUpsertRbacObjectMutation();
  const [deleteRbacObject] = useDeleteRbacObjectByIdMutation();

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
    const response: any = await upsertRbacObject({ pathName: null, payload });
    dispatchResponseMessage({ response, entity: 'Custom Object', name: payload?.name });
    if (formType === MetabenchRenderType.Custom && mode === Mode.Create) {
      router.push('/dashboard/metabench/custom');
    }
    onRefetchData();
    handleCloseModal();
  };

  const handleConfirmDelete = async () => {
    const { id, name } = MetabenchRenderType.Custom === formType ? parentData : childData;

    const response: any = await deleteRbacObject({ id, pathName: null });
    dispatchResponseMessage({ response, entity: formType, name, type: 'delete' });
    onRefetchData();
    handleCloseModal();
    onBack?.();
  };

  return (
    <>
      {mode && formType && (
        <CustomModalForm
          editedData={formType === MetabenchRenderType.Custom ? (mode === Mode.Create ? null : parentData) : childData}
          parentData={parentData}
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
          name={formType === MetabenchRenderType.Custom ? parentData?.name : childData?.name}
          entity={formType as string}
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div style={{ overflow: 'hidden', height: '100%' }}>
        <PageHeading
          breadcrumb={breadcrumb}
          entityName={EntityNames.Metabench.custom}
          title={detailName || 'Custom'}
          // onClickEdit={onClickEdit}
        />
        <div style={{ height: `calc(100% - ${breadcrumb ? '140px' : '65px'})` }}>{children}</div>
      </div>
    </>
  );
};

export default CustomLayout;
