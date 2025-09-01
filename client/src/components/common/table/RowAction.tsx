'use client';

import React from 'react';

import {
  CloseOutlined,
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  FieldTimeOutlined,
  PlusOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { Flex, Tooltip } from 'antd';
import styled from 'styled-components';
import { v4 as uuidv4 } from 'uuid';

import Button from '@/components/custom/Button';
import { ActionHandlersType } from '@/types/table';

const StyledButton = styled(Button)`
  padding: 0 !important;
  width: 22px !important;
  height: 22px !important;
  min-width: 22px !important;

  .anticon {
    font-size: 14px !important;
  }
`;

type Props = ActionHandlersType & {
  id: string;
  data?: any;
};

const RowActions: React.FC<Props> = ({ ...props }) => {
  // const { token } = theme.useToken();
  const { id, data, onView, onCancel, onEdit, onDelete, onClone, onAdd, onConfigure, onCustom, customActions } = props;
  return (
    <Flex className="width-fit justify-center items-left h-full">
      {customActions?.(data).map(
        (action) =>
          !action.hide && (
            <Tooltip key={`custom-action-${uuidv4()}`} color="black" {...action.tooltipProps}>
              <StyledButton shape="circle" type="primary" {...action.buttonProps} />
            </Tooltip>
          )
      )}
      {onView && (
        <Tooltip color="black" title="View">
          <StyledButton shape="circle" icon={<EyeOutlined />} type="primary" onClick={() => onView(id)}></StyledButton>
        </Tooltip>
      )}
      {onCustom && (
        <Tooltip color="black" title="Configure">
          <StyledButton shape="circle" icon={<FieldTimeOutlined />} type="primary" onClick={() => onCustom(id)} />
        </Tooltip>
      )}
      {onAdd && (
        <Tooltip color="black" title="Add">
          <StyledButton shape="circle" icon={<PlusOutlined />} type="primary" onClick={() => onAdd(data)} />
        </Tooltip>
      )}
      {onConfigure && (
        <Tooltip color="black" title="Configure">
          <StyledButton shape="circle" icon={<SettingOutlined />} type="primary" onClick={() => onConfigure(data)} />
        </Tooltip>
      )}
      {onEdit && (
        <Tooltip color="black" title="Edit">
          <StyledButton shape="circle" icon={<EditOutlined />} type="primary" onClick={() => onEdit(id)}></StyledButton>
        </Tooltip>
      )}
      {onCancel && (
        <Tooltip color="black" title="Cancel">
          <StyledButton
            shape="circle"
            icon={<CloseOutlined />}
            type="primary"
            onClick={() => onCancel(id)}
          ></StyledButton>
        </Tooltip>
      )}
      {onClone && (
        <Tooltip color="black" title="Clone">
          <StyledButton
            shape="circle"
            icon={<CopyOutlined />}
            type="primary"
            onClick={() => onClone(id)}
          ></StyledButton>
        </Tooltip>
      )}
      {onDelete && (
        <Tooltip color="black" title="Delete">
          <StyledButton
            shape="circle"
            icon={<DeleteOutlined />}
            type="primary"
            onClick={() => onDelete(id)}
          ></StyledButton>
        </Tooltip>
      )}
    </Flex>
  );
};

export default RowActions;
