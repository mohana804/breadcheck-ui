'use client';
import React from 'react';

import { Flex, GlobalToken, theme } from 'antd';

import { mapEntityColors, mapEntityIcon } from '@/helpers/common/icon';

const WorkshopTag: React.FC<{ type: string; size?: number }> = ({ type, size }) => {
  const { token } = theme.useToken();

  const icon = mapEntityIcon({ entity: type, size: size || 32, token });
  const mapColors = mapEntityColors(type);

  return (
    <>
      <Flex className="items-center icon-workshop">
        <Flex
          style={{
            background: token[mapColors.bg as keyof GlobalToken] as string
          }}
          className="w-12 h-12 gap-2 items-center justify-center rounded-lg cursor-pointer"
        >
          {icon}
        </Flex>
      </Flex>
    </>
  );
};

export default WorkshopTag;
