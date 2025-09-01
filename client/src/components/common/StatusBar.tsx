import React from 'react';

import { Flex, theme, Tooltip } from 'antd';
import { camelCase, indexOf, map, size, startCase } from 'lodash';
import styled from 'styled-components';

import { getInitialsString } from '@/utils/commonUtils';

const Arrow = styled('div')<{ $direction: any }>`
  margin: ${(props: any) => (props.$direction === 'right' ? '0 14px 0 4px' : '0 auto 4px')};
  flex: 1;
  position: relative;
  min-width: ${(props: any) => (props.$direction === 'right' ? '14px' : '1px')};
  min-height: ${(props: any) => (props.$direction === 'down' ? '48px' : '1px')};

  .triangle-right {
    position: absolute;
    top: -5px;
    right: -10px;
    width: 0;
    height: 0;
    border-top: 5px solid transparent;
    border-bottom: 5px solid transparent;
    border-left: 10px solid black;
  }

  .triangle-down {
    position: absolute;
    bottom: 0;
    right: -4.5px;
    width: 0;
    height: 0;
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 10px solid black;
  }
`;

const StatusBar: React.FC<{
  statuses: any[];
  activeStatus?: string;
  currentActive?: boolean;
  isHorizontal?: boolean;
  defaultColor?: boolean;
  scrollToSection?: (sectionId: string) => void; // eslint-disable-line
}> = ({
  statuses,
  activeStatus,
  currentActive = false,
  isHorizontal = true,
  defaultColor = false,
  scrollToSection
}) => {
  const { token } = theme.useToken();
  const statuesCamelCase = map(statuses, (item: any) => item.content);

  const getStyle = (index: number): React.CSSProperties => {
    const activeIndex = indexOf(statuesCamelCase, activeStatus);
    if (!currentActive && index < activeIndex) {
      return {
        background: index < 0 ? 'transparent' : token.colorSuccess,
        // color: token.colorSuccess,
        color: 'white',
        borderLeftColor: isHorizontal ? token.colorSuccess : 'transparent',
        borderTopColor: !isHorizontal ? token.colorSuccess : 'transparent'
      };
    } else if (!currentActive && index === activeIndex) {
      return {
        background: token.colorPrimary,
        // color: token.colorPrimary,
        color: 'white',
        borderLeftColor: isHorizontal ? token.colorPrimary : 'transparent',
        borderTopColor: !isHorizontal ? token.colorPrimary : 'transparent'
      };
    } else if (currentActive && index === activeIndex) {
      return {
        background: token.colorPrimary,
        // color: token.colorPrimary,
        color: 'white',
        borderLeftColor: isHorizontal ? token.colorPrimary : 'transparent',
        borderTopColor: !isHorizontal ? token.colorPrimary : 'transparent'
      };
    } else {
      return {
        // background: defaultColor ? token.colorSuccess : index < size(statuses) ? token.colorFill : 'transparent',
        background: '#D9D9FF',
        color: defaultColor ? token.colorSuccess : 'black',
        borderLeftColor: isHorizontal ? (!defaultColor ? token.colorFill : 'transparent') : 'transparent',
        borderTopColor: !isHorizontal ? (!defaultColor ? token.colorFill : token.colorSuccess) : 'transparent'
      };
    }
  };

  return (
    <Flex className={`size-full ${isHorizontal ? 'flex-row' : 'flex-col'} justify-start items-center overflow-y-auto`}>
      {map(statuses, (stt: any, index) => (
        <>
          <div className="flex-1" style={{ display: index == 0 ? 'block' : 'none' }} />
          {/* <Flex key={stt} className="flex-col items-center gap-1">
            <Flex className="w-full items-center justify-center">
              <Flex
                className="items-center py-1 px-3 rounded-md opacity-65 min-w-max"
                style={getStyle(index)}
                onClick={() => scrollToSection?.(camelCase(stt.content))}
              >
                {stt?.icon && (
                  <Flex className="size-[28px] mx-2 text-sm rounded-full items-center justify-center bg-white text-inherit">
                    {stt.icon}
                  </Flex>
                )}
                <Text className="text-center text-xs text-white">{startCase(stt?.content)}</Text>
              </Flex>
            </Flex>
            {stt?.subContent}
          </Flex> */}
          <Tooltip title={startCase(stt.content)}>
            <Flex
              className="size-[26px] rounded-full items-center justify-center text-[14px]"
              style={getStyle(index)}
              onClick={() => scrollToSection?.(camelCase(stt.content))}
            >
              {getInitialsString(stt.content)}
            </Flex>
          </Tooltip>
          <Arrow
            $direction={isHorizontal ? 'right' : 'down'}
            style={{ ...getStyle(index), display: index + 1 < size(statuses) ? 'block' : 'none' }}
          >
            <span
              className={isHorizontal ? 'triangle-right' : 'triangle-down'}
              style={{ ...getStyle(index), background: 'none' }}
            />
          </Arrow>
          <div className="flex-1" style={{ display: index + 1 == size(statuses) ? 'block' : 'none' }} />
        </>
      ))}
    </Flex>
  );
};

export default StatusBar;
