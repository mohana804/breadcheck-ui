import { List } from 'antd';
import { isEmpty } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';

export const getProductOptionsMetadata = () => {
  const cols: IMetadata[] = [
    {
      name: 'name',
      checkbox: true,
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      span: 12
    },
    {
      name: 'productCode',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      name: 'productFamily',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.picklist,
      isEditable: false,
      isViewable: true,
      options: [],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.type,
      isApprovalStatus: true,
      span: 12
    },
    {
      name: 'listPrice',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'CLP/IRP',
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'currencyIsoCode',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Currency',
      tagColor: 'blue',
      selectionObjectName: SelectionNames.Crm.currency,
      span: 12
    },
    {
      name: 'isHasAttributes',
      type: FieldDataTypes.checkbox,
      label: 'Has Attributes',
      hide: true,
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      cellRenderer: (params: any) => {
        if (!isEmpty(params?.data?.tags)) {
          return (
            <List
              size="small"
              dataSource={params?.data?.tags}
              renderItem={(item: any) => <List.Item>{item?.name}</List.Item>}
            />
          );
        } else {
          return '-';
        }
      },
      name: 'tags',
      type: FieldDataTypes.picklistTag,
      label: 'Tags',
      hide: true,
      isEditable: false,
      isViewable: true,
      span: 12
    }
  ];
  return cols;
};
