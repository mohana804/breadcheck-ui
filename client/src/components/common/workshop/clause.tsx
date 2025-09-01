import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getClauseMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'name',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('name'),
      options: [],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'active',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('active'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'category',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('category'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'subCategory',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('subCategory'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Description',
      span: 24
    }
  ];
  return [...cols];
};
