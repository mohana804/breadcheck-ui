import React, { CSSProperties, forwardRef } from 'react';

import { Button } from 'antd';

export interface Props extends React.HTMLAttributes<HTMLButtonElement> {
  active?: {
    fill: string;
    background: string;
  };
  cursor?: CSSProperties['cursor'];
  onClick?: () => any;
}

// eslint-disable-next-line react/display-name
export const Action = forwardRef<HTMLButtonElement, Props>(
  // ({ active, className, cursor, style, onClick, ...props }, ref) => {
  ({ children, active, className, cursor, style, onClick }, ref) => {
    return (
      <Button
        type="text"
        ref={ref}
        // {...props}
        className={className}
        tabIndex={0}
        onClick={onClick}
        style={
          {
            ...style,
            cursor,
            '--fill': active?.fill,
            '--background': active?.background
          } as CSSProperties
        }
      >
        {children}
      </Button>
    );
  }
);
