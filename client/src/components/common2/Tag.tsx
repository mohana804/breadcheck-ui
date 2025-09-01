import React from 'react';

import { TagProps as AntTagProps, Tag as AntTag } from 'antd';
import styled from 'styled-components';

const StyledTag = styled(AntTag)`
  padding: 4px 8px;

  &.success {
    color: ${(props) => props.theme.antd.colorSuccessText};
    border-color: ${(props) => props.theme.antd.colorSuccessBg};
    background-color: ${(props) => props.theme.antd.colorSuccessBg};
  }

  &.error {
    color: ${(props) => props.theme.antd.colorErrorText};
    border-color: ${(props) => props.theme.antd.colorErrorBg};
    background-color: ${(props) => props.theme.antd.colorErrorBg};
  }
`;

export type TagColor = AntTagProps['color'] | 'success' | 'error';
export type TagProps = Omit<AntTagProps, 'color'> & {
  color?: TagColor;
};

export const Tag: React.FC<TagProps> = (props) => {
  const getClassName = () => {
    const classNames = [];

    classNames.push(props.color);
    classNames.push(props.className);
    return classNames.join(' ');
  };

  return <StyledTag {...props} className={getClassName()} />;
};
