import { startCase } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getObligationsMetadata = (
  statusOptions: { selectValue: string; displayName: string }[] = []
): IMetadata[] => [
  {
    field: 'id',
    name: 'id',
    headerName: 'ID',
    width: 100,
    type: 'string',
    hide: true,
    isEditable: false,
    isViewable: false
  },
  {
    field: 'name',
    name: 'name',
    headerName: 'Name',
    width: 200,
    type: 'string',
    hide: false,
    isEditable: false,
    isViewable: true,
    valueFormatter: (params: any) => params.value || 'N/A'
  },
  {
    field: 'dueDate',
    name: 'dueDate',
    headerName: 'Due Date',
    width: 150,
    type: 'date',
    valueFormatter: (params: any) => {
      if (!params.value || params.value === '(none)') return 'N/A';
      const date = new Date(params.value);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    },
    hide: false,
    isEditable: false,
    isViewable: true
  },
  {
    field: 'description',
    name: 'description',
    headerName: 'Description',
    width: 300,
    type: 'string',
    hide: false,
    isEditable: false,
    isViewable: true,
    valueFormatter: (params: any) => params.value || 'N/A'
  },
  {
    field: 'ownerName',
    name: 'ownerName',
    headerName: 'OwnerName',
    width: 150,
    type: 'string',
    hide: false,
    isEditable: false,
    isViewable: true,
    valueFormatter: (params: any) => params.value || 'N/A'
  },
  // {
  //   field: 'createdBy',
  //   name: 'createdBy',
  //   headerName: 'Created By',
  //   width: 200,
  //   type: 'string',
  //   hide: false,
  //   isEditable: false,
  //   isViewable: true,
  //   valueFormatter: (params: any) => params.value || 'N/A'
  // },
  {
    field: 'createdDate',
    name: 'createdDate',
    headerName: 'Created Date',
    width: 150,
    type: 'date',
    valueFormatter: (params: any) => {
      if (!params.value) return 'N/A';
      const date = new Date(params.value);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    },
    hide: false,
    isEditable: false,
    isViewable: true
    // cellStyle: { backgroundColor: '#e6f7ff', color: '#000' }
  },
  {
    field: 'status',
    name: 'status',
    headerName: 'Status',
    width: 150,
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    options: [{ selectValue: '--Empty--', displayName: '--Empty--' }, ...statusOptions],
    optionsKeyField: 'selectValue',
    optionsNameField: 'displayName',
    valueFormatter: (params: any) => {
      const option = statusOptions.find((opt) => opt.selectValue === params.value);
      return option ? option.displayName : params.value ? startCase(params.value) : '--Empty--';
    }
    // cellStyle: { backgroundColor: '#e6f7ff', color: '#000' }
  }
];
