import React from 'react';

import { Checkbox as AntCheckbox } from 'antd';
import { CheckboxProps } from 'antd/es/checkbox';
import styled from 'styled-components';

const StyledCheckBox = styled(AntCheckbox)`
  .ant-checkbox {
    border: 4px solid transparent;
  }

  .ant-checkbox:active {
    border-color: ${(props) => props.theme.antd.colorPrimaryBorder};
  }

  & > span:nth-child(2) {
    width: calc(100% - 24px);
    padding-right: 0 !important;
  }
`;

const Checkbox: React.FC<CheckboxProps> = ({ ...props }) => {
  return <StyledCheckBox {...props} />;
};

export default Checkbox;
