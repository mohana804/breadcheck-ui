import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getInfoCardMetadata = (): IMetadata[] => {
  return [
    {
      name: 'title',
      label: 'Title',
      isEditable: true,
      isViewable: true,
      type: FieldDataTypes.input,
      rules: [{ required: true, message: 'Please input title!' }],
      span: 24
    },
    {
      name: 'description',
      label: 'Description',
      isEditable: true,
      isViewable: true,
      type: FieldDataTypes.input,
      rules: [{ required: false, message: 'Please input description!' }],
      span: 24
    },
    {
      name: 'visibility',
      label: 'Visibility',
      isEditable: true,
      isViewable: true,
      type: FieldDataTypes.picklist,
      options: [
        { label: 'Public', value: 'public' },
        { label: 'Private', value: 'private' }
      ],
      rules: [{ required: true, message: 'Please select visibility!' }],
      span: 24
    }
  ];
};
