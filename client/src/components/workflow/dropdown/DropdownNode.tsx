'use client';
import React from 'react';

import { EllipsisOutlined } from '@ant-design/icons';
import { Button, Dropdown } from 'antd';

type Props = {
  items: any;
};

export const DropdownNode: React.FC<Props> = ({ ...props }) => {
  const { items } = props;
  return (
    <Dropdown menu={{ items }} className="dropdown__edit-node" placement="bottomRight">
      <Button className="bg-transparent" icon={<EllipsisOutlined style={{ fontSize: '8px' }} />} />
    </Dropdown>
  );
};
