'use client';
import React from 'react';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import { CommonPageHeadingProps } from '@/components/common/page/CommonPageHeading';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteClauseByIdMutation } from '@/redux/actions';
import { Mode } from '@/types/modal';

import ClauseFormModal from './ClauseFormModal';

type Props = {
  error?: any;
  children: React.ReactNode;
  modalState?: { mode: Mode; data?: any };
  headingProps: CommonPageHeadingProps;

  onCloseModal: () => any;
  onRefetchData?: () => any;
};

const ClauseLayout: React.FC<Props> = ({ children, ...props }) => {
  const { error, modalState, headingProps, onCloseModal, onRefetchData } = props;

  const [deleteClause] = useDeleteClauseByIdMutation();

  const handleConfirmDelete = async () => {
    if (modalState) {
      const response: any = await deleteClause(modalState.data?.id);
      dispatchResponseMessage({ response, entity: 'Clause', name: modalState.data?.name, type: 'delete' });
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
        <ClauseFormModal
          key={'Clause-modal'}
          editedData={modalState?.data}
          mode={modalState?.mode}
          open={!!modalState?.mode && modalState?.mode !== Mode.Delete}
          onClose={onCloseModal}
          onRefetch={onRefetchData}
        />,
        <ModalConfirm
          key={'Modal-confirm-delete-clause'}
          type="Delete"
          open={modalState?.mode == Mode.Delete}
          name={modalState?.data?.clauseName}
          entity={EntityNames.Clm.clause}
          onCancel={onCloseModal}
          onConfirm={handleConfirmDelete}
        />
      ]}
    >
      {children}
    </CommonPageLayout>
  );
};

export default ClauseLayout;
