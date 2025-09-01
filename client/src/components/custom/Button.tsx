'use client';

import React, { ReactNode } from 'react';

import { Button as AntButton, ButtonProps } from 'antd';
import styled from 'styled-components';

import { THEME } from '@/theme';

const Wrapper = styled('div')`
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: 0.2s;
  border: 4px solid transparent;
`;

const StyledButton = styled(AntButton)`
  background: ${(props) => props.theme.mode === THEME.DARK && 'rgba(255, 255, 255, 0.15)'};
`;

const Button: React.FC<ButtonProps & { children?: ReactNode }> = ({ children, ...props }) => {
  // const buttonRef = useRef<HTMLDivElement>(null);

  // const showEffect = () => {
  //   clickBorderEffect(buttonRef, props.danger ? '#FFA6B2' : '#bbbbff');
  // };

  return (
    <Wrapper>
      <StyledButton {...props}>{children}</StyledButton>
    </Wrapper>
  );
};

export default Button;
