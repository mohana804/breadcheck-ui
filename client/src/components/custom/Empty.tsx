import React from 'react';

import { Empty as AntEmpty, EmptyProps, Flex } from 'antd';

type Props = EmptyProps & {
  children?: React.ReactNode;
  type?: 'colorful' | 'simple' | 'basic' | 'customize' | 'illustration';
};

const Empty: React.FC<Props> = ({ children, type = 'colorful', ...props }) => {
  return (
    <Flex className="size-full items-center justify-center">
      <AntEmpty
        {...props}
        image={type ? (type === 'simple' ? AntEmpty.PRESENTED_IMAGE_SIMPLE : `/icons/no-data--${type}.svg`) : undefined}
      >
        {children}
      </AntEmpty>
    </Flex>
  );
};

export default Empty;
