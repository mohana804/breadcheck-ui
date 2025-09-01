import React from 'react';

import Modal from '@/components/custom/Modal';
import { Mode } from '@/types/modal';

import CPQRuleBuilder from './CPQRuleBuilder';

type Props = {
  mode?: Mode;
  open: boolean;
  quoteId?: string;
  editedData?: any;
  fromTransaction?: boolean;
  onClose: () => void;
  onSubmitSuccess?: () => void;
};

const ProductRuleModalForm: React.FC<Props> = ({ open, onClose, editedData, onSubmitSuccess }) => {
  const handleCloseModal = () => {
    onClose();
    onSubmitSuccess?.();
  };

  return (
    <Modal open={open} onCancel={handleCloseModal} title="Product Rule" width="80%" footer={null}>
      <CPQRuleBuilder afterSubmit={handleCloseModal} editedData={editedData} />
    </Modal>
  );
};

export default ProductRuleModalForm;
