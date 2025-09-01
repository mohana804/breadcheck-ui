import React from 'react';

import { Form as AntForm, FormProps as AntFormProps } from 'antd';

import { IFieldDefinition } from '@/types/metabench/metabench';
import { IMetadataV2 } from '@/types/metadata';

import { FormItemsRenderer } from './FormItemsRenderer';

export type FormProps = AntFormProps & {
  metadata?: IMetadataV2[];
  children?: React.ReactNode;
  objectSettings?: IFieldDefinition[];
};
export const FormComponent: React.FC<FormProps> = ({ metadata, children, objectSettings, ...props }) => {
  return (
    <AntForm layout="vertical" autoComplete="off" scrollToFirstError {...props}>
      {metadata && <FormItemsRenderer items={metadata} objectSettings={objectSettings} />}

      {children}
    </AntForm>
  );
};
export const Form = Object.assign(FormComponent, {
  useForm: AntForm.useForm,
  useWatch: AntForm.useWatch,
  useFormInstance: AntForm.useFormInstance,
  List: AntForm.List,
  ErrorList: AntForm.ErrorList,
  Provider: AntForm.Provider,
  Item: AntForm.Item
});
