import React from 'react';

import { DatePicker as AntDatePicker } from 'antd';
import { RangePickerProps } from 'antd/es/date-picker';
import { PickerProps } from 'antd/es/date-picker/generatePicker';
import styled from 'styled-components';

import { getDateFormatString } from '@/utils/dateUtils';

import { inputDefaultShadow, inputErrorShadow, inputPrimaryShadow, inputWarningShadow } from '../../theme/shadows';

const style = ` 
  border: none !important;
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

const StyledDatePicker = styled(AntDatePicker)`
  ${style}
  background: #FFFFFF26 !important;
`;

const StyledDateRangePicker = styled(AntDatePicker.RangePicker)`
  ${style}
  background: #FFFFFF26 !important;
`;

const DatePicker: React.FC<PickerProps> = ({ ...props }) => {
  const dateFormat = getDateFormatString();
  return <StyledDatePicker {...props} format={dateFormat} className={`${props.status}`} />;
};

export const DateRangePicker: React.FC<RangePickerProps> = ({ ...props }) => {
  const dateFormat = getDateFormatString();
  return <StyledDateRangePicker {...props} format={dateFormat} className={`${props.status}`} />;
};

export default DatePicker;
