import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getContractMetadata = ({ accountOptions, entityDef, selectionMap }: any) => {
  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];
  const typeOptions = selectionMap?.[SelectionNames.Clm.Contract.type];
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 260,
      // pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'account',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('account'),
      defaultValue: '6b8b7cfd-316d-4bc2-b033-206b2fa2d2aa',
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      isDisabled: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('accountName'),
      minWidth: 100,
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'accountId',
      relatedEntityType: CrmType.accounts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('startDate'),
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('endDate'),
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('type'),
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Clm.Contract.type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'currencyIsoCode',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Currency',
      options: currencyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.currency,
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};
