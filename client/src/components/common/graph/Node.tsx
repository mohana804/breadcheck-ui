'use client';
import React, { useEffect } from 'react';

import { theme as AntTheme, Badge, Button, Checkbox, Flex, GlobalToken, Tooltip } from 'antd';
import { startCase } from 'lodash';
import { CustomNodeElementProps, TreeNodeDatum } from 'react-d3-tree';
import styled from 'styled-components';

import { Text, Title } from '@/components/custom/Typography';
import { mapEntityColors, mapEntityIcon } from '@/helpers/common/icon';
import useTheme from '@/hooks/useTheme';
import { THEME } from '@/theme';
import { GraphNodeData } from '@/types/graph';

const HoverNode = styled(Flex)<{ $border: string; $bg: string }>`
  &:hover {
    background: ${(props) => props.$bg} !important;
    border-color: ${(props) => props.$border} !important;
  }
`;

type Props = Omit<CustomNodeElementProps, 'nodeDatum'> & {
  nodeSize: {
    x: number;
    y: number;
  };
  orientation?: 'vertical' | 'horizontal';
  nodeDatum: GraphNodeData & TreeNodeDatum;
  setAllNodeHTMLElementIds: React.Dispatch<React.SetStateAction<string[]>>;
};
const nodeStyle: { [key: number]: any } = {
  1: {
    wrap: 'py-4',
    icon: 'w-12 h-12',
    title: 'flex-col items-center'
  },
  2: {
    wrap: 'py-4',
    icon: 'w-10 h-10'
  },
  3: {
    wrap: 'py-4',
    icon: 'w-10 h-10'
  }
};

const Node: React.FC<Props> = ({
  nodeDatum,
  orientation = 'horizontal',
  nodeSize,
  toggleNode,
  onNodeClick,
  setAllNodeHTMLElementIds
}) => {
  // console.log(nodeDatum.__rd3t);
  const { onSelectNode, selected, attributes, data, content, disableHover, __rd3t } = nodeDatum;
  const {
    entity,
    subName,
    level = 3,
    count,
    active,
    colorText,
    colorBg,
    colorBgHover,
    ribbon,
    ribbonColor
  } = attributes as any;
  const { token } = AntTheme.useToken();
  const { theme } = useTheme();
  const mapColors = mapEntityColors(entity);
  const textColor = token[(colorText || mapColors.color) as keyof GlobalToken] as string | undefined;
  const bgColor = token[(colorBg || mapColors.bg) as keyof GlobalToken] as string | undefined;
  const bgHover = token[(colorBgHover || mapColors.bgHover) as keyof GlobalToken] as string | undefined;
  const IconComponent = mapEntityIcon({
    entity: entity === 'product' ? data.data?.type : entity,
    size: level < 3 ? 24 : 20,
    color: level < 3 ? 'white' : textColor
  });

  const foreignObjectProps = {
    height: nodeSize.y,
    width: nodeSize.x,
    x: orientation === 'horizontal' ? -16 : -(nodeSize.x / 2),
    y: -(nodeSize.y / 2)
  };
  const colorBorder = theme == THEME.DARK ? token.colorPrimaryBg : 'white';

  useEffect(() => {
    setAllNodeHTMLElementIds((prev) => {
      // console.log(__rd3t.id, prev.includes(__rd3t.id) ? [...prev] : [...prev, __rd3t.id]);
      return prev.includes(__rd3t.id) ? [...prev] : [...prev, __rd3t.id];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [__rd3t]);

  return (
    <g>
      <foreignObject {...foreignObjectProps}>
        <Flex style={{ width: nodeSize.x, height: nodeSize.y }} className="items-center ">
          <div className="p-4 pr-5 w-full">
            <Badge.Ribbon text={ribbon} color={ribbonColor}>
              <HoverNode
                $bg={disableHover ? 'undefined' : bgHover || bgColor || 'white'}
                $border={textColor || 'white'}
                vertical
                className={`relative px-4 rounded-lg border-2 border-solid shadow-md gap-3 ${nodeStyle[level]?.wrap}`}
                style={{
                  background: active ? bgHover : level < 3 ? bgColor : token.colorWhite,
                  // background: 'transparent',
                  borderColor:
                    active !== undefined
                      ? active
                        ? textColor
                        : colorBorder
                      : __rd3t.collapsed
                        ? colorBorder
                        : textColor
                }}
                onClick={onNodeClick}
              >
                {(count || nodeDatum.children?.length) > 0 && (
                  <Flex
                    align="center"
                    justify="center"
                    style={{
                      background: textColor,
                      color: 'white',
                      border: '2px solid',
                      borderColor: colorBorder,
                      ...(orientation == 'horizontal' ? { right: 0, bottom: '50%' } : { bottom: 0, right: '50%' })
                    }}
                    className="absolute size-[30px] translate-x-1/2 translate-y-1/2 rounded-full"
                    onClick={(e) => {
                      toggleNode();
                      e.stopPropagation();
                    }}
                  >
                    {count || nodeDatum.children?.length}
                  </Flex>
                )}

                <Flex className={`gap-3 ${nodeStyle[level]?.title} pointer-events-auto`}>
                  <Flex align="center" justify="center">
                    <Button
                      icon={IconComponent}
                      className={`border-none ${nodeStyle[level]?.icon}`}
                      onClick={(e) => {
                        toggleNode();
                        e.stopPropagation();
                      }}
                      style={{ background: level < 3 ? textColor : bgColor }}
                    />
                  </Flex>
                  {onSelectNode && (
                    <Checkbox
                      defaultChecked={selected}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => onSelectNode(e.target.checked, nodeDatum)}
                    />
                  )}

                  <Tooltip color="black" title={`(${startCase(entity)}) ${nodeDatum.name}`}>
                    <Flex
                      vertical
                      justify="center"
                      align={level === 1 ? 'center' : 'flex-start'}
                      style={{ width: 'calc(100% - 44px - 12px)' }}
                    >
                      <Title ellipsis className={`overflow-hidden w-full ${level === 1 ? 'text-center' : ''}`}>
                        {nodeDatum?.name}
                      </Title>
                      {subName && (
                        <Text level={2} className="text-neutral-400 text-sm">
                          {subName}
                        </Text>
                      )}
                    </Flex>
                  </Tooltip>
                </Flex>

                {content}
              </HoverNode>
            </Badge.Ribbon>
          </div>
        </Flex>
      </foreignObject>
    </g>
  );
};

export default Node;
