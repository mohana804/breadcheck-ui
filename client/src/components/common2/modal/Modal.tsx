/* eslint-disable no-unused-vars */
import React from 'react';

import { CloseOutlined } from '@ant-design/icons';
import { ModalProps as AntModalProps, Modal as AntModal, Flex, theme } from 'antd';
import styled from 'styled-components';

import { generateModalTitle } from '@/components/common/modal/helper';

import { Button } from '../Button';
import { CustomBar, CustomBarProps } from '../CustomBar';

export const StyledModal = styled(AntModal)`
  .ant-modal-content {
    padding: 24px;
    background-color: ${(props) => props.theme.antd.colorBgElevated};
  }
  .ant-modal-header {
    background-color: transparent;
  }
`;

const ModalHeader: React.FC<{
  title: string[];
  onClose?: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}> = ({ title, onClose }) => {
  const { token } = theme.useToken();

  return (
    <Flex className="justify-between items-center bg-transparent mb-5">
      <div className="text-2xl font-[400]" style={{ color: token.colorPrimaryText }}>
        {generateModalTitle(title)}
      </div>
      <Button icon={<CloseOutlined className="text-[20px] text-white" />} fill shape="circle" onClick={onClose} />
    </Flex>
  );
};

export type ModalProps = Omit<AntModalProps, 'title' | 'footer' | 'children' | 'onOk' | 'onCancel'> & {
  title?: string[];
  footer?: CustomBarProps;
  children?: React.ReactNode | ((childrenMaxHeight: string) => React.ReactNode);
  hideFooter?: boolean;
  onOk?: () => void;
  onCancel?: () => void;
};
export const Modal: React.FC<ModalProps> = ({
  open = true,
  title = ['Modal Title'],
  width = 1050,
  footer,
  hideFooter,
  ...props
}) => {
  const _props: ModalProps = { centered: true, width, open, ...props, closable: false };

  // padding-block with window: 90px;
  // header: 72px;
  // footer: 44px
  const childrenMaxHeight = `calc(100vh - 150px - 72px - ${hideFooter ? '0px' : '44px'})`;
  const content = typeof props.children === 'function' ? props.children(childrenMaxHeight) : props.children;
  return (
    <StyledModal {..._props} title={<ModalHeader title={title} onClose={props.onCancel} />} footer={null}>
      {open && <div style={{ maxHeight: childrenMaxHeight, overflow: 'auto' }}>{content}</div>}
      {!hideFooter && (
        <CustomBar
          className="mt-3"
          right={(common) => [
            common.button({
              children: props.cancelText ?? 'Cancel',
              onClick: () => props.onCancel?.(),
              ...props.cancelButtonProps
            }),
            common.primaryButton({
              children: props.okText ?? 'Save',
              onClick: () => props.onOk?.(),
              size: 'large',
              ...props.okButtonProps
            })
          ]}
          {...footer}
        />
      )}
    </StyledModal>
  );
};
