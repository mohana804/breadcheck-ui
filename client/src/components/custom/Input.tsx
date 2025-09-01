'use client';

import React, { ReactNode } from 'react';

import { CloseCircleFilled, ExclamationCircleFilled } from '@ant-design/icons';
import {
  Input as AntInput,
  InputNumber as AntInputNumber,
  AutoComplete,
  Flex,
  InputNumberProps,
  InputProps,
  Tooltip
} from 'antd';
import { PasswordProps, SearchProps, TextAreaProps } from 'antd/es/input';
import { useRouter } from 'next/navigation';
import { HiOutlineMicrophone } from 'react-icons/hi';
import styled, { useTheme } from 'styled-components';

import { Text } from './Typography';
import { inputDefaultShadow, inputErrorShadow, inputPrimaryShadow, inputWarningShadow } from '../../theme/shadows';

const shadowStyle = `
  border-color: transparent !important;
  box-shadow: ${inputDefaultShadow} !important;
  &.ant-input-lg {
    height: 40px;
  }

  &:hover,
  &:focus,
  &:has(.ant-input:focus) {
    box-shadow: ${inputPrimaryShadow} !important;
  }

  &.ant-input-status-warning,
  &.ant-input-status-warning:hover, 
  &.ant-input-status-warning:&:focus {
    box-shadow: ${inputWarningShadow} !important;
  }

  &.ant-input-status-error,
  &.ant-input-status-error:hover, 
  &.ant-input-status-error:focus {
    box-shadow: ${inputErrorShadow} !important;
  }
`;

const StyledInput = styled(AntInput)`
  &.ant-input {
    ${shadowStyle};
  }
`;
const StyledTextArea = styled(AntInput.TextArea)`
  &:not(.ant-input-disabled) {
    ${shadowStyle};
  }
`;
const StyledInputPassword = styled(AntInput.Password)`
  &:not(.ant-input-disabled) {
    ${shadowStyle};
  }
`;

// Input Component_______________________________________________________________
const Prefix: React.FC<{ icon?: ReactNode; prefix?: ReactNode }> = ({ icon, prefix }) => {
  return (
    <Flex gap="12px" style={{ marginRight: '8px' }}>
      {icon && <Text level={3}>{icon}</Text>}
      {prefix && <Text level={2}>{prefix}</Text>}
    </Flex>
  );
};

const Suffix: React.FC<{ icon?: ReactNode; suffix?: ReactNode }> = ({ icon, suffix }) => {
  return (
    <Flex gap="12px" style={{ marginLeft: '8px' }}>
      {icon}
      {suffix && <Text level={2}>{suffix}</Text>}
    </Flex>
  );
};

type InputCompProps = InputProps & {
  icon?: ReactNode;
};
const Input: React.FC<InputCompProps> = ({ icon, ...props }) => {
  const { antd } = useTheme();
  const { prefix, suffix, status, disabled, value } = props;

  const input = (
    <StyledInput
      prefix={prefix ? <Prefix icon={icon} prefix={prefix} /> : undefined}
      suffix={
        suffix ? (
          <Suffix
            icon={
              status === 'warning' ? (
                <ExclamationCircleFilled style={{ color: antd.colorWarningText }} />
              ) : status === 'error' ? (
                <CloseCircleFilled style={{ color: antd.colorErrorText }} />
              ) : undefined
            }
            suffix={suffix}
          />
        ) : undefined
      }
      className={disabled ? `truncate ${status}` : `${status}`}
      size="large"
      {...props}
    />
  );

  return <>{disabled ? <Tooltip title={value}>{input}</Tooltip> : input}</>;
};

// InputNuber Component_______________________________________________________________
const StyledInputNumber = styled(AntInputNumber)`
  width: 100%;
  &:not(.ant-input-disabled) {
    ${shadowStyle};
  }
`;
type InputNumberCompProps = InputNumberProps & {
  icon?: ReactNode;
};
export const InputNumber: React.FC<InputNumberCompProps> = ({ icon, ...props }) => {
  const { prefix, status, ...rest } = props;

  return (
    <StyledInputNumber
      {...rest}
      prefix={prefix ? <Prefix icon={icon} prefix={prefix} /> : undefined}
      className={`${status}`}
    />
  );
};

// TextArea Component_______________________________________________________________

export const TextArea: React.FC<TextAreaProps> = ({ ...props }) => {
  return <StyledTextArea {...props} />;
};

// Password Component_______________________________________________________________
export const InputPassword: React.FC<PasswordProps> = ({ ...props }) => {
  return <StyledInputPassword {...props} />;
};

// SearcjBox Component_______________________________________________________________
const StyledSearchBox = styled(AntInput.Search)`
  ${shadowStyle}

  border-radius: 6px;
  .ant-btn,
  .ant-input,
  .ant-input-affix-wrapper {
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
    color: ${(props) => (props?.enterButton ? props.theme.antd?.colorText : '')};
  }

  .ant-btn:hover {
    color: ${(props) => (props?.enterButton ? props.theme.antd?.colorText : '')} !important;
  }

  // .ant-btn {
  //   background: ${(props) => props.theme.antd?.colorFillQuaternary};
  // }
`;
export type SearchBoxProps = SearchProps & {
  prefix?: boolean;
  text?: boolean;
  voice?: boolean;
  isNLPSearch?: boolean;
  options?: Array<{ value: string; label: ReactNode }>;
  loading?: boolean;
};

export const SearchBox: React.FC<SearchBoxProps> = ({
  prefix,
  voice,
  isNLPSearch = false,
  options = [],
  loading = false,
  ...props
}) => {
  const router = useRouter();

  const handleOptionClick = (productId: string) => {
    router.push(`/dashboard/setup/product/${productId}`);
  };

  const renderOption = (option: any) => (
    <div onClick={() => handleOptionClick(option.key)} style={{ cursor: 'pointer' }}>
      {option.label}
    </div>
  );

  if (!isNLPSearch) {
    return (
      <StyledSearchBox
        allowClear
        {...props}
        addonBefore={prefix && 'Https://'}
        suffix={voice && <HiOutlineMicrophone size={props.size === 'small' ? 14 : 18} />}
      />
    );
  }

  return (
    <AutoComplete
      options={options}
      optionRender={renderOption}
      style={{ width: '100%' }}
      dropdownStyle={{
        borderRadius: '6px',
        marginTop: '8px',
        boxShadow:
          '0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)'
      }}
    >
      <StyledSearchBox
        allowClear
        loading={loading}
        {...props}
        addonBefore={prefix && 'Https://'}
        suffix={voice && <HiOutlineMicrophone size={props.size === 'small' ? 14 : 18} />}
      />
    </AutoComplete>
  );
};

export default Input;
