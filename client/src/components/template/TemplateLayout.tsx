'use client';
import React from 'react';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import { CommonPageHeadingProps } from '@/components/common/page/CommonPageHeading';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteTemplateObjectByIdMutation } from '@/redux/actions';
import { Mode } from '@/types/modal';

import TemplateModalForm from './TemplateForm';

type Props = {
  error?: any;
  children: React.ReactNode;
  modalState?: { mode: Mode; data?: any };
  headingProps: CommonPageHeadingProps;

  onCloseModal: () => any;
  onRefetchData?: () => any;
};

const TemplateLayout: React.FC<Props> = ({ children, ...props }) => {
  const { error, modalState, headingProps, onCloseModal, onRefetchData } = props;

  const [deleteTemplate] = useDeleteTemplateObjectByIdMutation();

  const handleConfirmDelete = async () => {
    if (modalState) {
      const response = await deleteTemplate({
        id: modalState.data?.id,
        pathName: ApiPathNames.Common.Notifications.templates
      });
      dispatchResponseMessage({ response, entity: 'Template', type: 'delete', name: modalState.data?.name });
      onCloseModal();
      onRefetchData?.();
      headingProps.onBack?.();
    }
  };

  return (
    <CommonPageLayout
      error={error}
      headingProps={{ entityName: EntityNames.Clm.clause, ...headingProps }}
      modals={[
        <TemplateModalForm
          key={'Modal-contract-template'}
          editedData={modalState?.data}
          mode={modalState?.mode}
          open={!!modalState?.mode && modalState?.mode !== Mode.Delete}
          onClose={onCloseModal}
          onRefetch={onRefetchData}
        />,
        <ModalConfirm
          key={'Modal-confirm=delete-contract-template'}
          type="Delete"
          open={modalState?.mode == Mode.Delete}
          name={modalState?.data?.name}
          entity={'Template'}
          onCancel={onCloseModal}
          onConfirm={handleConfirmDelete}
        />
      ]}
    >
      {children}
    </CommonPageLayout>
  );
};

export default TemplateLayout;
