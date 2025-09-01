import { isEmpty, join } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getDimensionMetadata = ({
  entityDef,
  // dimensionObjectOptions,
  // fieldOptions,
  productId,
  productOptions,
  kvTagOptions,
  valuesOptions
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productId',
      type: FieldDataTypes.picklist,
      hide: true,
      isDisabled: !!productId,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('productId'),
      options: productOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      // isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('productName'),
      minWidth: 150,
      span: 12
    },
    // {
    //   cellClass: 'cell',
    //   name: 'dimensionObject',
    //   type: FieldDataTypes.picklist,
    //   hide: true,
    //   isEditable: false, //imp
    //   isViewable: true,
    //   options: dimensionObjectOptions,
    //   optionsKeyField: 'selectValue',
    //   optionsNameField: 'displayName',
    //   label: nameLabelMap?.get('dimensionObject'),
    //   span: 12
    // },
    // {
    //   cellClass: 'cell',
    //   name: 'fields',
    //   type: FieldDataTypes.picklist,
    //   hide: true,
    //   isEditable: false, //imp
    //   isViewable: true,
    //   options: fieldOptions,
    //   label: nameLabelMap?.get('fields'),
    //   span: 12
    // },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      // rules: [{ required: true }],
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'kvTags',
      type: FieldDataTypes.picklistKey,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Key and Value',
      options: valuesOptions,
      keyOptions: kvTagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
};

export const getDimensionObjColumns = () => {
  const columns: IMetadata[] = [];
  columns.push({
    cellClass: 'cell',
    name: 'dimensionObject',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: false,
    isViewable: true,
    label: 'Dimension Object',
    span: 12
  });
  columns.push({
    cellRenderer: (record: any) => (
      <>{!isEmpty(record?.data?.dimensionFields) ? join(record?.data?.dimensionFields, ', ') : '-'}</>
    ),
    isEditable: false,
    isViewable: true,
    name: 'dimensionFields',
    label: 'Field Names',
    span: 12,
    type: FieldDataTypes.input
  });
  return columns;
};

export const getDimensionAttributeColumns = () => {
  const columns: IMetadata[] = [];
  columns.push({
    cellClass: 'cell',
    name: 'attributeGroupName',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: false,
    isViewable: true,
    label: 'Attribute Group',
    span: 12
  });
  columns.push({
    cellRenderer: (record: any) => (
      <>{!isEmpty(record?.data?.dimensionFields) ? join(record?.data?.dimensionFields, ', ') : '-'}</>
    ),
    isEditable: false,
    isViewable: true,
    name: 'attributeName',
    label: 'Attribute',
    span: 12,
    type: FieldDataTypes.input
  });
  return columns;
};
