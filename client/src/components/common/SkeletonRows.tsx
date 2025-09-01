import React from 'react';

import { Flex, Skeleton } from 'antd';

const SkeletonRows: React.FC<{ num?: number }> = ({ num }) => {
  return (
    <Flex gap={8} vertical>
      {Array.from({ length: num ?? 5 }).map((_, i) => (
        <Skeleton.Button key={`skeleton-${i}`} active block />
      ))}
    </Flex>
  );
};

export default SkeletonRows;
