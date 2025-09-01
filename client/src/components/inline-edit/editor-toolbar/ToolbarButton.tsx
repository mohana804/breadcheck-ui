import React from 'react';

import { Tooltip } from 'antd';
import Image from 'next/image';
import styled from 'styled-components';

const StyledTooltip = styled(Tooltip)`
  .ant-tooltip-inner {
    background-color: ${({ theme }) => theme.antd.colorBgBase};
    color: ${({ theme }) => theme.colorText};
  }
`;

interface ToolbarButtonProps {
  title: string;
  icon: string;
  iconSize: number;
  isActive?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}

export const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  title,
  icon,
  iconSize,
  isActive = false,
  disabled = false,
  onClick,
  className = ''
}) => {
  return (
    <StyledTooltip title={title}>
      <button
        className={`menu-button ${isActive ? 'is-active' : ''} ${className}`}
        onClick={onClick}
        disabled={disabled}
      >
        <Image src={icon} alt={title} width={iconSize} height={iconSize} />
      </button>
    </StyledTooltip>
  );
};
