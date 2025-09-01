import React from 'react';

import { Tag } from 'antd';

const tagColors = ['magenta', 'gold', 'purple', 'lime', 'blue', 'cyan', 'red'];

const HeaderRenderer: React.FC<{ index?: number; name: string; color?: string }> = ({ color, index, name }) => {
  return <Tag color={color ?? (index ? tagColors[index % tagColors.length] : undefined)}>{name}</Tag>;
};

export default HeaderRenderer;
