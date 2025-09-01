'use client';
import { FC, useContext } from 'react';

import {
  DeleteOutlined,
  NodeIndexOutlined,
  PlusOutlined,
  RocketOutlined,
  StopOutlined,
  UserOutlined
} from '@ant-design/icons';
import { Dropdown, Flex, MenuProps } from 'antd';
import { Handle, NodeProps, Position } from 'reactflow';

import { Text } from '@/components/custom/Typography';
import { emptyCondition } from '@/components/setup/priceRecipe/helper';
import { ApprovalWorkflowContext } from '@/contexts/ApprovalWorkflowContext';
import { ThemeContext } from '@/contexts/ThemeContext';
import useAppSelector from '@/hooks/useAppSelector';
import { THEME } from '@/theme';
import { WorkflowMode } from '@/types/workflow/workflow';
import '../style.css';

import Tag from '../../../custom/Tag';

type MenuItem = Required<MenuProps>['items'][number];

const TaskGroup: FC<NodeProps> = (props: any) => {
  const { onAddNode, onNodesDelete }: any = useContext(ApprovalWorkflowContext);
  const { theme: currentTheme } = useContext(ThemeContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const initItems: MenuItem[] = [
    {
      key: 'userTask',
      icon: (
        <Tag color="volcano" bordered={false} className="tag__icon">
          <UserOutlined />
        </Tag>
      ),
      label: 'User Task',
      onClick: () =>
        onAddNode(
          {
            type: 'taskNode',
            config: {
              label: 'User Task',
              actionType: WorkflowMode.UserTask,
              userTaskAssignment: [{ assigneeType: null, assigneeId: null, conditions: [emptyCondition()] }]
            }
          },
          props
        )
    },
    {
      key: 'serviceTask',
      icon: (
        <Tag color="purple" bordered={false} className="tag__icon">
          <RocketOutlined />
        </Tag>
      ),
      label: 'Service Task',
      onClick: () =>
        onAddNode(
          {
            type: 'taskNode',
            config: { label: 'Service Task', actionType: WorkflowMode.ServiceTask, conditions: [emptyCondition()] }
          },
          props
        )
    },
    {
      key: 'conditionTask',
      icon: (
        <Tag color="purple" bordered={false} className="tag__icon">
          <NodeIndexOutlined />
        </Tag>
      ),
      label: 'Condition Task',
      onClick: () =>
        onAddNode(
          {
            type: 'taskNode',
            config: { label: 'Condition Task', actionType: WorkflowMode.ConditionTask, conditions: [emptyCondition()] }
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
      onAddNode(
        {
          id: 'end-node',
          type: 'endEvent',
          config: { label: 'End', actionType: 'endEvent' }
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

  const items: MenuItem[] = props.data.isDraft ? [...initItems, removeNode] : [...initItems, endNode];
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Handle type="target" position={Position.Left} id="no" />
      {workflowMode === WorkflowMode.EditMode ? (
        <Dropdown menu={{ items }} placement="bottomRight" trigger={['click']} className="node-group__container">
          <Flex style={{ color: '#6161FF' }} justify="center" align="middle" gap={5}>
            <PlusOutlined style={{ fontSize: '12px', color: currentTheme === THEME.DARK ? 'white' : 'inherit' }} />
            <Text level={1}>Add Task</Text>
          </Flex>
        </Dropdown>
      ) : (
        <Flex style={{ color: '#6161FF' }} justify="center" align="middle" gap={5}>
          <PlusOutlined style={{ fontSize: '12px', color: currentTheme === THEME.DARK ? 'white' : 'inherit' }} />
          <Text level={1}>Add Task</Text>
        </Flex>
      )}
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="no" />
    </>
  );
};

export default TaskGroup;
