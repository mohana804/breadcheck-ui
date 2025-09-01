'use client';

import React from 'react';

import { Flex } from 'antd';

import useDynamic from '@/hooks/useDynamic';

import { RowContainer } from './RowContainer';

const PreviewPage: React.FC = () => {
  const { rows } = useDynamic();

  return (
    <Flex vertical gap={16} className="w-full h-full">
      <Flex vertical>
        {rows.map((row: any, index: number) => (
          <RowContainer key={row.id} row={row} index={index} />
        ))}
      </Flex>
    </Flex>
  );
};

export default PreviewPage;
