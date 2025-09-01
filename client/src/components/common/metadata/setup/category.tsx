import { FieldDataTypes } from '@/constants/app';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getCategoryMetadata = ({ entityDef, tagOptions, kvKeyOptions, kvValuesOptions }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true, message: 'Please Enter a Name' }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isSearchable',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      // rules: [{ required: true, message: 'Please Enter a Name' }],
      label: nameLabelMap?.get('isSearchable'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      // rules: [{ required: true }],
      label: nameLabelMap?.get('isActive'),
      span: 6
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
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      mode: 'tags',
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'kvTags',
      type: FieldDataTypes.picklistKey,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Key and Value',
      options: kvValuesOptions,
      keyOptions: kvKeyOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
};
