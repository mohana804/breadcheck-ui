import React from 'react';

import { RightOutlined } from '@ant-design/icons';
import { Flex, GlobalToken, theme } from 'antd';

import { Button } from './Button';
import { Text, Title } from '../custom/Typography';

export type CollapseProps = React.HTMLAttributes<HTMLDivElement> & {
  icon?: React.ReactNode;
  title: string;
  color?: string;
  tokenColorKey?: keyof GlobalToken;
  expand?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
  description?: React.ReactNode;
  borderPosition?: 'borderLeft' | 'borderTop' | 'borderRight' | 'borderBottom';
};
export const Collapse: React.FC<CollapseProps> = ({
  icon,
  color,
  tokenColorKey,
  title,
  expand,
  children,
  disabled,
  description,
  borderPosition,
  ...divAttrs
}) => {
  const { token } = theme.useToken();

  // STATES
  const [_expand, setExpand] = React.useState(expand ?? true);

  // QUERIES
  // EFFECTS
  // METHODS
  const getClassName = () => {
    const classNames: string[] = ['rounded-lg p-4 shadow-md'];
    if (disabled) classNames.push('opacity-50 cursor-not-allowed');
    return classNames.concat(divAttrs.className ?? []).join(' ');
  };

  const collapseColor = color ?? (tokenColorKey ? (token[tokenColorKey] as string) : undefined);
  return (
    <div
      {...divAttrs}
      className={getClassName()}
      style={{
        border: `1px solid ${token.colorBorder}`,
        ...(collapseColor ? { [borderPosition ?? 'borderLeft']: `8px solid ${collapseColor}` } : {})
      }}
    >
      {/* HEADER */}
      <Flex className="justify-between">
        <div>
          <Flex className="gap-2" style={{ color: collapseColor as string }}>
            {icon}
            <Title level={5} className="w-full text-inherit">
              {title}
            </Title>
          </Flex>
          {description && (
            <Text level={1} style={{ color: token.colorTextDescription }}>
              {description}
            </Text>
          )}
        </div>

        <Button
          type="text"
          shape="circle"
          icon={<RightOutlined rotate={_expand ? 90 : 0} />}
          style={{ color: collapseColor as string }}
          onClick={() => setExpand((prev) => !prev)}
        />
      </Flex>

      {/* CONTENT */}
      <div
        // style={{
        //   maxHeight: _expand ? '9999px' : '0px',
        //   transition: '0.3s ease-in-out'
        // }}
        className={_expand ? 'mt-4' : ''}
      >
        {_expand && children}
      </div>
    </div>
  );
};
