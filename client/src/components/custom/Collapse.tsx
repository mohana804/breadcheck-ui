import React from 'react';

import { CaretRightOutlined } from '@ant-design/icons';
import { Collapse as CollapseAntd } from 'antd';
import { CollapseProps } from 'antd/lib';
import styled from 'styled-components';

const StyledCollapse = styled(CollapseAntd)`
  .ant-collapse-header {
    padding: 0.5rem 0.25rem !important;
  }

  .ant-collapse-content-box {
    padding: 0 !important;
  }
`;

const CollapseCustom = styled(CollapseAntd)`
  .ant-collapse-item {
    border: ${(props) => `1px solid ${props.theme.antd.colorBorder}`};
    background: ${(props) => `1px solid ${props.theme.antd.colorBoxShadowInput}`};
    box-shadow: 0px 10px 20px 0px var(--Opacity-Black-opacity-6, rgba(0, 0, 0, 0.06));
    backdrop-filter: blur(5px);
    border-radius: 8px !important;
  }
  .ant-collapse-header {
    background: ${(props) => props.theme.antd.colorBgBase};
    align-items: center !important;
    border-radius: 8px !important;
    padding: 8px 16px !important;
  }
  .ant-collapse-content {
    background: ${(props) => props.theme.antd.colorBgBase};
  }
  .ant-collapse-expand-icon {
    padding-inline: unset !important;
    padding: 8px;
    border-radius: 100px;
    height: 36px !important;
    width: 36px !important;
    justify-content: center;
    background: ${(props) => props.theme.antd.colorPrimaryBg};
  }
  .icon svg {
    font-size: 16px;
    color: ${(props) => props.theme.antd.colorPrimary};
  }
`;

const Collapse: React.FC<CollapseProps & { isBoxStyle?: boolean }> = ({ isBoxStyle = false, ...props }) => {
  return isBoxStyle ? (
    <CollapseCustom
      expandIcon={({ isActive }: { isActive?: boolean }) => (
        <CaretRightOutlined className="icon" rotate={isActive ? 90 : 0} />
      )}
      {...props}
    />
  ) : (
    <StyledCollapse
      expandIcon={({ isActive }: { isActive?: boolean }) => (
        <CaretRightOutlined className="icon" rotate={isActive ? 90 : 0} />
      )}
      {...props}
    />
  );
};

export default Collapse;
