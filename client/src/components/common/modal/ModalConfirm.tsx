'use client';

import React from 'react';

import { startCase } from 'lodash';

import Modal from '@/components/custom/Modal';
import { Text } from '@/components/custom/Typography';

export type ModalConfirmProps = {
  type: string;
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  entity: string;
  name?: string;
  bulk?: boolean;
  loading?: boolean;
  message?: React.ReactNode;
};
const ModalConfirm: React.FC<ModalConfirmProps> = ({
  type,
  open,
  name,
  entity,
  loading,
  message,
  onCancel,
  onConfirm,
  bulk
}) => {
  return (
    <Modal
      width={500}
      open={open}
      title={startCase(type) + ' ' + startCase(entity)}
      onCancel={onCancel}
      okText={startCase(type)}
      onOk={onConfirm}
      confirmLoading={loading}
    >
      <Text>
        {message ?? (
          <>
            Are you sure to {type}
            {bulk && ` the selected ${entity}s`}
            {!bulk && <b> {name || 'this ' + entity}</b>}? This action cannot be undone.
          </>
        )}
      </Text>
    </Modal>
  );
};

export default ModalConfirm;
