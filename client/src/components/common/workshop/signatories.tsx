import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getSignatoriesMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'signatories',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('signatories'),
      options: [],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'MI',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('MI'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'firstName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('firstName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'lastName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('lastName'),
      span: 12
    }
  ];
  return [...cols];
};
