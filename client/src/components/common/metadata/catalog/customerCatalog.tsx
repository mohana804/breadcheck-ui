import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getCustomerCatalogMetadata = ({ accountOptions, disableAccount }: any) => {
  const cols: IMetadata[] = [
    {
      name: 'accountId',
      type: FieldDataTypes.picklist,
      hide: false,
      isDisabled: disableAccount,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: false,
      label: 'Account',
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    },
    // {
    //   name: 'scope',
    //   type: FieldDataTypes.picklist,
    //   hide: true,
    //   isEditable: true,
    //   isViewable: false,
    //   options: [
    //     { value: 'account', label: 'Account' },
    //     { value: 'organization', label: 'Organization' }
    //   ],
    //   span: 12
    // },
    {
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      options: [
        { value: 'new', label: 'New' },
        { value: 'active', label: 'Active' }
      ],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'version',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      span: 12
    }
  ];
  return cols;
};
