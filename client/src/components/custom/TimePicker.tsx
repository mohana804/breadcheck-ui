import React from 'react';

import { TimePicker as AntTimePicker } from 'antd';
import { RangePickerProps } from 'antd/es/date-picker';
import { PickerProps } from 'antd/es/date-picker/generatePicker';
import styled from 'styled-components';

import { inputDefaultShadow, inputErrorShadow, inputPrimaryShadow, inputWarningShadow } from '../../theme/shadows';

const style = ` 
  border-block: 1px solid transparent !important;
  box-shadow: ${inputDefaultShadow};

  &:hover,
  &:focus {
    box-shadow: ${inputPrimaryShadow} !important;
  }

  &.warning,
  &.warning:hover, 
  &.warning:has(input:focus) {
    box-shadow: ${inputWarningShadow} !important;
  }

  &.error,
  &.error:hover, 
  &.error:has(input:focus) {
    box-shadow: ${inputErrorShadow} !important;
  }`;

const StyledTimePicker = styled(AntTimePicker)`
  ${style}
`;

const StyledDateRangePicker = styled(AntTimePicker.RangePicker)`
  ${style}
`;

const TimePicker: React.FC<PickerProps> = ({ ...props }) => {
  return <StyledTimePicker {...props} className={`${props.status}`} />;
};

export const TimeRangePicker: React.FC<RangePickerProps> = ({ ...props }) => {
  return <StyledDateRangePicker {...props} className={`${props.status}`} />;
};

export default TimePicker;
