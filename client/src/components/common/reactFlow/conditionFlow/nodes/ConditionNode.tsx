import React from 'react';

import { DeleteOutlined, NodeIndexOutlined } from '@ant-design/icons';
import { Button, Flex, Tag, theme } from 'antd';
import { Handle, Node, Position } from 'reactflow';

import { Text } from '@/components/custom/Typography';

import { conditionFlow } from '../../constant';

const ConditionNode: React.FC<{ data: Node['data'] }> = ({ data }) => {
  const { token } = theme.useToken();
  return (
    <>
      <Flex
        className="p-3 gap-2 items-center rounded-lg relative"
        style={{ width: conditionFlow.conditionNodeWidth, background: token.colorBgBase }}
      >
        <Tag color="gold" className="absolute left-0 top-[-30px]">
          {data.isRootCondition ? 'IF' : 'ELSE IF'}
        </Tag>
        <Button
          type="text"
          className="absolute right-0 top-[-30px] delete-condition-button"
          icon={<DeleteOutlined />}
        />
        <Button
          className="border-none"
          style={{ background: token.orange2 }}
          icon={<NodeIndexOutlined style={{ color: token['orange-6'], fontSize: 18 }} />}
        />

        <Text level={2}>
          <Flex gap={4}>
            <span>{data.label.object}</span>
            <span style={{ color: token.orange6 }}>{data.label.operator}</span>
            <span style={{ color: token.colorPrimary }}>{data.label.value}</span>
          </Flex>
        </Text>
      </Flex>

      <Handle type="target" id="target-top" position={Position.Top} />
      <Handle type="target" id="target-left" position={Position.Left} />
      <Handle type="source" id="source-right" position={Position.Right} />
      <Handle type="source" id="source-bottom" position={Position.Bottom} />
    </>
  );
};

export default ConditionNode;
