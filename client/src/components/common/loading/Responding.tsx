import React from 'react';

import { Flex } from 'antd';
import styled, { keyframes } from 'styled-components';

const opacity = keyframes`
  0%, 100% { 
    opacity: 1;
    transform: scale(1);
  }
  50% { 
    opacity: 0.4; 
    transform: scale(0.8);
  }
`;

const Dot = styled('div')<{ $index: number }>`
  width: 10px;
  height: 10px;
  border-radius: 999999px;
  background: ${(props) => props.theme.antd.colorPrimary};
  animation: ${opacity} 1s ${(props) => props.$index * 0.3}s ease-in-out infinite;
`;

const Responding: React.FC = () => {
  return (
    <Flex gap={4} className="h-full items-center">
      <Dot $index={0} />
      <Dot $index={1} />
      <Dot $index={2} />
    </Flex>
  );
};

export default Responding;
