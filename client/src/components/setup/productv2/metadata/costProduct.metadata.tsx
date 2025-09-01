import { map } from 'lodash';

import { getNameColumn, getProductCodeColumn, getProductFamilyColumn } from '@/components/common/metadata/setup';
import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getCostProductMetadta = ({
  familyOptions,
  id,
  productCodes,
  productCode
}: {
  familyOptions?: any[];
  id?: string;
  productCode?: string;
  productCodes?: string[];
}) => {
  const codesKeyValue = map(productCodes, (code) => ({
    key: code,
    value: code
  }));
  const cols: IMetadata[] = [
    getNameColumn({ label: 'Name' }),
    getProductCodeColumn({ codeOptions: codesKeyValue, id, productCode, label: 'Code' }),
    getProductFamilyColumn({ familyOptions })
  ];
  return cols;
};

export const getCostComponentMetadata = ({ cost, currencyOptions, priceUoMOptions }: any) => [
  {
    type: FieldDataTypes.input,
    name: 'id',
    label: 'Id',
    isEditable: false,
    isViewable: false,
    span: 8
  },
  {
    type: FieldDataTypes.input,
    name: 'name',
    label: 'Name',
    isEditable: true,
    isViewable: true,
    span: 8
  },
  {
    cellClass: 'cell',
    name: 'uomId',
    type: FieldDataTypes.picklist,
    hide: true,
    isEditable: true,
    rules: [{ required: true }],
    isViewable: true,
    label: 'UOM',
    options: priceUoMOptions,
    optionsKeyField: 'id',
    optionsNameField: 'name',
    span: 8
  },
  {
    name: 'currencyId',
    type: FieldDataTypes.picklist,
    isEditable: true,
    isViewable: true,
    label: 'Currency',
    rules: [{ required: true }],
    options: currencyOptions,
    optionsKeyField: 'id',
    optionsNameField: 'currencyIsoCode',
    span: 8
  },
  {
    type: 'picklist',
    name: 'priceType',
    label: 'Price Type',
    isEditable: true,
    isViewable: true,
    span: 8,
    options: [
      { value: 'discrete', label: 'Discrete' },
      { value: 'range', label: 'Range' }
    ]
  },
  ...(cost?.priceType === 'discrete'
    ? [
        {
          type: FieldDataTypes.input,
          name: 'price',
          label: 'Price',
          isEditable: true,
          isViewable: true,
          span: 8
        }
      ]
    : [
        {
          type: 'picklist',
          name: 'rangeType',
          label: 'Range Type',
          isEditable: true,
          isViewable: true,
          span: 8,
          options: [
            { value: 'Tier', label: 'Tier' },
            { value: 'Slab', label: 'Slab' }
          ]
        }
      ]),
  {
    type: FieldDataTypes.inputNumber,
    name: 'factor',
    label: 'Factor',
    isEditable: true,
    isViewable: true,
    span: 8
  }
];

export const getCostProductRangeMetadata = () => [
  {
    type: FieldDataTypes.inputNumber,
    name: 'start',
    label: 'Start',
    isEditable: true,
    isViewable: true,
    span: 8,
    rules: [{ required: true }]
  },
  {
    type: FieldDataTypes.inputNumber,
    name: 'end',
    label: 'End',
    isEditable: true,
    isViewable: true,
    span: 8,
    rules: [{ required: true }]
  },
  {
    type: FieldDataTypes.inputNumber,
    name: 'price',
    label: 'Price',
    isEditable: true,
    isViewable: true,
    span: 7,
    rules: [{ required: true }]
  }
];
