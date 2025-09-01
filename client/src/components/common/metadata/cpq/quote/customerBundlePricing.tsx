import { each } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';

export const lookupValue = (mappings: any, key: any) => {
  return mappings[key];
};

export const lookupKey = (mappings: any, name: any) => {
  const keys = Object.keys(mappings);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    if (mappings[key] === name) {
      return key;
    }
  }
};

export const getCustomerBundlePricingMetadata = ({ selectionMap }: any) => {
  const adjustmentTypeOptions = selectionMap?.[SelectionNames.Setup.Pli.Subs.adjustment_type];
  const adjustmentTypeMap: any = {};
  each(adjustmentTypeOptions, (item) => {
    adjustmentTypeMap[item.selectValue] = item.displayName;
  });

  const cols: IMetadata[] = [
    // {
    //   name: 'name',
    //   type: FieldDataTypes.input,
    //   hide: false,
    //   isEditable: true,
    //   isViewable: true
    // },
    {
      name: 'listPrice',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'CLP/IRP'
    },
    {
      name: 'defaultQuantity',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: true,
      cellEditor: 'agNumberCellEditor'
    },
    {
      name: 'minQuantity',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: true,
      cellEditor: 'agNumberCellEditor'
    },
    {
      name: 'maxQuantity',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: true,
      cellEditor: 'agNumberCellEditor'
    },
    {
      name: 'adjustmentType',
      label: 'Type',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: { values: ['--Empty--', ...Object.keys(adjustmentTypeMap)] },
      valueFormatter: (params) => lookupValue(adjustmentTypeMap, params.value),
      valueParser: (params: any) => lookupKey(adjustmentTypeMap, params.newValue)
    },
    {
      name: 'adjustmentValue',
      type: FieldDataTypes.inputNumber,
      label: 'Value',
      isEditable: true,
      isViewable: true,
      cellEditor: 'agNumberCellEditor'
    }
  ];
  return cols;
};
