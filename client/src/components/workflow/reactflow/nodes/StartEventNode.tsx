'use client';
import { FC, useContext, useEffect } from 'react';

import { PlayCircleOutlined } from '@ant-design/icons';
import { Flex, Image, Space } from 'antd';
import { Handle, NodeProps, Position } from 'reactflow';

// eslint-disable-next-line import/order
import { Text } from '@/components/custom/Typography';

import './style.css';
import Card from '@/components/workflow/custom/Card';
import { ReactFlowContext } from '@/contexts/ReactFlowContext';
import useAppSelector from '@/hooks/useAppSelector';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

import Tag from '../../custom/Tag';

const StartEventNode: FC<NodeProps> = ({ ...props }: any) => {
  const { data } = props;
  const { setMode, setFormType, setEvent, getStatusNode, getStatusTag }: any = useContext(ReactFlowContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const checkStartEventData = () => {
    return (
      data.typeNode === 'StartEvent' &&
      data.category !== undefined &&
      data.provider !== undefined &&
      data.eventTopic !== undefined
    );
  };

  useEffect(() => {
    setEvent(data.eventTopic);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return (
    <>
      {checkStartEventData() && (
        <Flex className="tag-name trigger-title" gap={5}>
          <PlayCircleOutlined size={16} />
          <Tag>Starting Point</Tag>
          {workflowMode === WorkflowMode.HistoryMode && getStatusTag(getStatusNode(props.id))}
        </Flex>
      )}
      <Card
        className={`${checkStartEventData() ? ' trigger-has-data' : ''} ${workflowMode === WorkflowMode.HistoryMode && getStatusNode(props.id, true)}`}
        onClick={() => {
          if (workflowMode === WorkflowMode.EditMode || workflowMode === WorkflowMode.HistoryMode) {
            setMode(Mode.Edit);
            setFormType(WorkflowMode.TriggerConfig);
          }
        }}
      >
        {!checkStartEventData() ? (
          <Text className="node-text">{props.data.label}</Text>
        ) : (
          <Space className="node__space-trigger">
            <Image alt="qworks" src={'/workflow/svg/qworks.svg'} className="image-app" />
            <Space direction="vertical" style={{ gap: '0px' }}>
              <Text className="node-text">{data.category}</Text>
              <Text className="node-description">{data.eventTopic}</Text>
            </Space>
          </Space>
        )}
      </Card>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
};

export default StartEventNode;
