import React from 'react';

import { Checkbox, Switch, theme } from 'antd';
import { Rule } from 'antd/es/form';
import { last, omit, startCase } from 'lodash';

import DatePicker from '@/components/custom/DatePicker';
import Input, { InputNumber, TextArea } from '@/components/custom/Input';
import RadioGroup from '@/components/custom/RadioGroup';
import Segmented from '@/components/custom/Segmented';
import Select from '@/components/custom/Select';
import TimePicker from '@/components/custom/TimePicker';
import { IMetadataV2 } from '@/types/metadata';

import { Form } from './Form';
import { customFormItemKeys, FormItemType } from './type/form.type';

export type FormItemProps = {
  field: IMetadataV2;
  hideLabel?: boolean;
};
export const FormItem: React.FC<FormItemProps> = ({ field, hideLabel }) => {
  if (field.type === FormItemType.EMPTY) return <></>;

  const { token } = theme.useToken();

  // get Field component by field.type
  const label = field.label ?? startCase(typeof field.name === 'string' ? field.name : (last(field.name) as string));
  const renderField = () => {
    const { type } = field;
    const { disabled, placeholder, options, optionsKeyField, optionsNameField, componentProps } =
      field.formItemProps || {};

    // format options
    let formattedOptions = options;
    if (options && optionsKeyField && optionsNameField) {
      formattedOptions = options.map((item) => ({ value: item[optionsKeyField], label: item[optionsNameField] }));
    }

    // this is for readability
    const isSelectField = true;
    const commonProps = (isSelectField?: boolean) => ({
      size: 'large' as any,
      style: { width: '100%' },
      disabled,
      placeholder: placeholder ?? (isSelectField ? 'Please Select' : `Enter ${label}`),
      ...componentProps
    });
    switch (type) {
      case FormItemType.TEXT:
        return <Input {...commonProps()} />;
      case FormItemType.NUMBER:
        return <InputNumber {...commonProps()} />;
      case FormItemType.PICK_LIST:
      case FormItemType.PICK_LIST_MULTIPLE:
        return (
          <Select
            allowClear
            options={formattedOptions}
            showSearch
            virtual={false}
            filterOption={(input, option) => (option?.label as string)?.toLowerCase().includes(input.toLowerCase())}
            getPopupContainer={() => document.getElementById('area')! || undefined}
            mode={type === FormItemType.PICK_LIST_MULTIPLE ? 'multiple' : undefined}
            {...commonProps(isSelectField)}
          />
        );
      case FormItemType.CHECKBOX:
        return (
          <Checkbox {...commonProps()}>
            {getRules().some((r: any) => !!r?.required) && (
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
            {!hideLabel ? label : ''}
          </Checkbox>
        );
      case FormItemType.RADIO:
        return <RadioGroup options={formattedOptions} {...commonProps(isSelectField)} />;
      case FormItemType.TEXTAREA:
        return <TextArea {...commonProps()} style={{ height: (componentProps?.rows ?? 4) * 16 }} />;
      case FormItemType.TIME:
        return <TimePicker {...commonProps(isSelectField)} />;
      case FormItemType.DATE:
        return <DatePicker {...commonProps(isSelectField)} />;
      case FormItemType.SWITCH:
        return <Switch {...commonProps()} />;
      case FormItemType.SEGMENT:
        return <Segmented size="large" rootClassName="mx-auto" options={formattedOptions ?? []} />;
    }

    return `Component not found for type ${field.type}`;
  };

  // default rules for specific field type
  const getRules = (): Rule[] => {
    const rules = field.formItemProps?.rules || [];
    if (field.type === FormItemType.PHONE_NUMBER) {
      rules.push({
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
      });
    }
    return rules;
  };

  return (
    <Form.Item
      {...omit(field.formItemProps, customFormItemKeys)}
      name={field.name}
      rules={getRules()}
      className="h-full"
      label={field.type === FormItemType.CHECKBOX || hideLabel ? undefined : label}
      valuePropName={field.type === FormItemType.CHECKBOX ? 'checked' : undefined}
    >
      {renderField()}
    </Form.Item>
  );
};
