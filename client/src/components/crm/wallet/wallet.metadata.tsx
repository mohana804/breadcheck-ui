import { FormItemType } from '@/components/common2/form/type/form.type';
import { IMetadataV2 } from '@/types/metadata';
import { IUnitOfMeasure } from '@/types/setup/uom';

import { Wallet } from './wallet.type';

export const getWalletMetadata = ({ uoms, detailMaster }: { uoms: IUnitOfMeasure[]; detailMaster?: boolean }) => {
  const metadata: IMetadataV2[] = [
    {
      name: 'status',
      type: FormItemType.TEXT,
      tableColDef: { cellRenderer: detailMaster ? 'agGroupCellRenderer' : undefined }
    },
    {
      name: 'uomId',
      type: FormItemType.PICK_LIST,
      label: 'UOM',
      tableColDef: { flex: 1 },
      formItemProps: { options: uoms, optionsKeyField: 'id', optionsNameField: 'name' }
    },
    { name: 'activationDate', type: FormItemType.DATE },
    { name: 'expirationDate', type: FormItemType.DATE },
    { name: 'expirationLogic', type: FormItemType.TEXT },
    { name: 'balance', type: FormItemType.NUMBER },
    { name: 'carryOver', type: FormItemType.CHECKBOX, formItemProps: { span: 6 } },
    { name: 'topupAllowed', type: FormItemType.CHECKBOX }
  ];
  return metadata.map((item) => ({
    ...item,
    formItemProps: {
      ...item.formItemProps,
      rules: [{ required: !['carryOver', 'topupAllowed'].includes(item.name as string) }]
    }
  }));
};

export const getWalletTransactionMetadata = ({ uoms, wallets }: { uoms: IUnitOfMeasure[]; wallets?: Wallet[] }) => {
  const metadata: IMetadataV2[] = [
    { name: 'status', type: FormItemType.TEXT },
    {
      name: 'uomId',
      type: FormItemType.PICK_LIST,
      label: 'UOM',
      formItemProps: { options: uoms, optionsKeyField: 'id', optionsNameField: 'name' }
    },
    {
      name: 'billingScheduleId',
      type: FormItemType.PICK_LIST,
      label: 'Billing Schedule',
      formItemProps: { options: [], optionsKeyField: 'id', optionsNameField: 'name' }
    },
    {
      name: 'transactionType',
      type: FormItemType.PICK_LIST,
      formItemProps: { options: [{ value: 'Deduction' }, { value: 'TopUp' }] }
    },
    { name: 'consumedUOM', type: FormItemType.NUMBER },
    { name: 'balanceAfter', type: FormItemType.NUMBER },
    { name: 'transactionDate', type: FormItemType.DATE }
  ];
  if (wallets) {
    metadata.unshift({
      name: 'walletId',
      type: FormItemType.PICK_LIST,
      formItemProps: { options: wallets, optionsKeyField: 'id', optionsNameField: 'id' }
    });
  }

  return metadata;
};
