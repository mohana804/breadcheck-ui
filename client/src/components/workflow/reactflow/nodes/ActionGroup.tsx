'use client';
import { FC, useContext } from 'react';

import {
  DeleteOutlined,
  NodeIndexOutlined,
  PlusOutlined,
  RetweetOutlined,
  RocketOutlined,
  StopOutlined
} from '@ant-design/icons';
import { Dropdown, Flex, MenuProps } from 'antd';
import { Handle, NodeProps, Position } from 'reactflow';

import './style.css';
import { Text } from '@/components/custom/Typography';
import { ReactFlowContext } from '@/contexts/ReactFlowContext';
import { ThemeContext } from '@/contexts/ThemeContext';
import useAppSelector from '@/hooks/useAppSelector';
import { THEME } from '@/theme';
import { WorkflowMode } from '@/types/workflow/workflow';

import Tag from '../../custom/Tag';

type MenuItem = Required<MenuProps>['items'][number];

const ActionGroup: FC<NodeProps> = (props: any) => {
  const { handleChangeActionId, onNodesDelete }: any = useContext(ReactFlowContext);
  const { theme: currentTheme } = useContext(ThemeContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const initItems: MenuItem[] = [
    {
      key: 'if',
      icon: (
        <Tag color="volcano" bordered={false} className="tag__icon">
          <NodeIndexOutlined />
        </Tag>
      ),
      label: 'IF',
      onClick: () =>
        handleChangeActionId(
          {
            id: 'action__condition',
            data: { typeNode: 'action__Condition', label: 'IF' }
          },
          props
        )
    },
    {
      key: 'action',
      icon: (
        <Tag color="purple" bordered={false} className="tag__icon">
          <RocketOutlined />
        </Tag>
      ),
      label: 'Action',
      onClick: () =>
        handleChangeActionId(
          {
            id: 'action__action',
            data: { typeNode: 'action__Action', label: 'Action' }
          },
          props
        )
    },
    {
      key: 'loop',
      label: 'Loop',
      icon: (
        <Tag color="cyan" bordered={false} className="tag__icon">
          <RetweetOutlined />
        </Tag>
      ),
      onClick: () =>
        handleChangeActionId(
          {
            id: 'action__loop',
            data: { typeNode: 'action__Loop', label: 'Loop' }
          },
          props
        )
    }
  ];

  const endNode: MenuItem = {
    key: 'end',
    label: 'End',
    icon: (
      <Tag color="error" bordered={false} className="tag__icon">
        <StopOutlined />
      </Tag>
    ),
    onClick: () =>
      handleChangeActionId(
        {
          id: 'action__endEvent',
          data: { typeNode: 'action__EndEvent', label: 'End' }
        },
        props
      )
  };

  const removeNode: MenuItem = {
    key: 'remove',
    label: 'Remove',
    icon: (
      <Tag color="error" bordered={false} className="tag__icon">
        <DeleteOutlined />
      </Tag>
    ),
    onClick: () => onNodesDelete([props])
  };

  const items: MenuItem[] =
    props.data.isActionDraft || props.data.isLoopAction ? [...initItems, removeNode] : [...initItems, endNode];
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Handle type="target" position={Position.Top} id="loop" />
      <Handle type="target" position={Position.Left} id="no" />
      {workflowMode === WorkflowMode.EditMode ? (
        <Dropdown menu={{ items }} placement="bottomRight" trigger={['click']} className="node-group__container">
          <Flex style={{ color: '#6161FF' }} justify="center" align="middle" gap={5}>
            <PlusOutlined style={{ fontSize: '12px', color: currentTheme === THEME.DARK ? 'white' : 'inherit' }} />
            <Text level={1}>Add Component</Text>
          </Flex>
        </Dropdown>
      ) : (
        <Flex style={{ color: '#6161FF' }} justify="center" align="middle" gap={5}>
          <PlusOutlined style={{ fontSize: '12px', color: currentTheme === THEME.DARK ? 'white' : 'inherit' }} />
          <Text level={1}>Add Component</Text>
        </Flex>
      )}
      <Handle type="source" position={Position.Bottom} />
      <Handle type="target" position={Position.Bottom} id="loop" />
      <Handle type="source" position={Position.Right} id="no" />
    </>
  );
};

export default ActionGroup;
