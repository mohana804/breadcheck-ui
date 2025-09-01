import React from 'react';

import { CloseOutlined } from '@ant-design/icons';
import { notification } from 'antd';

import { HTTP_STAUTS_CODES } from '@/constants/app';
import { APIErrors } from '@/constants/enums';

export const dispatchResponseMessage = ({
  response,
  title = 'Alert',
  name,
  entity,
  type = 'save',
  successMessage,
  errorMessage,
  infoMessage,
  warningMessage,
  messageType = 'success',
  banner = false,
  showIcon = true,
  showCloseIcon = true
}: {
  response?: any;
  title?: string;
  name?: string;
  entity?: string;
  type?: 'save' | 'delete' | 'download';
  successMessage?: React.ReactNode;
  errorMessage?: React.ReactNode;
  infoMessage?: React.ReactNode;
  warningMessage?: React.ReactNode;
  messageType?: 'success' | 'error' | 'info' | 'warning';
  banner?: boolean;
  showIcon?: boolean;
  showCloseIcon?: boolean;
}) => {
  const getMessageContent = () => {
    if (messageType === 'info') {
      return (
        infoMessage || (
          <>
            {name && <b>{name}</b>} {name ? 'has' : 'have'} been informed!
          </>
        )
      );
    }

    if (messageType === 'warning') {
      return (
        warningMessage || (
          <>
            {name && <b>{name}</b>} {type.charAt(0).toUpperCase() + type.slice(1)} triggered a warning!
          </>
        )
      );
    }

    if (response?.data || response?.data?.statusCode === 200 || response?.data?.statusCode === 201) {
      messageType = 'success';
      return (
        successMessage || (
          <>
            {name ? <b>{name}</b> : <>Changes</>} {name ? 'has' : 'have'} been {type}d successfully!
          </>
        )
      );
    }
    messageType = 'error';
    return (
      errorMessage || (
        <>
          {name && <b>{name}</b>} {type.charAt(0).toUpperCase() + type.slice(1)} failed!
        </>
      )
    );
  };

  const getClassName = () =>
    `${title ? '' : 'without-title'} ${banner ? 'banner' : ''} ${!showIcon ? 'without-icon' : ''}`;

  const handleNotification = (type: 'success' | 'error' | 'info' | 'warning', message: React.ReactNode) => {
    const commonProps: any = {
      placement: 'top',
      className: getClassName(),
      message: entity || message,
      description: message ? message : undefined,
      icon: showIcon ? undefined : true,
      closeIcon: showCloseIcon ? <CloseOutlined /> : null,
      onClose: () => notification.destroy()
    };

    switch (type) {
      case 'success':
        notification.success(commonProps);
        return true;
      case 'error':
        notification.error(commonProps);
        return false;
      case 'info':
        notification.info(commonProps);
        return true;
      case 'warning':
        notification.warning(commonProps);
        return true;
      default:
        notification.success(commonProps);
        return true;
    }
  };

  const message = getMessageContent();
  return handleNotification(messageType, message);
};

export const hasNoAPIAccess = (error: any) =>
  error?.status === HTTP_STAUTS_CODES.INSUFFICIENT_ACCESS && error?.data?.code === APIErrors.noAccess;
