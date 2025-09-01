'use client';

import React, { ReactNode } from 'react';

import { Collapse as AntdCollapse, CollapseProps } from 'antd';
import styled from 'styled-components';

import { THEME } from '@/theme';

const StyledCollapse = styled(AntdCollapse)`
  .ant-collapse-content {
    background-color: ${(props) => props.theme.mode === THEME.LIGHT && '#FFFFFF'};
  }
`;

const Collapse: React.FC<CollapseProps & { children?: ReactNode }> = ({ children, ...props }) => {
  return <StyledCollapse {...props}>{children}</StyledCollapse>;
};

export default Collapse;
