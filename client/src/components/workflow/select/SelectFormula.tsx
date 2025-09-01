'use client';
import React, { useEffect, useState } from 'react';

import { InfoCircleOutlined } from '@ant-design/icons';
import './style.css';
import { Checkbox, Form, FormProps, Select, Tag, Tooltip } from 'antd';
import { CheckboxProps } from 'antd/lib';
import { v4 as uuid } from 'uuid';

type Props = {
  metadata: any;
  editedData?: any;
  isFormItem?: boolean;
  field?: any;
  callback?: (value: any) => void; // eslint-disable-line no-unused-vars
} & FormProps;

const SelectFormulaForm: React.FC<Props> = ({
  metadata,
  editedData,
  isFormItem = false,
  field,
  callback,
  form,
  ...props
}) => {
  const [formula, setFormula] = useState<any>(editedData?.formula || []);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [isShowSyntax, setShowSyntax] = useState(editedData?.showSyntax || false);

  useEffect(() => {
    if (editedData.formula) {
      setFormula(editedData?.formula);
    }
  }, [editedData?.formula]);

  const onChange = (value: any) => {
    setFormula(value);
    if (isFormItem && callback) callback(value);
  };

  const validateCalculationChar = (char: string) => {
    const allowedChars = '+-*/';
    return allowedChars.includes(char);
  };

  const onSearch = (value: string) => {
    setValue(value);
  };

  const handleBlur = () => {
    setOpen(false);
  };

  const handleFocus = () => {
    setOpen(true);
  };

  const onChangeCheckbox: CheckboxProps['onChange'] = (e) => {
    setShowSyntax(e.target.checked);
    form?.setFieldsValue({ showSyntax: e.target.checked });
  };

  const getStepGroup = () => {
    let stepGroup = 'value';
    if (value !== '(' && value !== ')' && !validateCalculationChar(value)) {
      if (formula.length > 0) {
        const lastValue = formula[formula.length - 1].value;
        stepGroup = lastValue
          ? getNextStep(lastValue.split('#')[0])
          : formula[formula.length - 1] === '('
            ? 'metadata'
            : formula[formula.length - 1] === ')' || !validateCalculationChar(formula[formula.length - 1])
              ? 'next'
              : 'value';
      } else {
        stepGroup = 'metadata';
      }
    }
    return stepGroup;
  };

  const getNextStep = (stepGroup: any) => {
    switch (stepGroup) {
      case 'metadata':
        return 'operator';
      case 'operator':
        return 'value';
      case 'value':
        return 'next';
      case 'next':
        return 'metadata';
      default:
        return 'metadata';
    }
  };

  const getOptions: any = () => {
    const stepGroup = getStepGroup();
    switch (stepGroup) {
      case 'metadata':
        return [
          {
            label: <span>Metadata</span>,
            title: 'metadata',
            options:
              metadata &&
              metadata.map((field: any) => ({
                value: 'metadata#' + JSON.stringify(field) + '#' + uuid(),
                label: field.label,
                displayName: field.label,
                values: field.options
              }))
          }
        ];
      case 'operator':
        return [
          {
            label: <span>Operator</span>,
            title: 'operator',
            options: [
              { value: 'operator#equal#' + uuid(), label: 'is equal to (==)', displayName: '==' },
              { value: 'operator#notEqual#' + uuid(), label: 'is not equal to (!=)', displayName: '!=' },
              {
                value: 'operator#isGreaterOrEqual#' + uuid(),
                label: 'is greater than or equal to (>=)',
                displayName: '>='
              },
              { value: 'operator#isLessOrEqual#' + uuid(), label: 'is less than or equal to (<=)', displayName: '<=' }
            ]
          }
        ];
      case 'next':
        return [
          { value: 'next#or#' + uuid(), label: 'OR', displayName: 'OR' },
          { value: 'next#and#' + uuid(), label: 'AND', displayName: 'AND' }
        ];
      case 'value':
        // eslint-disable-next-line no-case-declarations
        const metaOptions = formula[formula.length - 2];
        return metaOptions?.values?.length > 0
          ? [
              {
                label: <span>Value</span>,
                title: 'value',
                options: metaOptions?.values
              }
            ]
          : [];
      default:
        return [];
    }
  };

  const filterOption = (input: string, option: any) => {
    const matchesInput = (option: any) => {
      const label = option?.label ?? '';
      return typeof label === 'string' ? label.toLowerCase().includes(input.toLowerCase()) : false;
    };

    if (option.options) {
      return option.options.filter(matchesInput) > 0;
    }
    return matchesInput(option);
  };

  const renderSelectTag = () => (
    <>
      <Form.Item name="formula" label="Formula" {...field}>
        <Select
          optionLabelProp="displayName"
          open={getStepGroup() === 'value' ? true : open}
          onBlur={handleBlur}
          onFocus={handleFocus}
          labelInValue
          showSearch
          allowClear
          virtual={false}
          searchValue={value}
          suffixIcon={null}
          notFoundContent={getStepGroup() === 'value' && null}
          value={formula}
          mode="multiple"
          placeholder="Write Condition"
          className="select-formula"
          onClick={() => setOpen(!open)}
          onChange={onChange}
          onSearch={onSearch}
          filterOption={filterOption}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              if (validateCalculationChar(value) || value === '(' || value === ')' || getStepGroup() === 'value') {
                setFormula((prev: any) => {
                  if (isFormItem && callback) {
                    if (callback) callback([...prev, value]);
                  } else {
                    form?.setFieldsValue({ formula: [...prev, value] });
                  }
                  return [...prev, value];
                });
              }
              setValue('');
            }
          }}
          tagRender={(tag) => {
            return (
              <Tag
                className={
                  tag?.value === '(' || tag?.value === ')'
                    ? 'bracket'
                    : ['metadata', 'operator', 'next'].includes(tag?.value?.split('#')[0])
                      ? tag?.value?.split('#')[0]
                      : 'value'
                }
              >
                {tag.label}
              </Tag>
            );
          }}
          options={getOptions()}
        />
        <Tooltip
          className="tooltip__syntax"
          color="blue"
          title={
            <>
              <div>
                Syntax: <b>Field - Operator - Value + Keyword</b>
              </div>
              <div>
                <b>Field</b> – Different types of information include accounttype, accountid, etc.
              </div>
              <div>
                <b>Operator</b> – The heart of the query: equals (==), not equals (!=), etc.
              </div>
              <div>
                <b>Value</b> – The actual data in the query.
              </div>
              <div>
                <b>Keyword</b> – AND, OR.
              </div>
              <div>
                <b>Example</b>: (Accounttype == Admin) OR (Accountid == 2016)
              </div>
            </>
          }
        >
          <InfoCircleOutlined style={{ display: isShowSyntax ? 'block' : 'none' }} className="icon__info" />
        </Tooltip>
      </Form.Item>
      {isFormItem && (
        <Checkbox defaultChecked={isShowSyntax} checked={isShowSyntax} onChange={onChangeCheckbox}>
          Show syntax help
        </Checkbox>
      )}
    </>
  );

  return (
    <>
      {isFormItem ? (
        renderSelectTag()
      ) : (
        <Form layout="vertical" {...props}>
          {renderSelectTag()}
          <Form.Item name="showSyntax" valuePropName="checked">
            <Checkbox defaultChecked={isShowSyntax} checked={isShowSyntax} onChange={onChangeCheckbox}>
              Show syntax help
            </Checkbox>
          </Form.Item>
        </Form>
      )}
    </>
  );
};

export default SelectFormulaForm;
