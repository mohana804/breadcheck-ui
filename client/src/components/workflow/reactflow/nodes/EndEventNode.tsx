'use client';
import { FC, useContext } from 'react';

import { DeleteOutlined, StopOutlined } from '@ant-design/icons';
import { Flex, Space } from 'antd';
import { Handle, NodeProps, Position } from 'reactflow';

// eslint-disable-next-line import/order
import { Text } from '@/components/custom/Typography';

import './style.css';
import Card from '@/components/workflow/custom/Card';
import { ReactFlowContext } from '@/contexts/ReactFlowContext';
import useAppSelector from '@/hooks/useAppSelector';
import { WorkflowMode } from '@/types/workflow/workflow';

import Tag from '../../custom/Tag';

const EndEventNode: FC<NodeProps> = ({ ...props }: any) => {
  const { handleDeleteNode, event, getStatusNode, getStatusTag }: any = useContext(ReactFlowContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Handle type="target" position={Position.Left} id="no" />
      {workflowMode === WorkflowMode.EditMode && (
        <DeleteOutlined className="delete-node" onClick={() => handleDeleteNode(props.id)} />
      )}
      <Flex className="tag-name trigger-title" gap={5}>
        <StopOutlined size={16} />
        <Tag>End</Tag>
        {workflowMode === WorkflowMode.HistoryMode && getStatusTag(getStatusNode(props.id))}
      </Flex>
      <Card
        className={`trigger-has-data ${workflowMode === WorkflowMode.HistoryMode && getStatusNode(props.id, true)}`}
      >
        <Space className="node__space-trigger">
          <Tag color="red" bordered={false} className="tag__icon">
            <StopOutlined />
          </Tag>
          <Space direction="vertical" style={{ gap: '0px' }}>
            <Text className="node-text">End</Text>
            <Text className="node-description">{event}</Text>
          </Space>
        </Space>
      </Card>
    </>
  );
};

export default EndEventNode;
