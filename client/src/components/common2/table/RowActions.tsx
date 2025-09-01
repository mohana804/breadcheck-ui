/* eslint-disable no-unused-vars */
import React from 'react';

import { CopyOutlined, DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons';
import { Flex, Tooltip, TooltipProps } from 'antd';
import { startCase } from 'lodash';
import styled from 'styled-components';

import { Button, ButtonProps } from '../Button';
import { addKeyForComponents } from '../helper';

type CommonActions = 'add' | 'edit' | 'delete' | 'view' | 'clone';

type CommonActionsObject = Record<CommonActions, (cb: (data: any) => void) => React.ReactNode> & {
  custom: (params: {
    action: string;
    icon: React.ReactNode;
    cb?: (data: any) => void;
    tooltipProps?: TooltipProps;
  }) => React.ReactNode;
};

export type RowActionsProps = {
  data: any;
  actions: (commonAction: CommonActionsObject, data: any) => React.ReactNode[];
};
export const RowActions: React.FC<RowActionsProps> = ({ data, actions }) => {
  // DEFINE COMPONENTS
  const commonProps = (cb?: (data: any) => void): ButtonProps => ({
    type: 'primary',
    shape: 'circle',
    onClick: () => cb?.(data)
  });

  const renderCommonAction = (
    action: string,
    icon: React.ReactNode,
    cb?: (data: any) => void,
    tooltipProps?: TooltipProps
  ) => {
    return (
      <Tooltip color="black" title={startCase(action)} {...tooltipProps}>
        <Button size="small" {...commonProps(cb)} icon={icon} />
      </Tooltip>
    );
  };

  const commonActions: CommonActionsObject = {
    add: (cb) => renderCommonAction('add', <PlusOutlined />, cb),
    edit: (cb) => renderCommonAction('edit', <EditOutlined />, cb),
    view: (cb) => renderCommonAction('view', <EyeOutlined />, cb),
    delete: (cb) => renderCommonAction('delete', <DeleteOutlined />, cb),
    clone: (cb) => renderCommonAction('clone', <CopyOutlined />, cb),
    custom: ({ action, icon, cb, tooltipProps }) => renderCommonAction(action, icon, cb, tooltipProps)
  };
  return (
    <Flex className="width-fit justify-right items-center h-full gap-1" onClick={(e) => e.stopPropagation()}>
      {addKeyForComponents(actions(commonActions, data), `row-action`)}
    </Flex>
  );
};
