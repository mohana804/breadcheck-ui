import React, { useEffect, useState } from 'react';

import { UploadOutlined } from '@ant-design/icons';
import {
  Checkbox,
  CheckboxProps,
  ColorPicker,
  Flex,
  Form,
  FormInstance,
  InputProps,
  RadioGroupProps,
  SelectProps,
  Space,
  Switch,
  theme
} from 'antd';
import Dragger from 'antd/es/upload/Dragger';
import each from 'lodash-es/each';
import startCase from 'lodash-es/startCase';
import { TbCircleLetterC } from 'react-icons/tb';
import styled from 'styled-components';

import AutoComplete from '@/components/custom/AutoComplete';
import Cascader from '@/components/custom/Cascader';
import DatePicker from '@/components/custom/DatePicker';
import Input, { InputPassword, TextArea, InputNumber } from '@/components/custom/Input';
import RadioGroup from '@/components/custom/RadioGroup';
import Segmented from '@/components/custom/Segmented';
import Select from '@/components/custom/Select';
import TimePicker, { TimeRangePicker } from '@/components/custom/TimePicker';
import { Text } from '@/components/custom/Typography';
import Upload from '@/components/custom/Upload';
import { FieldDataTypes, FieldTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';
import { removeIdCharacterInLabel } from '@/utils/commonUtils';

import KvTagField from './KvTagField';

const MaskedInput = (props: any) => <Input {...props} />;

const Wrapper = styled('div')`
  .ant-form-item-vertical .ant-form-item-row {
    flex-direction: unset !important;
  }
`;

type SelectOption = { value: string; label: string };
type Props = {
  field: IMetadata;
  form?: FormInstance;
  hideLabel?: boolean;
  checkbox?: CheckboxProps;
  select?: SelectProps;
  index?: number;
  input?: InputProps;
  importProps?: any;
  radio?: RadioGroupProps;
  formatRangeTime?: string;
  defaultValue?: string;
};

const GenericFormItem: React.FC<Props> = ({ field, form, hideLabel, index, ...props }) => {
  const { token }: any = theme.useToken();
  let {
    fieldDataType,
    fieldType,
    optionsKeyField,
    isDisabled,
    importProps,
    onChange,
    optionsNameField,
    options,
    keyOptions,
    optionType,
    size = 'large',
    type,
    label,
    placeholder,
    isShowHelp = true,
    hasFeedback = false,
    labelRenderer,
    defaultValue,
    layout = 'vertical',
    checkedChildren = 'Yes',
    unCheckedChildren = 'No',
    defaultChecked = false,
    rows = 4,
    disableSortOptions
  }: IMetadata = field;
  const [selectOptions, setSelectOptions] = useState<SelectOption[]>([]);
  const [keySelectOptions, setKeySelectOptions] = useState<SelectOption[]>([]);

  const dataType = type || fieldDataType?.toLowerCase();

  useEffect(() => {
    if (options) {
      if (optionsKeyField && optionsNameField && dataType !== FieldDataTypes.picklistKey) {
        const mapped: SelectOption[] = [];
        each(options, (item) => {
          mapped.push({ value: item[optionsKeyField], label: item[optionsNameField] });
        });
        setSelectOptions(mapped);
      } else setSelectOptions(options);
    }
  }, [options, optionsKeyField, optionsNameField, dataType]);

  useEffect(() => {
    if (keyOptions) {
      if (optionsKeyField && optionsNameField) {
        const mapped: SelectOption[] = [];
        each(keyOptions, (item) => {
          mapped.push({ value: item[optionsKeyField], label: item[optionsNameField] });
        });
        setKeySelectOptions(mapped);
      } else setKeySelectOptions(keyOptions);
    }
  }, [keyOptions, optionsKeyField, optionsNameField]);

  let Field: React.ReactNode = <>Invalid field type</>;
  // console.log({ field });

  // name type is string | (string | number)[]
  const labelFormName: string =
    field.label ??
    ((Array.isArray(field.name)
      ? (field.name[field.name.length - 1] || field.name[0]).toString()
      : field.name) as string);

  const labelWithC =
    fieldType === FieldTypes.custom ? (
      <Space>
        <Text level={2}>{removeIdCharacterInLabel(field.label ?? startCase(labelFormName))}</Text>
        <TbCircleLetterC color={token.colorSuccess} size={16} style={{ marginTop: '6px' }} />
      </Space>
    ) : dataType === FieldDataTypes.picklistKey ? (
      <>
        {field.rules?.some((r: any) => !!r?.required) && (
          <span
            className="mr-1"
            style={{
              color: token.colorError,
              fontFamily: "Arial,Helvetica,'Heiti SC','Microsoft Yahei',simsun,sans-serif"
            }}
          >
            *
          </span>
        )}
        {removeIdCharacterInLabel(field.label)}
      </>
    ) : (
      removeIdCharacterInLabel(field.label ?? startCase(labelFormName))
    );

  switch (dataType) {
    case FieldDataTypes.phoneNumber:
      Field = <MaskedInput mask="(000) 000-0000" style={{ background: '#FFFFFF0D', color: token.colorTextBg }} />;
      break;
    case FieldDataTypes.input:
    case FieldDataTypes.text:
    case FieldDataTypes.text_c:
      Field = (
        <Input
          size={size}
          placeholder={placeholder ?? 'Enter ' + startCase(labelFormName)}
          disabled={isDisabled}
          {...(onChange && { onChange: (value) => onChange(value, index) })}
          {...props.input}
          // inputValue={props.input?.value as string}
        />
      );
      break;
    case 'password':
      Field = (
        <InputPassword size={size} placeholder={'Enter ' + (label ?? startCase(labelFormName))} disabled={isDisabled} />
      );
      break;
    case FieldDataTypes.textArea:
      // eslint-disable-next-line no-case-declarations
      const labelValue = label ?? startCase(labelFormName);
      Field = (
        <TextArea size={size} placeholder={'Enter ' + labelValue} disabled={isDisabled} style={{ height: rows * 16 }} />
      );
      break;
    case FieldDataTypes.autoComplete:
      Field = (
        <AutoComplete
          allowClear
          disabled={isDisabled}
          options={selectOptions}
          placeholder={'Please Type or Select'}
          size={size}
          showSearch
          virtual={false}
          defaultValue={defaultValue}
          filterOption={(input, option) => (option?.label as string)?.toLowerCase().includes(input.toLowerCase())}
          disableSortOptions={disableSortOptions}
          {...(onChange && { onChange: (value) => onChange(value, index) })}
          {...props.select}
        />
      );
      break;
    case FieldDataTypes.picklist:
    case FieldDataTypes.picklist_c:
      Field = (
        <Select
          allowClear
          disabled={isDisabled}
          options={selectOptions}
          placeholder={'Please Select'}
          size={size}
          mode={field.mode ? 'multiple' : undefined}
          showSearch
          virtual={false}
          defaultValue={defaultValue}
          filterOption={(input, option) => (option?.label as string)?.toLowerCase().includes(input.toLowerCase())}
          maxTagCount={field.maxTagCount}
          disableSortOptions={disableSortOptions}
          {...(onChange && { onChange: (value) => onChange(value, index) })}
          {...props.select}
        />
      );
      break;
    case FieldDataTypes.picklistKey:
    case FieldDataTypes.picklistOneKey:
      Field = (
        <KvTagField
          field={field}
          selectOptions={selectOptions}
          keySelectOptions={keySelectOptions}
          form={form}
          multiple={dataType === FieldDataTypes.picklistKey}
        />
      );
      break;
    case FieldDataTypes.picklistTag:
    case FieldDataTypes.tag:
      Field = (
        <Select
          allowClear
          disabled={isDisabled}
          mode="tags"
          maxCount={field.maxOptionCount}
          maxTagCount={field.maxTagCount}
          maxTagTextLength={field.maxTagTextLength}
          options={selectOptions}
          placeholder={'Please Select'}
          size={size}
          showSearch
          virtual={false}
          getPopupContainer={() => document.getElementById('area')! || undefined}
          disableSortOptions={disableSortOptions}
          {...props.select}
          filterOption={(input, option) => (option?.label as string)?.toLowerCase().includes(input.toLowerCase())}
          // filterSort={(optionA, optionB) =>
          //   (optionA?.label ?? '').toLowerCase().localeCompare((optionB?.label ?? '').toLowerCase())
          // }
        />
      );
      break;
    case FieldDataTypes.inputNumber:
      Field = <InputNumber size={size} placeholder={'Enter ' + labelFormName} disabled={isDisabled} />;
      break;
    case FieldDataTypes.date:
    case FieldDataTypes.datetime:
    case FieldDataTypes.datetime_c:
      Field = <DatePicker style={{ width: '100%' }} size={size} placeholder={'Please Select'} disabled={isDisabled} />;
      break;
    case FieldDataTypes.time:
      Field = <TimePicker style={{ width: '100%' }} size={size} placeholder={'Please Select'} disabled={isDisabled} />;
      break;
    case FieldDataTypes.timeRange:
      Field = (
        <TimeRangePicker
          size={size}
          placeholder={['Please Select', 'Please Select']}
          disabled={isDisabled}
          format={props.formatRangeTime}
        />
      );
      break;
    case FieldDataTypes.checkbox:
    case FieldDataTypes.checkbox_c:
      Field = (
        <Checkbox {...props.checkbox} disabled={isDisabled}>
          {field.rules?.some((r: any) => !!r?.required) && (
            <span
              className="mr-1"
              style={{
                color: token.colorError,
                fontFamily: "Arial,Helvetica,'Heiti SC','Microsoft Yahei',simsun,sans-serif"
              }}
            >
              *
            </span>
          )}
          {!hideLabel ? labelRenderer || labelWithC : ''}
        </Checkbox>
      );
      break;
    case FieldDataTypes.radio:
      Field = (
        <RadioGroup
          className="w-full"
          options={selectOptions}
          optionType={optionType}
          disabled={isDisabled}
          {...props.radio}
        />
      );
      break;
    case FieldDataTypes.image:
      Field = <Upload style={{ width: '100%' }} {...importProps} />;
      break;
    case FieldDataTypes.file:
      Field = (
        <Dragger
          style={{ width: '100%' }}
          multiple={field.multiple as boolean}
          maxCount={field.maxCount as number}
          accept={field.accept as string}
          listType="text"
          {...importProps}
        >
          <Flex vertical className="w-full items-center rounded-lg p-4">
            <UploadOutlined style={{ fontSize: 24 }} />
            <Text level={2} className="mt-2">
              Click or drag file to upload
            </Text>
            {field.acceptText && (
              <Text level={2} style={{ fontSize: '12px', color: 'rgba(0, 0, 0, 0.45)' }} className="mt-1">
                {field.acceptText as string}
              </Text>
            )}
          </Flex>
        </Dragger>
      );
      break;
    case FieldDataTypes.cascader:
      Field = <Cascader options={options} onChange={onChange} placeholder="Please select" />;
      break;
    case FieldDataTypes.switch:
      Field = (
        <Switch
          checkedChildren={checkedChildren}
          unCheckedChildren={unCheckedChildren}
          defaultChecked={defaultChecked}
        />
      );
      break;
    case FieldDataTypes.segment:
      Field = <Segmented size="large" rootClassName="mx-auto" options={selectOptions || []} />;
      break;
    case FieldDataTypes.color:
      Field = <ColorPicker />;
      break;
    case 'empty':
      Field = <></>;
      break;
    case 'render':
      Field = field.labelRenderer;
      break;
  }
  return (
    <Wrapper>
      <Form.Item
        labelCol={{ span: 24 }}
        layout={layout}
        className="[&_label]:w-full"
        {...(!([FieldDataTypes.picklistKey, FieldDataTypes.picklistOneKey] as string[]).includes(dataType as string)
          ? { name: field.name }
          : {})}
        label={
          dataType !== FieldDataTypes.checkbox &&
          !([FieldDataTypes.picklistKey, FieldDataTypes.picklistOneKey] as string[]).includes(dataType as string) &&
          !hideLabel
            ? labelRenderer || labelWithC
            : undefined
        }
        rules={[
          ...(field.rules || []),
          ...(dataType === FieldDataTypes.phoneNumber
            ? [
                {
                  validator: (_: any, value: string) => {
                    if (value === '(___) ___-____' || !value) {
                      return Promise.resolve();
                    }
                    const numberCount = (value.match(/\d/g) || []).length;
                    if (numberCount === 10) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Phone number must include exactly 10 numbers'));
                  }
                }
              ]
            : [])
        ]}
        help={isShowHelp ? undefined : false}
        // validateStatus="error"
        valuePropName={dataType === 'checkbox' ? 'checked' : undefined}
        hasFeedback={hasFeedback}
      >
        {Field}
      </Form.Item>
    </Wrapper>
  );
};

export default GenericFormItem;
