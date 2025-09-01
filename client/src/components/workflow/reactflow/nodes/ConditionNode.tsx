'use client';
import { FC, useContext } from 'react';

import { DeleteOutlined, NodeIndexOutlined, RetweetOutlined, RocketOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { Handle, NodeProps, Position } from 'reactflow';

import { Text } from '@/components/custom/Typography';
import Card from '@/components/workflow/custom/Card';
import { ReactFlowContext } from '@/contexts/ReactFlowContext';
import { ThemeContext } from '@/contexts/ThemeContext';
import useAppSelector from '@/hooks/useAppSelector';
import { THEME } from '@/theme';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

import Tag from '../../custom/Tag';
import TagComponent from '../../tag/Tag';

import './style.css';

const ConditionNode: FC<NodeProps> = ({ ...props }: any) => {
  const { data } = props;
  const { setMode, setFormType, handleDeleteNode, getStatusNode, getStatusTag }: any = useContext(ReactFlowContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const { theme: themeType } = useContext(ThemeContext);

  const filteredNodes = data.nodes
    ?.filter((i: any) => i.data.typeNode !== 'add-new-node')
    .sort((a: any, b: any) => a?.data?.order - b?.data?.order);

  const checkCondition = () => {
    const exists = filteredNodes?.[0];
    const typeNode = exists?.data?.typeNode;

    switch (typeNode) {
      case 'ConditionSetup':
        return (
          exists?.data.expressionType &&
          exists?.data.expression &&
          exists?.data.condition &&
          exists?.data.comparisonValue
        );
      default:
        return false;
    }
  };

  const hasActionData = () => {
    return data.typeNode === 'Action' && data.actionType !== undefined && data.fields.length > 0;
  };

  const hasIfData = () => {
    return data.typeNode === 'If' && data.formulaItems?.length > 0;
  };

  const hasLoopData = () => {
    return data.typeNode === 'Loop' && !!data.inputList;
  };

  const getTag = (label: string) => {
    switch (label) {
      case 'IF':
        return (
          <Tag color="gold" className="trigger-title">
            {label}
          </Tag>
        );
      case 'Action':
        return (
          <Tag color="purple" className="trigger-title">
            {label}
          </Tag>
        );
      case 'Loop':
        return (
          <Tag color="cyan" className="trigger-title">
            {label}
          </Tag>
        );
    }
  };

  const getIcon = (label: string) => {
    switch (label) {
      case 'IF':
        return (
          <Tag color="volcano" bordered={false} className="tag__icon">
            <NodeIndexOutlined style={{ fontSize: '16px' }} />
          </Tag>
        );
      case 'Action':
        return (
          <Tag color="purple" bordered={false} className="tag__icon">
            <RocketOutlined style={{ fontSize: '16px' }} />
          </Tag>
        );
      case 'Loop':
        return (
          <Tag color="cyan" bordered={false} className="tag__icon">
            <RetweetOutlined style={{ fontSize: '16px' }} />
          </Tag>
        );
    }
  };

  const textStyle = {
    color: (themeType === THEME.LIGHT ? '#00000073' : 'white') + ' !important'
  };

  return (
    <>
      {/* <ModalConfig
        isOpen={isOpenConfig}
        onCancel={onCancelConfig}
        currentNode={props}
      /> */}
      <Handle type="target" position={Position.Top} />
      <Handle type="target" position={Position.Left} id="no" />
      {data.isLoopAction && <Handle type="target" position={Position.Top} className="node__loop-handle" id="loop" />}
      <Flex gap={5} className="tag-name">
        {(checkCondition() || hasActionData() || hasIfData() || hasLoopData()) && getTag(props.data.label)}
        {workflowMode === WorkflowMode.HistoryMode && getStatusTag(getStatusNode(props.id))}
      </Flex>
      {workflowMode === WorkflowMode.EditMode && (
        <DeleteOutlined className="delete-node" onClick={() => handleDeleteNode(props.id)} />
      )}
      <Card
        className={`${checkCondition() || hasActionData() || hasIfData() ? ' condition-has-data' : hasLoopData() ? ' trigger-has-data' : ''} ${workflowMode === WorkflowMode.HistoryMode && getStatusNode(props.id, true)}`}
        onClick={() => {
          if (workflowMode === WorkflowMode.EditMode || workflowMode === WorkflowMode.HistoryMode) {
            setMode(Mode.Edit);
            switch (data.typeNode) {
              case 'If':
                setFormType(WorkflowMode.IfConfig);
                break;
              case 'Action':
                setFormType(WorkflowMode.ActionConfig);
                break;
              case 'Loop':
                setFormType(WorkflowMode.LoopConfig);
                break;
            }
          }
        }}
      >
        <Flex vertical className="node__space-container" gap={5}>
          <Flex gap={5} align="start">
            {getIcon(props.data.label)}
            <Flex gap={5} vertical>
              <Text className="node-text">{data.displayName ? data.displayName : data.typeNode + ' Statement'}</Text>
              {checkCondition() || hasActionData() || hasIfData() || hasLoopData() ? (
                <TagComponent data={props} />
              ) : (
                (data.typeNode === 'Action' && (
                  <Text className="node-description" style={textStyle}>
                    What The Action Will Do
                  </Text>
                )) ||
                (data.typeNode === 'If' && (
                  <Text className="node-description" style={textStyle}>
                    Specify Conditions...
                  </Text>
                ))
              )}
            </Flex>
          </Flex>
        </Flex>
      </Card>
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="no" />
    </>
  );
};

export default ConditionNode;
