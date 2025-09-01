/* eslint-disable no-unused-vars */
import React from 'react';

import { CascaderProps, Cascader as AntCascader } from 'antd';
import styled from 'styled-components';

import { inputDefaultShadow, inputErrorShadow, inputPrimaryShadow, inputWarningShadow } from '../../theme/shadows';

const StyledCascader = styled(AntCascader)`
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

const Cascader: React.FC<CascaderProps> = ({ ...props }) => {
  // return <StyledCascader {...props} multiple className={`${props.status} ${props.className}`} />;
  return <></>;
};

export default Cascader;
