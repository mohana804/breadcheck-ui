import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getCfeOntologyProductMetadata = (entityDef: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      canFilter: true,
      cellClass: 'name-cell',
      checkbox: false,
      name: 'productid_s',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isMasterDetail: true,
      label: nameLabelMap?.get('productid_s'),
      // minWidth: 200,
      pinned: 'left',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'quantity_s',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Quantity',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'currency_s',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Currency',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'cfe_s',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'CFE',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productnumberssnrnokiacode_s',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Product Number Nokia Code',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'cutype_s',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'CU Type',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'custatus_s',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'CU Status',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productdescription_s',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Description',
      span: 24
    }
  ];
  return cols;
};
