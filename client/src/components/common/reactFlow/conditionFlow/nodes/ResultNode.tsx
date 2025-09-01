import React from 'react';

import { RocketOutlined } from '@ant-design/icons';
import { Button, Flex, Tag, theme } from 'antd';
import { Handle, Position, Node } from 'reactflow';

import { conditionFlow } from '../../constant';

const ResultNode: React.FC<{ data: Node['data'] }> = ({ data }) => {
  const { token } = theme.useToken();
  return (
    <>
      <Flex
        className="p-3 gap-2 items-center rounded-lg relative"
        style={{ width: data.width || conditionFlow.conditionNodeWidth, background: token.colorBgBase }}
      >
        <Tag color="blue" className="absolute left-0 top-[-30px]">
          Action
        </Tag>
        <Button
          className="border-none bg-blue-100"
          icon={<RocketOutlined className="text-primary-dark" style={{ fontSize: 18 }} />}
        />
        {data.label}
        {data.content}
      </Flex>

      <Handle type="target" position={data.horizontal ? Position.Left : Position.Top} />
      <Handle type="source" position={data.horizontal ? Position.Right : Position.Bottom} />
    </>
  );
};

export default ResultNode;
