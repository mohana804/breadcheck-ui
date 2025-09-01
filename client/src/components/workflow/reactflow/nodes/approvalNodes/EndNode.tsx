'use client';
import { FC, useContext } from 'react';

import { DeleteOutlined, StopOutlined } from '@ant-design/icons';
import { Space } from 'antd';
import { Handle, NodeProps, Position } from 'reactflow';

// eslint-disable-next-line import/order
import { Text } from '@/components/custom/Typography';

import '../style.css';
import Card from '@/components/workflow/custom/Card';
import { ApprovalWorkflowContext } from '@/contexts/ApprovalWorkflowContext';
import useAppSelector from '@/hooks/useAppSelector';
import { WorkflowMode } from '@/types/workflow/workflow';

import Tag from '../../../custom/Tag';

const EndNode: FC<NodeProps> = ({ ...props }: any) => {
  const { handleDeleteNode, getStatusNode }: any = useContext(ApprovalWorkflowContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Handle type="target" position={Position.Left} id="no" />
      {workflowMode === WorkflowMode.EditMode && (
        <DeleteOutlined className="delete-node" onClick={() => handleDeleteNode(props.id)} />
      )}
      <Card
        className={`trigger-has-data ${workflowMode === WorkflowMode.HistoryMode && getStatusNode(props.id, true)}`}
      >
        <Space className="node__space-trigger">
          <Tag color="red" bordered={false} className="tag__icon">
            <StopOutlined />
          </Tag>
          <Space direction="vertical" style={{ gap: '0px' }}>
            <Text className="node-text">End</Text>
          </Space>
        </Space>
      </Card>
    </>
  );
};

export default EndNode;
