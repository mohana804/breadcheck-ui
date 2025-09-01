import { Rule } from 'antd/es/form';

export type FieldType =
  | 'empty'
  | 'input'
  | 'password'
  | 'number'
  | 'textarea'
  | 'select'
  | 'date'
  | 'time'
  | 'select'
  | 'select-owner'
  | 'select-account'
  | 'select-contact'
  | 'radio'
  | 'image'
  | 'checkbox';

export type IField = {
  name: string | number | (string | number)[];
  mode?: 'multiple' | 'tags';
  label?: string;
  placeholder?: string;
  disable?: boolean;
  type: FieldType;
  options?: any[];
  size?: 'small' | 'large';
  col: number;
  rules?: Rule[];
};
