'use client';
import { FC, useContext } from 'react';

import { Image, Space } from 'antd';
import { Handle, NodeProps, Position } from 'reactflow';

import '../style.css';
import { Text } from '@/components/custom/Typography';
import Card from '@/components/workflow/custom/Card';
import { ApprovalWorkflowContext } from '@/contexts/ApprovalWorkflowContext';
import useAppSelector from '@/hooks/useAppSelector';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

const StartEvent: FC<NodeProps> = ({ ...props }: any) => {
  const { setMode, setFormType, getStatusNode }: any = useContext(ApprovalWorkflowContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  return (
    <>
      <Handle type="target" position={Position.Top} />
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
          <Image alt="qworks" src={'/workflow/svg/qworks.svg'} className="image-app" />
          <Space direction="vertical" style={{ gap: '0px' }}>
            <Text className="node-text">Start</Text>
          </Space>
        </Space>
      </Card>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
};

export default StartEvent;
