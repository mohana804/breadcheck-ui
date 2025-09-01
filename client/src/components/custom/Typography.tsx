'use client';

import React from 'react';

import { Typography } from 'antd';
import { LinkProps } from 'antd/es/typography/Link';
import { TextProps } from 'antd/es/typography/Text';
import { TitleProps } from 'antd/es/typography/Title';
import styled from 'styled-components';

import { THEME } from '@/theme';

// Title Component_______________________________________________________________
export const Title: React.FC<TitleProps & { children: React.ReactNode }> = ({ children, style, ...props }) => {
  return (
    <Typography.Title
      style={{
        ...(props.level ? {} : { fontSize: '16px', lineHeight: '150%', fontWeight: 500 }),
        ...style
      }}
      {...props}
    >
      {children}
    </Typography.Title>
  );
};

// Text Component_______________________________________________________________
const StyledText = styled(Typography.Text)`
  color: ${(props) => (props.theme.mode === THEME.DARK ? 'white' : 'inherit')};

  &.strong {
    font-weight: 700;
  }

  &.level-1,
  &.code {
    font-size: 12px;
    line-height: 166.667%;
    // font-weight: 700;
  }
  &.level-2 {
    font-size: 14px;
    // line-height: 157.143%;
  }
  &.level-3 {
    font-size: 16px;
    line-height: 150%;
  }
  &.level-4 {
    font-size: 20px;
    line-height: 140%;
  }

  &.mark > mark {
    background-color: #ffd533;
  }

  &.wrap-text {
    white-space: normal;
    text-align: center;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &.node-description {
    font-size: 12px;
    font-weight: 400;
    color: ${(props) => (props.theme.mode === THEME.DARK ? 'white' : '#00000073')};
  }
`;

export const Text: React.FC<TextProps & { children: React.ReactNode; level?: 1 | 2 | 3 | 4; wrapText?: boolean }> = ({
  children,
  level,
  wrapText,
  strong,
  ...props
}) => {
  return (
    <StyledText
      {...props}
      className={`level-${level} ${props.mark && 'mark'} ${props.code && 'code'} ${wrapText && 'wrap-text'} ${strong && 'strong'} ${props.className}`}
    >
      {children}
    </StyledText>
  );
};

// Link Component_______________________________________________________________
export const Link: React.FC<LinkProps & { children: React.ReactNode }> = ({ children, ...props }) => {
  return <Typography.Link {...props}>{children}</Typography.Link>;
};
