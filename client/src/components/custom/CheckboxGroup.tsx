import React from 'react';

import { Checkbox } from 'antd';
import { CheckboxGroupProps } from 'antd/es/checkbox';
import styled from 'styled-components';

const StyledCheckBoxGroup = styled(Checkbox.Group)`
  .ant-checkbox {
    border: 4px solid transparent;
  }

  .ant-checkbox:active {
    border-color: ${(props) => props.theme.antd.colorPrimaryBorder};
  }
`;

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({ ...props }) => {
  return <StyledCheckBoxGroup {...props} />;
};

export default CheckboxGroup;
