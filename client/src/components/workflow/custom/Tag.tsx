'use client';

import React, { ReactNode } from 'react';

import { Tag as AntdTag, TagProps } from 'antd';
import styled from 'styled-components';

import { THEME } from '@/theme';

const StyledTag = styled(AntdTag)`
  background-color: ${(props) => !props.color && props.theme.mode === THEME.LIGHT && '#FFFFFF !important'};

  &.status {
    justify-content: center;
    align-items: center;
    text-align: center;
    width: fit-content;
    height: 24px;
    border-width: 3px;
  }

  &.completed {
    background-color: #f6ffed !important;
    border-color: #b7eb8f;
    color: #52c41a;
  }

  &.failed {
    background-color: #ffecee !important;
    border-color: #ffa6b2;
    color: #ff3d57;
  }

  &.running {
    background-color: #efefff !important;
    border-color: #bbbbff;
    color: #6161ff;
  }

  &.aborted {
    background-color: #fffae6 !important;
    border-color: #ffe78a;
    color: #ffca00;
  }

  &.canceled {
    background-color: #00000005 !important;
    border-color: #d9d9d9;
    color: #000000e0;
  }
`;

const Tag: React.FC<TagProps & { children?: ReactNode }> = ({ children, ...props }) => {
  return <StyledTag {...props}>{children}</StyledTag>;
};

export default Tag;
