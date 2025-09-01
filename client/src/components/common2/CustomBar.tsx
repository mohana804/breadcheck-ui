/* eslint-disable no-unused-vars */
import React from 'react';

import { EditOutlined, EllipsisOutlined, FilterOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { Dropdown, DropDownProps, Flex, Popover, Tabs, TabsProps } from 'antd';

import { Button, ButtonProps } from './Button';
import { addKeyForComponents } from './helper';
import FilterForm from '../common/form/FilterForm';
import { SearchBox, SearchBoxProps } from '../custom/Input';

type ComponentPropsMap = {
  button: ButtonProps;
  edit: ButtonProps;
  primaryButton: ButtonProps;
  dropDown: DropDownProps;
  filter: { objectName: string; onFilter: (vals: Record<string, any>) => void; defaultValue?: Record<string, any> };
  reload: ButtonProps;
  search: SearchBoxProps;
  tabs: TabsProps;
  add: ButtonProps;
};

type commonComps = { [K in keyof ComponentPropsMap]: (props: ComponentPropsMap[K]) => React.ReactNode };

export type CustomBarProps = React.HTMLAttributes<HTMLDivElement> & {
  gap?: [number, number];
  height?: number;
  left?: (common: commonComps) => React.ReactNode[];
  right?: (common: commonComps) => React.ReactNode[];
};
const CustomBarComponent: React.FC<CustomBarProps> = React.memo(({ gap, height, left, right, ...props }) => {
  // DEFINE COMMON COMPONENTS
  const commonComps: commonComps = {
    tabs: (props) => <Tabs {...props} />,
    search: (props) => <SearchBox placeholder="Search..." {...props} />,
    reload: (props) => <Button size="small" icon={<ReloadOutlined />} {...props} />,
    button: (props) => <Button {...props} />,
    edit: (props) => <Button size="small" icon={<EditOutlined />} {...props} />,
    add: (props) => <Button size="small" icon={<PlusOutlined />} {...props} />,
    primaryButton: (props) => <Button size="small" {...props} type="primary" />,
    dropDown: (props) => (
      <Dropdown {...props}>{props.children ?? <Button size="small" icon={<EllipsisOutlined />} />}</Dropdown>
    ),
    filter: ({ objectName, defaultValue, onFilter }) => (
      <Popover
        arrow={false}
        content={<FilterForm objectName={objectName} onSearch={onFilter} defaultValue={defaultValue} />}
        trigger="click"
        placement="bottomRight"
      >
        <Button size="small" icon={<FilterOutlined />}>
          Filter
        </Button>
      </Popover>
    )
  };

  return (
    <Flex style={{ height }} {...props} className={`items-center justify-between ${props.className}`}>
      <span>
        <Flex className="items-center" gap={gap?.[0] || 4}>
          {addKeyForComponents(left?.(commonComps) ?? [], 'custom-bar-left-item')}
        </Flex>
      </span>
      <span>
        <Flex className="items-center" gap={gap?.[1] || 4}>
          {addKeyForComponents(right?.(commonComps) ?? [], 'custom-bar-right-item')}
        </Flex>
      </span>
    </Flex>
  );
});

CustomBarComponent.displayName = 'CustomBar';
export const CustomBar = React.memo(CustomBarComponent);
