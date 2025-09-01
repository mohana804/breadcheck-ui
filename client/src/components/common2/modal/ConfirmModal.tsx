import React from 'react';

import { startCase } from 'lodash';

import { Text } from '@/components/custom/Typography';

import { Modal, ModalProps } from './Modal';

export type ConfirmModalProps = ModalProps & {
  action?: string;
  content?: React.ReactNode;
  loading?: boolean;
};
export const ConfirmModal: React.FC<ConfirmModalProps> = ({ action, content, loading, ...props }) => {
  return (
    <Modal
      title={[startCase(action)]}
      width={500}
      {...props}
      okButtonProps={{ ...props.okButtonProps, loading, children: startCase(action) ?? 'Ok' }}
    >
      {content}
      {!content && (
        <Text>
          Are you sure to <strong>{action}</strong>? This action cannot be undone.
        </Text>
      )}
    </Modal>
  );
};
