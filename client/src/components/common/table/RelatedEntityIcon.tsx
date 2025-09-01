'use client';
import React, { useContext } from 'react';

import { Flex, GlobalToken, theme } from 'antd';

import { ThemeContext } from '@/contexts/ThemeContext';
import { mapEntityColors, mapEntityIcon } from '@/helpers/common/icon';

import { Text } from '../../custom/Typography';

const RelatedEntityIcon: React.FC<{
  name: any;
  type?: any;
  size?: number;
  padding?: string;
  tagIcon?: boolean;
}> = ({ name, type = undefined, tagIcon = false, size, padding = 'px-2 py-2' }) => {
  const { token }: any = theme.useToken();
  const { theme: currentTheme } = useContext(ThemeContext);

  const icon = mapEntityIcon({ entity: name, size: size ?? 20, token });

  const generateEntityIcon = (entityType: any) => {
    const icon = mapEntityIcon({ entity: entityType, size: size ?? 20, token, theme: currentTheme });
    const mapColors = mapEntityColors(entityType);
    return (
      <Flex
        style={{ background: token[(mapColors.bg as keyof GlobalToken) ?? 'orange'] as string }}
        className={'max-w-max gap-2 rounded-lg ' + padding}
      >
        {icon}
      </Flex>
    );
  };

  return (
    <Flex className="size-full items-center">
      {tagIcon ? (
        <Flex className="max-w-full gap-2 px-[7px] rounded cursor-pointer capitalize items-center">
          {generateEntityIcon(type)}
          <Text ellipsis level={2}>
            {name}
          </Text>
        </Flex>
      ) : (
        <Flex className="max-w-full gap-2 px-[7px] rounded cursor-pointer capitalize">
          {icon}
          <Text ellipsis level={1}>
            {name}
          </Text>
        </Flex>
      )}
    </Flex>
  );
};

export default RelatedEntityIcon;
