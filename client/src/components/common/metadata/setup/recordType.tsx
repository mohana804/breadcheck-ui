import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getRecordTypeMetadata = (): IMetadata[] => {
  return [
    {
      cellClass: 'cell',
      name: 'recordTypeName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Record Type Name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'recordTypeScope',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Scope ',
      options: [{ selectValue: 'Quote', displayName: 'Quote' }],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    }
  ];
};
