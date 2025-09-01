import { FieldDataTypes } from '@/constants/app';

export const getEmptyMetadata = (span: number) => ({
  cellClass: 'cell',
  name: 'Empty',
  type: FieldDataTypes.empty,
  hide: true,
  isEditable: true,
  isViewable: false,
  label: '',
  span
});
