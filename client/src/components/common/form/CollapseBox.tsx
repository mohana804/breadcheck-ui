import React, { useState } from 'react';

import { RightOutlined } from '@ant-design/icons';
import { Button, Flex, GlobalToken, Skeleton, theme } from 'antd';

import { Title, Text } from '@/components/custom/Typography';

const CollapseBox: React.FC<{
  id?: string;
  borderPosition?: 'borderLeft' | 'borderTop' | 'borderRight' | 'borderBottom';
  className?: string;
  children: React.ReactNode;
  color?: keyof GlobalToken;
  colorBg?: keyof GlobalToken;
  colorBackground?: keyof GlobalToken;
  text?: React.ReactNode | string;
  textLevel?: 1 | 2 | 3 | 4;
  title?: React.ReactNode | string;
  titleLevel?: 1 | 2 | 3 | 4 | 5;
  shadow?: boolean;
  showOnLeft?: boolean;
  defaultValue?: boolean;
  icon?: React.ReactNode;
  noBorder?: boolean;
  noBorderBox?: boolean;
  primaryBtn?: React.ReactNode;
  isPriceRecipe?: boolean;
  description?: React.ReactNode;
  titleIcon?: React.ReactNode;
  skeleton?: boolean;
  disabled?: boolean;
}> = ({
  id,
  className,
  children,
  color,
  colorBg,
  colorBackground,
  title,
  shadow,
  showOnLeft,
  defaultValue = true,
  icon,
  skeleton,
  titleLevel,
  noBorder,
  noBorderBox,
  primaryBtn,
  description,
  titleIcon,
  borderPosition,
  disabled
}) => {
  const { token } = theme.useToken();
  const [expand, setExpand] = useState(defaultValue);

  const textColor = color ? (token[color] as string) : '';
  const bgColor = colorBg ? (token[colorBg] as string) : '';
  const backgroundColor = colorBackground ? (token[colorBackground] as string) : token.colorBgBase;

  const onToggle = () => {
    if (!disabled) {
      setExpand((prev) => !prev);
    }
  };
  return (
    <div
      id={id}
      className={`${expand ? 'h-full' : ''} rounded-lg ${noBorderBox ? 'p-1' : 'p-4'} ${shadow ? 'shadow-md' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      style={{
        border: noBorderBox ? 'unset' : `1px solid ${token.colorBorder}`,
        [borderPosition ?? 'borderLeft']: noBorderBox
          ? 'unset'
          : color && !noBorder
            ? `8px solid ${textColor}`
            : `1px solid ${token.colorBorder}`,
        background: backgroundColor
      }}
    >
      <Flex
        className={'justify-between items-center w-full mb-4' + (!primaryBtn && !disabled && ' cursor-pointer')}
        onClick={() => !primaryBtn && onToggle()}
      >
        <Flex className="w-full items-center">
          {showOnLeft && (
            <Button
              shape="circle"
              type="text"
              icon={<RightOutlined rotate={expand ? 90 : 0} />}
              style={{ background: bgColor, color: textColor }}
              onClick={() => primaryBtn && onToggle()}
            />
          )}
          <div>
            <Flex className="gap-2" style={{ color: textColor }}>
              {titleIcon}
              <Title level={titleLevel} className="w-full text-inherit">
                {title}
              </Title>
            </Flex>
            {description && (
              <Text level={1} style={{ color: token.colorTextDescription }}>
                {description}
              </Text>
            )}
          </div>
        </Flex>
        <Flex className="items-center">
          {icon}
          {!showOnLeft && (
            <Button
              shape="circle"
              type="text"
              icon={<RightOutlined rotate={expand ? 90 : 0} />}
              style={{ background: bgColor, color: textColor }}
              onClick={() => primaryBtn && setExpand((prev) => !prev)}
            />
          )}
          {primaryBtn}
        </Flex>
      </Flex>
      <div
        style={{
          height: expand ? 'calc(100% - 44px)' : 0,
          maxHeight: expand ? 9999 : 0,
          overflow: expand ? 'auto' : 'hidden'
        }}
      >
        {skeleton && (
          <Flex gap={8} vertical>
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton.Button key={`skeleton-${i}`} active block />
            ))}
          </Flex>
        )}
        {!skeleton && children}
      </div>
    </div>
  );
};

export default CollapseBox;
