'use client';

import React, { useEffect } from 'react';

import { Form as AntForm, FormInstance, FormProps, Row } from 'antd';

import Button from '@/components/custom/Button';
import { Title } from '@/components/custom/Typography';
import { IMetadata } from '@/types/common';
import { IFieldDefinition } from '@/types/metabench/metabench';

import FormItemsRenderer from './FormItemsRenderer';

type Props = Omit<FormProps, 'children' | 'fields'> & {
  formTitle?: React.ReactNode;
  form: FormInstance<any>;
  fields: IMetadata[];
  objectSettings?: IFieldDefinition[];
  submitText?: string;
  cancelText?: string;
  onCancel?: () => void;
  hideBtns?: boolean;
  hideLabel?: boolean;
  submitting?: boolean;
  children?: React.ReactNode;
  customBtnsHeight?: number;
};

const Form: React.FC<Props> = ({
  formTitle,
  form,
  fields,
  submitting,
  cancelText = 'Cancel',
  submitText = 'Submit',
  onCancel,
  hideBtns,
  hideLabel = false,
  initialValues,
  children,
  objectSettings,
  customBtnsHeight = 0,
  ...props
}) => {
  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);

  return (
    <>
      {formTitle && <Title className="mb-2">{formTitle}</Title>}
      <AntForm
        autoComplete="off"
        form={form}
        layout="vertical"
        style={{
          height: `calc(100% - ${customBtnsHeight}px)`
        }}
        scrollToFirstError
        {...props}
      >
        <div
          style={{
            height: `calc(100% - ${hideBtns ? 0 : 48}px - ${formTitle ? 43 : 0}px)`,
            overflowY: 'auto',
            overflowX: 'hidden'
          }}
        >
          <FormItemsRenderer fields={fields} objectSettings={objectSettings} hideLabel={hideLabel} />

          {children}
        </div>
        {!hideBtns && (
          <Row justify="end" className="mt-3">
            <Button htmlType="button" onClick={onCancel}>
              {cancelText}
            </Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {submitText}
            </Button>
          </Row>
        )}
      </AntForm>
    </>
  );
};

export default Form;
