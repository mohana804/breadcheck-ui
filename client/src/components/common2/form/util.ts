import dayjs from 'dayjs';

import { IMetadataV2 } from '@/types/metadata';

import { formDateFieldNames } from './constants';
import { FormItemType } from './type/form.type';

export function groupFieldsBySpan(fields: IMetadataV2[], _span?: number): IMetadataV2[][] {
  const result: IMetadataV2[][] = [];
  let currentGroup: IMetadataV2[] = [];
  let currentSpan = 0;
  fields.forEach((field) => {
    const span = _span || field.formItemProps?.span || 12;
    if (currentSpan + span > 24) {
      if (currentGroup.length) result.push(currentGroup);
      currentGroup = [field];
      currentSpan = span;
    } else {
      currentGroup.push(field);
      currentSpan += span;
    }
  });
  if (currentGroup.length) result.push(currentGroup);
  return result;
}

export const convertDatesToFormValues = (values: Record<string, any>) => {
  const result: Record<string, any> = {};
  for (const key in values) {
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      const value = values[key];
      if (value === '') {
        result[key] = null;
      } else if (formDateFieldNames.includes(key)) {
        // format date fields
        result[key] = dayjs(value);
      } else {
        result[key] = value;
      }
    }
  }
  return result;
};

export const convertDatesToPayloadValues = (values: Record<string, any>) => {
  const result: Record<string, any> = {};
  for (const key in values) {
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      const value = values[key];
      if (formDateFieldNames.includes(key)) {
        // format date fields
        result[key] = Math.floor(new Date(value)?.getTime());
      } else {
        result[key] = value;
      }
    }
  }

  return result;
};

export const getProductCodeMetadata = (productCodes: string[], productCode: string) => {
  return {
    name: 'productCode',
    type: FormItemType.PICK_LIST,
    formItemProps: {
      rules: [
        {
          validator: (rule, value) => {
            if (productCodes.includes(value[0]) && value[0] !== productCode) {
              return Promise.reject(new Error('This product code already exists.'));
            }
            return Promise.resolve();
          }
        }
      ],
      options: productCodes.map((item) => ({ label: item, value: item })),
      componentProps: { mode: 'tags', maxCount: 1 }
    }
  } as IMetadataV2;
};
