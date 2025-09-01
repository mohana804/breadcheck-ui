import React from 'react';

import {
  CheckCircleFilled,
  CloseCircleFilled,
  CloseOutlined,
  ExclamationCircleFilled,
  ExclamationCircleOutlined,
  InfoCircleFilled
} from '@ant-design/icons';
import { Modal as AntModal, Flex, ModalProps, theme } from 'antd';
import styled from 'styled-components';

import { THEME } from '@/theme';

import Button from './Button';
import { Title } from './Typography';

const StyledModal = styled(AntModal)`
  padding-bottom: 0;
  overflow: hidden;
  .title {
    color: ${(props) => props.theme.antd.colorPrimary};
    margin-bottom: 0;
  }

  .ant-modal-content {
    // padding: 0;
    background: ${(props) => (props.theme.mode === THEME.DARK ? 'rgba(0, 0, 0, 0.90)' : 'white')};
    box-shadow: ${(props) => (props.theme.mode === THEME.DARK ? '10px #FFFFFF0F' : '10px #0000000F')};
    border: ${(props) => (props.theme.mode === THEME.DARK ? '2px solid #FFFFFF0F' : '2px solid #0000000F')};
    padding: 20px 12px 20px 24px;
  }

  .ant-modal-body {
    max-height: calc(100vh - 80px);
  }
`;

const Icon = styled('p')<{ $type: string }>`
  font-size: 26px;
  line-height: 1.3333333;
  color: ${(props) => {
    const type = props.$type;
    if (type === 'info') return props.theme.antd.colorInfo;
    if (type === 'warning' || type === 'confirm') return props.theme.antd.colorWarning;
    if (type === 'error') return props.theme.antd.colorError;
    if (type === 'success') return props.theme.antd.colorSuccess;
  }};
`;

type Props = ModalProps & {
  type?: 'info' | 'warning' | 'success' | 'error' | 'confirm';
  headerButtons?: React.ReactNode[];
  children: React.ReactNode;
};

const Modal: React.FC<Props> = ({ type, children, headerButtons, ...props }) => {
  const { title, mask, maskClosable = false, style, width = 1050, ...rest } = props;
  const { token } = theme.useToken();

  return (
    <StyledModal
      style={style}
      width={width}
      {...rest}
      mask={mask}
      closable={false}
      centered
      maskClosable={maskClosable}
    >
      <Flex align="flex-start" gap="16px" className="max-h-full">
        {type && (
          <Icon $type={type}>
            {type === 'info' && <InfoCircleFilled />}
            {type === 'error' && <CloseCircleFilled />}
            {type === 'warning' && <ExclamationCircleFilled />}
            {type === 'success' && <CheckCircleFilled />}
            {type === 'confirm' && <ExclamationCircleOutlined />}
          </Icon>
        )}
        <Flex vertical flex={1} className="size-full">
          <Flex justify="space-between" align="center" className="mr-2 gap-6">
            {title ? (
              <Title level={4} style={{ color: token.colorPrimary, fontWeight: 400 }} ellipsis>
                {title}
              </Title>
            ) : (
              <span></span>
            )}
            <Flex gap={8} align="center">
              {headerButtons}
              <Button shape="circle" icon={<CloseOutlined />} size="large" onClick={props.onCancel}></Button>
            </Flex>
          </Flex>

          <div
            style={{ maxHeight: 'calc(100vh - 178px)', transition: '0.3s' }}
            className="pt-3 overflow-auto pr-3 w-full"
          >
            {children}
          </div>
        </Flex>
      </Flex>
    </StyledModal>
  );
};

export default Modal;
