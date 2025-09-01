import React from 'react';

export type ISidebarItem = {
  id: string;
  labelName: string;
  href: string;
  iconName?: string;
  Icon?: React.FC<any>;
  img?: string;
  children?: ISidebarItem[];
  sequence?: number;
  type?: string;
};
