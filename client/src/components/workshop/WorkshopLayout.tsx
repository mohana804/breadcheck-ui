/* eslint-disable no-unused-vars */
'use client';
import React from 'react';

import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import { useDeleteContractByIdMutation } from '@/redux/actions';
import { Mode } from '@/types/modal';

import CommonPageLayout from '../common/page/CommonPageLayout';
import { ChatbotModal } from '../cpq/quote/chatbot/ChatbotModal';

type Props = {
  title?: string;
  children: React.ReactNode;
  currentTab: string;
  modalState?: { mode: Mode; data?: any };

  onCloseModal: () => any;
  onRefetch: () => any;
};

const WorkshopLayout: React.FC<Props> = (props) => {
  const { title = '', modalState, children, currentTab, onCloseModal, onRefetch } = props;

  const isOpenRasaModal = useAppSelector((state) => state.workshop.isOpenRasaModal);

  const [deleteContractById] = useDeleteContractByIdMutation();

  const handleConfirmDelete = async () => {
    if (modalState) {
      const response: any = await deleteContractById(modalState.data.id);
      dispatchResponseMessage({ response, entity: 'Contract', type: 'delete', name: modalState.data.name });
      onRefetch();
      onCloseModal();
    }
  };

  const handleFinish = () => {
    if (onRefetch) onRefetch();
  };

  return (
    <CommonPageLayout
      headingProps={!title ? undefined : { title }}
      modals={
        [
          // <CreateContractModal
          //   key={'Modal-contract'}
          //   mode={modalState?.mode as Mode}
          //   open={!!modalState?.mode && modalState?.mode !== Mode.Delete && currentTab == 'overview'}
          //   onCloseModal={onCloseModal}
          //   editedData={modalState?.data}
          //   onFinish={handleFinish}
          //   onRefetchData={onRefetch}
          // />,
          // <ClauseFormModal
          //   key={'Modal-clause'}
          //   editedData={modalState?.data}
          //   mode={modalState?.mode}
          //   open={!!modalState?.mode && modalState?.mode !== Mode.Delete && currentTab == 'clause-management'}
          //   onClose={onCloseModal}
          //   onRefetch={onRefetch}
          // />,
          // <ModalConfirm
          //   key={'Modal-confirm-delete-contract-clause'}
          //   type="Delete"
          //   open={modalState?.mode === Mode.Delete}
          //   name="Contracts"
          //   entity={ClmRenderType.Contract}
          //   onCancel={onCloseModal}
          //   onConfirm={handleConfirmDelete}
          // />
        ]
      }
    >
      {isOpenRasaModal && <ChatbotModal />}
      {children}
    </CommonPageLayout>
  );
};

export default WorkshopLayout;
