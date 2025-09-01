import React from 'react';

import { Segmented as AntSegmented, SegmentedProps } from 'antd';
import styled from 'styled-components';

import { inputDefaultShadow } from '@/theme/shadows';

const StyledSegmented = styled('div')`
  .ant-segmented {
    background-color: ${(props) => props.theme.antd?.colorPrimaryBg};
    box-shadow: ${inputDefaultShadow};
  }
  .ant-segmented-item-selected {
    background-color: ${(props) => props.theme.antd.colorPrimary};
    color: white;
  }
  .ant-segmented,
  .ant-segmented-thumb,
  .ant-segmented-item {
    border-radius: 9999px !important;
  }
`;

const Segmented: React.FC<SegmentedProps> = ({ ...props }) => {
  return (
    <StyledSegmented>
      <AntSegmented {...props} />
    </StyledSegmented>
  );
};

export default Segmented;
