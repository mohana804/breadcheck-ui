import React, { useState } from 'react';

import { DownOutlined } from '@ant-design/icons';
import { Dropdown, Flex, GlobalToken, Tooltip, theme } from 'antd';
import { camelCase, map, size, some } from 'lodash';
import Link from 'next/link';
import styled from 'styled-components';

import { mapEntityColors, mapEntityIcon } from '@/helpers/common/icon';
import { ISidebarItem } from '@/types/sidebar';

import { Text } from '../custom/Typography';

const StyledItem = styled(Link)<{ $active: boolean; $expand?: boolean }>`
  width: ${(props) => (props.$expand ? '200px' : '40px')};
  height: 40px;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  padding: 0 12px;
  transition: 0.3s;

  background: ${(props) => {
    if (props.$active) {
      return props.theme.antd.colorPrimary;
    } else return 'transparent';
  }};

  box-shadow: ${(props) =>
    props.$active &&
    `0px 9px 28px 8px rgba(0, 0, 0, 0.05), 0px 3px 6px -4px rgba(0, 0, 0, 0.12), 0px 6px 16px 0px rgba(0, 0, 0, 0.08)`};

  &:hover {
    ${(props) => {
      if (!props.$active)
        return `
        color: #000;
        background: ${props.theme.antd.colorPrimaryBgHover};
      `;
    }}
  }
`;

const SvgStyled = styled('div')<{ $active: boolean; $expand?: boolean; $src: string }>`
  width: 20px;
  height: 20px;
  // background-color: ${(props) => (props.$active ? '#fff' : props.theme.antd.colorPrimary)};
  mask: url(${(props) => props.$src}) no-repeat center / contain;
  -webkit-mask: url(${(props) => props.$src}) no-repeat center / contain;
`;

type Props = {
  data: ISidebarItem;
  expand: boolean;
  activeItem: string;
};
let count: number = 1;

const SidebarItem: React.FC<Props> = ({ activeItem, data, expand }) => {
  const { labelName, href, Icon, img, children, id } = data;
  const { token } = theme.useToken();
  const [expandItems, setExpandItems] = useState(false);

  const getCount = () => {
    if (count > 4) {
      return (count = 1);
    }
    return count++;
  };
  token.colorPrimaryBgHover;

  // console.log({img});
  const entityIcon = (item: ISidebarItem, mr = 0) => {
    let name = camelCase(item.id || item.labelName?.toLowerCase());
    let finalCount = null;
    if (!name.includes('Menu')) {
      // name += 'Menu';
      finalCount = getCount();
    }
    return mapEntityIcon({
      entity: name,
      size: 20,
      styles: { marginRight: mr, color: 'inherit' },
      ...(finalCount && { countGroups: finalCount })
    });
  };

  const isActiveItem = (href: string) => (href == '/dashboard' ? href == activeItem : activeItem.includes(href));

  return children ? (
    <Dropdown
      placement="bottomLeft"
      trigger={expand ? [] : ['hover']}
      overlayClassName={'[&_.ant-dropdown-menu-item]:p-0'}
      menu={{
        items: children.map((child) => ({
          key: child.href,
          label: (
            <StyledItem
              key={child.href}
              href={child.href}
              $active={isActiveItem(child.href)}
              className="sidebar-icon block w-full p-3"
            >
              <Flex className="items-center size-full gap-2">
                <span className="sidebar-icon">
                  {child?.Icon ? <child.Icon style={{ fontSize: '20px' }} /> : entityIcon(child)}
                </span>
                <Text style={{ color: isActiveItem(child.href) ? '#fff' : token.colorText }}>{child.labelName}</Text>
              </Flex>
            </StyledItem>
          )
        }))
      }}
    >
      <span>
        <StyledItem
          className="transition-all"
          prefetch
          href={href}
          $expand={expand}
          $active={some(children, (child) => isActiveItem(child.href))}
        >
          <Flex
            className="items-center size-full"
            justify={expand ? 'space-between' : 'center'}
            onClick={expand ? () => setExpandItems((prev) => !prev) : undefined}
          >
            <Flex className="items-center">
              <span className="sidebar-icon">{Icon ? <Icon style={{ fontSize: '20px' }} /> : entityIcon(data)}</span>
              {expand && (
                <Text
                  style={{
                    color: some(children, (child) => isActiveItem(child.href)) ? '#fff' : token.colorText,
                    marginLeft: 8
                  }}
                >
                  {labelName}
                </Text>
              )}
            </Flex>
            {expand && (
              <DownOutlined
                style={{
                  fontSize: '14px',
                  color: some(children, (child) => isActiveItem(child.href)) ? '#fff' : token.colorText
                }}
                rotate={expandItems ? 180 : 0}
              />
            )}
          </Flex>
        </StyledItem>

        {expand && (
          <Flex
            className="transition-all overflow-hidden mt-1 gap-1 flex-col"
            style={{ height: expandItems ? 44 * size(children) : 0 }}
          >
            {map(children, (child) => (
              <StyledItem prefetch href={child.href} $expand={true} $active={isActiveItem(child.href)}>
                <Flex className="items-center size-full pl-[28px] gap-2">
                  <span className="sidebar-icon">
                    {child?.Icon ? <child.Icon style={{ fontSize: '20px' }} /> : entityIcon(child)}
                  </span>
                  <Text style={{ color: isActiveItem(child.href) ? '#fff' : token.colorText }}>{child.labelName}</Text>
                </Flex>
              </StyledItem>
            ))}
          </Flex>
        )}
      </span>
    </Dropdown>
  ) : (
    <Tooltip color="black" title={labelName} placement="right">
      <StyledItem className="transition-all" prefetch href={href} $expand={expand} $active={isActiveItem(href)}>
        <Flex className="items-center size-full min-w-10 sidebar-icon" justify={expand ? 'flex-start' : 'center'}>
          {!img && (Icon ? <Icon style={{ fontSize: '20px' }} /> : entityIcon(data))}
          {img && (
            <SvgStyled
              $src={img}
              $expand={expand}
              $active={isActiveItem(href)}
              style={{
                backgroundColor: isActiveItem(href)
                  ? '#fff'
                  : (token[(mapEntityColors(id).color as keyof GlobalToken) ?? 'colorPrimary'] as string)
              }}
            />
          )}
          {expand && (
            <Text style={{ color: isActiveItem(href) ? '#fff' : token.colorText, marginLeft: 8 }}>{labelName}</Text>
          )}
        </Flex>
      </StyledItem>
    </Tooltip>
  );
};

export default SidebarItem;
