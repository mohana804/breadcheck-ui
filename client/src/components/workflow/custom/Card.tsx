'use client';

import React, { ReactNode } from 'react';

import { Card as AntdCard, CardProps } from 'antd';
import styled from 'styled-components';

import { THEME } from '@/theme';

const StyledCard = styled(AntdCard)`
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  border-radius: 8px;
  width: 275px;
  height: 58px;
  font-size: 12px;
  padding: 10px;
  background-color: ${(props) => props.theme.mode === THEME.LIGHT && '#FFFFFF'};

  &.trigger-has-data {
    justify-content: left;
    min-height: 30px;
    text-align: left;
  }

  &.condition-has-data {
    min-height: 30px;
    height: fit-content;
  }

  &:hover {
    border-color: #6161ff;
  }

  &.action {
    width: 100%;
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

  &.aborted-node {
    border: 2px solid #ffe78a;
  }

  &.failed-node {
    border: 2px solid #ffa6b2;
  }
`;

const Card: React.FC<CardProps & { children?: ReactNode }> = ({ children, ...props }) => {
  return (
    <StyledCard bordered={false} {...props} bodyStyle={{ padding: '0px', width: '100%' }}>
      {children}
    </StyledCard>
  );
};

export default Card;
