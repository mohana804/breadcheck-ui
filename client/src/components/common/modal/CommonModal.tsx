import React from 'react';

import { Modal } from 'antd';

type CommonModalProps = {
  id: string;
  displayModal: boolean;
  onCancel: () => void;
  onReset?: () => void;
  onSubmit: () => void;
  saveButtonLabel?: string;
  title: string;
  width?: string;
  minHeight?: string;
  children: any;
};

const CommonModal: React.FC<CommonModalProps> = () => {
  return (
    <div>
      <Modal></Modal>
    </div>
  );
};

export default CommonModal;
