/* eslint-disable no-unused-vars */
import React from 'react';

import { Flex, theme, Tooltip } from 'antd';
import { indexOf, size } from 'lodash';
import styled from 'styled-components';

import { getInitialsString } from '@/utils/commonUtils';

const Arrow = styled('div')`
  margin: 0 14px 0 4px;
  flex: 1;
  position: relative;
  min-width: 14px;
  min-height: 2px;
  background: ${(props) => props.theme.antd.colorBorder};

  .triangle-right {
    position: absolute;
    top: 50%;
    right: -10px;
    transform: translateY(-50%);
    width: 0;
    height: 0;
    border-top: 5px solid transparent !important;
    border-bottom: 5px solid transparent !important;
    border-left: 10px solid ${(props) => props.theme.antd.colorBorder};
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

export type ProgressProps = React.HTMLAttributes<HTMLDivElement> & {
  items: { id: string; name: string }[];
  current: string;
  fullName?: boolean;
  onClickItem?: (id: string) => void;
};

const successColor = '#5A9F0D';
const successBgColor = '#82CE2F';
const defaultBgColor = '#B6DF89';
export const Progress: React.FC<ProgressProps> = ({ items, current, fullName, onClickItem }) => {
  const { token } = theme.useToken();

  const getStyle = (index: number) => {
    const itemsId = items.map((item) => item.id);
    const activeIndex = indexOf(itemsId, current);

    const check = index - activeIndex;
    if (check < 0)
      return { item: { color: 'white', background: successBgColor, borderColor: successColor }, arrow: {} };
    if (check === 0) return { item: { color: token.colorTextBase, background: defaultBgColor }, arrow: {} };
    if (check > 0)
      return {
        item: { color: token.colorTextBase, background: token.colorBorder },
        arrow: {}
      };

    return { item: {}, arrow: {} };
  };
  return (
    <Flex className={`size-full justify-start items-center overflow-y-auto`}>
      {items.map(({ id, name }, index) => (
        <React.Fragment key={id}>
          <div className="flex-1" style={{ display: index == 0 ? 'block' : 'none' }} />
          <Tooltip title={name}>
            <Flex
              style={getStyle(index).item}
              className="rounded-full items-center justify-center text-[14px] px-2 cursor-pointer"
              onClick={() => onClickItem?.(id)}
            >
              <div>{fullName ? name : getInitialsString(name)}</div>
            </Flex>
          </Tooltip>
          <Arrow style={{ ...getStyle(index).arrow, display: index + 1 < size(items) ? 'block' : 'none' }}>
            <span className="triangle-right" style={{ ...getStyle(index).arrow, background: 'none' }} />
          </Arrow>
          <div className="flex-1" style={{ display: index + 1 == size(items) ? 'block' : 'none' }} />
        </React.Fragment>
      ))}
    </Flex>
  );
};
