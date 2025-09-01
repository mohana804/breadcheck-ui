import React from 'react';

import { theme, Flex } from 'antd';
import { Handle, Node, Position } from 'reactflow';

import { buttonHeight, buttonWidth } from '../constant';

export type FlowButtonNodeProps = Node['data'] & {
  icon: React.ReactNode;
  sourcePosition?: Position;
  targetPosition?: Position;
  width?: number;
};

const ButtonNode: React.FC<{ data: Node<FlowButtonNodeProps>['data'] }> = ({ data }) => {
  const { token } = theme.useToken();

  return (
    <>
      <Flex
        className="items-center justify-center gap-2 px-4 py-2 text-primary-light rounded-lg"
        style={{ width: data.width || buttonWidth, height: buttonHeight, background: token.colorBgBase }}
      >
        {data.label}
      </Flex>
      <Handle type="target" id="target-top" position={Position.Top} />
      <Handle type="target" id="target-left" position={Position.Left} />
      <Handle type="source" id="source-right" position={Position.Right} />
      <Handle type="source" id="source-bottom" position={Position.Bottom} />
    </>
  );
};

export default ButtonNode;
