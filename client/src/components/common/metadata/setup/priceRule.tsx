import { map } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getPriceRuleMetadata = ({ plis }: { plis: any[] }): IMetadata[] => {
  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Rule Name',
      rules: [{ required: true, message: 'Please enter rule name' }],
      span: 12
    },
    {
      name: 'ruleType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Rule Type',
      options: [
        { value: 'Inclusion', label: 'Inclusion' },
        { value: 'Exclusion', label: 'Exclusion' },
        { value: 'Validation', label: 'Validation' },
        { value: 'Recommendation', label: 'Recommendation' },
        { value: 'Replacement', label: 'Replacement' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12
    },
    {
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Description',
      span: 24
    },
    {
      name: 'sequence',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Sequence',
      //min: 1,
      span: 8
    },
    {
      name: 'pricelistitemid',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Product List Item',
      rules: [{ required: true, message: 'Please select a product list item' }],
      options: plis,
      optionsKeyField: 'id',
      optionsNameField: 'productName',
      span: 8
    }
  ];
  return cols;
};

export const getConditionMetadata = (fieldOptions: any[]): IMetadata[] => [
  {
    name: 'field',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: 'Field',
    options: map(fieldOptions, (item) => ({ id: item, name: item })),
    optionsKeyField: 'id',
    optionsNameField: 'name',
    span: 8
  },
  {
    name: 'operator',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: 'Operator',
    options: [
      { value: 'EQUALS', label: 'Equals' },
      { value: 'NOT_EQUALS', label: 'Not Equals' },
      { value: 'GREATER_THAN', label: 'Greater Than' },
      { value: 'LESS_THAN', label: 'Less Than' },
      { value: 'GREATER_THAN_EQUALS', label: 'Greater Than or Equals' },
      { value: 'LESS_THAN_EQUALS', label: 'Less Than or Equals' },
      { value: 'CONTAINS', label: 'Contains' },
      { value: 'NOT_CONTAINS', label: 'Does Not Contain' }
    ],
    optionsKeyField: 'value',
    optionsNameField: 'label',
    span: 8
  },
  {
    name: 'value',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: 'Value',
    span: 8
  }
];

export const getActionMetadata = (priceListItems: any[], fieldOptions: any[]): IMetadata[] => [
  {
    name: 'pricelistitemid',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: 'Field',
    options: priceListItems,
    optionsKeyField: 'id',
    optionsNameField: 'productName',
    span: 8
  },
  {
    name: 'field',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: 'Field',
    options: map(fieldOptions, (item) => ({ id: item, name: item })),
    optionsKeyField: 'id',
    optionsNameField: 'name',
    span: 8
  },
  {
    name: 'operator',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: 'Operator',
    options: [
      { value: 'SET', label: 'Set' },
      { value: 'INCREMENT', label: 'Increment' },
      { value: 'DECREMENT', label: 'Decrement' },
      { value: 'MULTIPLY', label: 'Multiply' },
      { value: 'DIVIDE', label: 'Divide' }
    ],
    optionsKeyField: 'value',
    optionsNameField: 'label',
    span: 8
  },
  {
    name: 'value',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: 'Value',
    span: 8
  }
];
