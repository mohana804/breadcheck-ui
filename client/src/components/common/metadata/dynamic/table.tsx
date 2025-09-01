import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getTableMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'table',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Data',
      options: [
        {
          id: 'contract',
          name: 'Contract'
        },
        {
          id: 'account',
          name: 'Account'
        }
      ],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols];
};
