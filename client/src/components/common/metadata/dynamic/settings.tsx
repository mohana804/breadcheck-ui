import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getDynamicSettingsMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'title',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Page Title',
      minWidth: 260,
      pinned: 'left',
      span: 24
    },
    {
      layout: 'horizontal',
      cellClass: 'name-cell',
      name: 'hidePageTitle',
      type: FieldDataTypes.switch,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Hide Page Title',
      minWidth: 260,
      pinned: 'left',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Status',
      options: [
        {
          id: 'draft',
          name: 'Draft'
        }
      ],
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'pageLayout',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Page Layout',
      options: [
        {
          id: 'default',
          name: 'Default'
        }
      ],
      span: 24
    }
  ];
  return [...cols];
};
