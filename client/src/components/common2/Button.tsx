import React from 'react';

import { Button as AntdButton, ButtonProps as AntButtonProps } from 'antd';
import styled from 'styled-components';

const StyledButton = styled(AntdButton)`
  gap: 8px;
  //   color: ${(props) => props.theme.antd.colorText};
  height: 40px;
  border: 1px solid #cdcdcd;
  font-size: 16px;
  border-radius: 4px;
  padding-inline: 16px !important;

  &.ant-btn-icon-only {
    width: 40px;
  }

  //   &.primary {
  //     background: #b9ff6c;

  //     &:hover {
  //       background: #82b54a !important;
  //     }
  //   }

  &._text {
    border-color: transparent;
  }

  &._shadow {
    box-shadow: 0px 10px 20px 0px rgba(0, 0, 0, 0.06);
  }

  &._border {
    border-color: #161a26;
  }

  &._small {
    height: 32px;
    font-size: 14px;
    padding-inline: 12px !important;
    &.ant-btn-icon-only {
      width: 32px;
    }
  }

  &._fill {
    background: ${(props) => props.theme.antd.colorFill} !important;
    border-color: ${(props) => props.theme.antd.colorFill} !important;
  }
  &._fill:hover {
    background: ${(props) => props.theme.antd.colorTextSecondary} !important;
    border-color: ${(props) => props.theme.antd.colorTextSecondary} !important;
  }

  &._disabled {
    background: ${(props) => props.theme.antd.colorBgContainerDisabled};
    border-color: ${(props) => props.theme.antd.colorBorder};
  }
`;

export type ButtonRef = {
  setLoading: (loading: boolean) => void; // eslint-disable-line
  buttonElement: HTMLButtonElement | null;
};

export type ButtonProps = {
  border?: boolean;
  shadow?: boolean;
  rounded?: boolean;
  fill?: boolean;
} & AntButtonProps;

export const Button = React.forwardRef<ButtonRef, ButtonProps>(
  ({ children, border, shadow, rounded, loading: loadingProp, ...props }, ref) => {
    const [loading, setLoading] = React.useState<boolean>(false);

    const buttonRef = React.useRef<HTMLButtonElement>(null);

    React.useImperativeHandle(ref, () => ({
      setLoading,
      buttonElement: buttonRef.current
    }));

    const className = React.useMemo(() => {
      const classNames = [];
      if (border) classNames.push('_border');
      if (rounded) classNames.push('rounded-full');
      if (shadow) classNames.push('_shadow');
      if (props.type === 'primary') classNames.push('primary');
      if (props.type === 'text') classNames.push('_text');
      if (props.size === 'small') classNames.push('_small');
      if (props.fill) classNames.push('_fill');
      if (props.disabled) classNames.push('_disabled');
      if (props.className) classNames.push(props.className);
      return classNames.join(' ');
    }, [border, rounded, shadow, props]);

    return (
      <StyledButton {...props} ref={buttonRef} loading={loadingProp ?? loading} className={className}>
        {children}
      </StyledButton>
    );
  }
);

Button.displayName = 'Button';
