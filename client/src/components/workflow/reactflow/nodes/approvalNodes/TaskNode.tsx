'use client';
import { FC, useContext } from 'react';

import { DeleteOutlined, NodeIndexOutlined, RocketOutlined, UserOutlined } from '@ant-design/icons';
import { Space } from 'antd';
import { Handle, NodeProps, Position } from 'reactflow';

// eslint-disable-next-line import/order
import Tag from '../../../custom/Tag';
import { Text } from '@/components/custom/Typography';
import '../style.css';
import Card from '@/components/workflow/custom/Card';
import { ApprovalWorkflowContext } from '@/contexts/ApprovalWorkflowContext';
import useAppSelector from '@/hooks/useAppSelector';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

const TaskNode: FC<NodeProps> = ({ ...props }: any) => {
  const { setMode, setFormType, handleDeleteNode, getStatusNode }: any = useContext(ApprovalWorkflowContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const getIcon = (label: string) => {
    switch (label) {
      case WorkflowMode.UserTask:
        return (
          <Tag color="volcano" bordered={false} className="tag__icon">
            <UserOutlined style={{ fontSize: '16px' }} />
          </Tag>
        );
      case WorkflowMode.ServiceTask:
        return (
          <Tag color="purple" bordered={false} className="tag__icon">
            <RocketOutlined style={{ fontSize: '16px' }} />
          </Tag>
        );
      case WorkflowMode.ConditionTask:
        return (
          <Tag color="volcano" bordered={false} className="tag__icon">
            <NodeIndexOutlined style={{ fontSize: '16px' }} />
          </Tag>
        );
    }
  };

  const getDetail = (props: any) => {
    switch (props?.data?.actionType) {
      case WorkflowMode.UserTask:
      case WorkflowMode.ServiceTask:
      case WorkflowMode.ConditionTask:
        return (
          <>
            <Text className="node-text">{props.data?.displayName ?? props.data?.label}</Text>
          </>
        );
    }
  };

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Handle type="target" position={Position.Left} id="no" />
      {workflowMode === WorkflowMode.EditMode && (
        <DeleteOutlined className="delete-node" onClick={() => handleDeleteNode(props.id)} />
      )}
      <Card
        className={`trigger-has-data ${workflowMode === WorkflowMode.HistoryMode && getStatusNode(props.id, true)}`}
        onClick={() => {
          if (workflowMode === WorkflowMode.EditMode || workflowMode === WorkflowMode.HistoryMode) {
            setMode(Mode.Edit);
            setFormType(props.data?.actionType);
          }
        }}
      >
        <Space className="node__space-trigger">
          {getIcon(props.data?.actionType)}
          <Space direction="vertical" style={{ gap: '0px' }}>
            {getDetail(props)}
          </Space>
        </Space>
      </Card>
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="no" />
    </>
  );
};

export default TaskNode;
