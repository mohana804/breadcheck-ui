import React from 'react';

import { ColDef } from 'ag-grid-community';
import { FormItemProps } from 'antd';

import { FormItemType } from '@/components/common2/form/type/form.type';
import { TagColor } from '@/components/common2/Tag';

export const customFormItemKeys = [
  'componentProps',
  'span',
  'disabled',
  'placeholder',
  'options',
  'optionsKeyField',
  'optionsNameField'
] as const;

export type IMetadataV2 = {
  name: string | (string | number)[];
  type: FormItemType;
  label?: React.ReactNode;
  filter?: boolean;
  priceField?: boolean;
  tagColor?: TagColor;
  tagColorMapValue?: Record<string, TagColor>;
  disabled?: boolean;
  pathToObject?: string;
  hideFromForm?: boolean;
  hideFromTable?: boolean;
  hideFromDetail?: boolean;
  currencyFormat?: boolean;
  relatedEntityId?: string;
  relatedEntityType?: string;
  tableColDef?: ColDef;
  formItemProps?: FormItemProps & {
    componentProps?: Record<string, any>;
    span?: number;
    disabled?: boolean;
    placeholder?: string;
    options?: any[];
    optionsKeyField?: string;
    optionsNameField?: string;
  };
};
