import { FieldDataTypes } from '@/constants/app';
import { IProduct } from '@/types/setup';

export const getAgentXProductMetadata = (product?: IProduct) => [
  {
    type: FieldDataTypes.input,
    name: 'name',
    label: 'Name',
    isEditable: false,
    isViewable: true,
    span: 12,
    initialValue: product?.name || ''
  },
  {
    type: FieldDataTypes.input,
    name: 'productCode',
    label: 'Product Code',
    isEditable: false,
    isViewable: true,
    span: 12,
    initialValue: product?.productCode || ''
  },
  {
    type: FieldDataTypes.input,
    name: 'productFamily',
    label: 'Product Family',
    isEditable: false,
    isViewable: true,
    span: 12,
    initialValue: product?.productFamily || ''
  }
];
