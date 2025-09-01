'use client';
import { FC, useContext } from 'react';

import { DeleteOutlined, DownOutlined, UpOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { startCase } from 'lodash';
import { Handle, NodeProps, Position } from 'reactflow';

// eslint-disable-next-line import/order
import Tag from '../../custom/Tag';

import './style.css';
import { Text } from '@/components/custom/Typography';
import Card from '@/components/workflow/custom/Card';
import { ReactFlowCommonContext } from '@/contexts/ReactFlowCommonContext';
import { ThemeContext } from '@/contexts/ThemeContext';
import useAppSelector from '@/hooks/useAppSelector';
import { THEME } from '@/theme';
import { Mode } from '@/types/modal';
import { PriceProfileMode } from '@/types/setup';
import { WorkflowMode } from '@/types/workflow/workflow';

const PriceNode: FC<NodeProps> = ({ ...props }: any) => {
  const { theme: themeType } = useContext(ThemeContext);

  const textStyle = {
    color: (themeType === THEME.LIGHT ? '#00000073' : 'white') + ' !important'
  };
  const { setMode, setFormType, getIconNode, getScopeName, handleDeleteNode, nodes, swapUpOrDown }: any =
    useContext(ReactFlowCommonContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);
  const nodesLength = nodes.length;

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      {workflowMode === WorkflowMode.EditMode && (
        <>
          {nodesLength > 1 && props.data.sequence !== nodes.length - 2 && (
            <DownOutlined className="swap-down" onClick={() => swapUpOrDown(props, false)} />
          )}
          {props.data.sequence !== 0 && <UpOutlined className="swap-up" onClick={() => swapUpOrDown(props, true)} />}
          <DeleteOutlined className="delete-node" onClick={() => handleDeleteNode(props.id)} />
        </>
      )}
      <Card
        className={`condition-has-data`}
        onClick={() => {
          setMode(workflowMode === WorkflowMode.ViewMode ? Mode.View : Mode.Edit);
          setFormType(PriceProfileMode.PriceNode);
        }}
      >
        <Flex vertical className="node__space-container" gap={5}>
          <Flex gap={5} align="start">
            {getIconNode(props.data.pricePoint)}
            <Flex gap={5} vertical align="start">
              <Text className="node-text">{props.data.pricePoint}</Text>
              {props.data.pricingMethod || props.data.scope || props.data.scopeValue ? (
                <>
                  {props.data.pricingMethod && (
                    <Flex gap={5} align="start">
                      <Text className="node-description">Pricing Method</Text>
                      <Tag color="purple" className="tag__icon">
                        {startCase(props.data.pricingMethod)}
                      </Tag>
                    </Flex>
                  )}
                  {props.data.scope &&
                    props.data.scopeValue &&
                    getScopeName(props.data.scope, props.data.scopeValue) && (
                      <Flex gap={5} align="start">
                        <Text className="node-description">Value</Text>
                        <Tag color="purple" className="tag__icon">
                          {getScopeName(props.data.scope, props.data.scopeValue)}
                        </Tag>
                      </Flex>
                    )}
                </>
              ) : (
                <Text className="node-description" style={textStyle}>
                  Specifying Configuration....
                </Text>
              )}
            </Flex>
          </Flex>
        </Flex>
      </Card>
    </>
  );
};

export default PriceNode;
