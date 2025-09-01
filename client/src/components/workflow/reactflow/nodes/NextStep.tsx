'use client';
import { FC, useContext } from 'react';

import { RightOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { Handle, NodeProps, Position } from 'reactflow';

import './style.css';
import { Text } from '@/components/custom/Typography';
import { ThemeContext } from '@/contexts/ThemeContext';
import { THEME } from '@/theme';

// eslint-disable-next-line no-unused-vars
const NextStep: FC<NodeProps> = (props: any) => {
  const { theme: currentTheme } = useContext(ThemeContext);

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Flex className="min-w-32" style={{ color: '#6161FF' }} justify="center" align="middle" gap={5}>
        <RightOutlined style={{ fontSize: '12px', color: currentTheme === THEME.DARK ? 'white' : 'inherit' }} />
        <Text level={1}>Next Step</Text>
      </Flex>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
};

export default NextStep;
