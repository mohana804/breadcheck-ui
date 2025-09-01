import { FieldDataTypes } from '@/constants/app';

export const getApprovalMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'serialNumber',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Sl No.',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'targetObjectName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Name',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Process Name',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'processStatus',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Process Status',
      isApprovalStatus: true,
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'approver',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Step Approver',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'stepStatus',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isApprovalStatus: true,
      label: 'Step Status',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'dueDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Due Date',
      sortable: false,
      span: 12
    }
  ];
  return [...cols];
};
