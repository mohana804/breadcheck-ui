import { ICellRendererParams } from 'ag-grid-community';
import { isEmpty, join } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { EntityNames } from '@/constants/entity';
import { IMetadata } from '@/types/common';
import { IAttributeGroup } from '@/types/setup';

type GetPriceDimensionMetadataParams = {
  dimensionObject?: string;
  dimensionFields: { id: string; name: string }[];
  dimensionObjects: { selectValue: string; displayName: string }[];
};
export const getPriceDimensionMetadata = ({
  dimensionObject,
  dimensionFields,
  dimensionObjects
}: GetPriceDimensionMetadataParams) => {
  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      rules: [{ required: true }],
      isEditable: true,
      isViewable: true,
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productName',
      type: FieldDataTypes.input,
      isDisabled: true,
      isEditable: true,
      isViewable: true,
      minWidth: 150,
      span: 12
    },
    {
      name: 'dimensionObject',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      options: dimensionObjects,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      label: 'Business Asset',
      span: 12
    },
    {
      name: 'dimensionFields',
      label: 'Field Names',
      type: FieldDataTypes.picklist,
      isEditable: dimensionObject !== EntityNames.Setup.attribute,
      isViewable: true,
      options: dimensionFields,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      cellRenderer: (record: ICellRendererParams) =>
        !isEmpty(record.data?.dimensionFields) ? join(record.data?.dimensionFields, ', ') : '-',
      span: 12
    }
  ];

  return cols;
};

export const getAttributeObjectMetadata = ({ attributeGroups }: { attributeGroups: IAttributeGroup[] }) => {
  const cols: IMetadata[] = [
    {
      name: 'attributeGroup',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      options: attributeGroups,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'attribute',
      type: FieldDataTypes.picklistTag,
      isEditable: true,
      isViewable: false,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];

  return cols;
};
