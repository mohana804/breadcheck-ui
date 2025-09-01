import React from 'react';

import { SelectProps, Select as AntSelect } from 'antd';
import styled from 'styled-components';

import { inputDefaultShadow, inputErrorShadow, inputPrimaryShadow, inputWarningShadow } from '../../theme/shadows';

const StyledSelect = styled(AntSelect)`
  width: 100%;

  .ant-select-selector {
    border-color: transparent !important;
    box-shadow: ${inputDefaultShadow} !important;
    &:hover,
    &:has(input:focus) {
      box-shadow: ${inputPrimaryShadow} !important;
    }
  }

  &.ant-select-status-warning > .ant-select-selector {
    box-shadow: ${inputWarningShadow} !important;
  }
  &.ant-select-status-error > .ant-select-selector {
    box-shadow: ${inputErrorShadow} !important;
    &:hover,
    &:has(input:focus) {
      box-shadow: ${inputErrorShadow} !important;
    }
  }

  &.ant-select-multiple.ant-select-lg > .ant-select-selector {
    height: 40px;
  }
`;

const Select: React.FC<SelectProps & { disableSortOptions?: boolean }> = ({ disableSortOptions, ...props }) => {
  return (
    <StyledSelect
      size="large"
      placeholder="Please select"
      {...props}
      className={`${props.status} ${props.className}`}
      filterSort={
        disableSortOptions
          ? undefined
          : (optionA, optionB) =>
              ((optionA?.label as string) ?? '')
                .toLowerCase()
                .localeCompare(((optionB?.label as string) ?? '').toLowerCase())
      }
    />
  );
};

export default Select;
