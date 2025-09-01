import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { CrmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getAccountMetadata = ({
  accountOptions,
  accountManagerOptions,
  entityDef,
  openedEntity,
  selectionMap,
  tagOptions,
  territoryOptions
}: any) => {
  const statusOptions = selectionMap?.[SelectionNames.Crm.Account.status];
  const typeOptions = selectionMap?.[SelectionNames.Crm.Account.type];
  const creditHoldOptions = selectionMap?.[SelectionNames.Crm.Account.credit_hold];
  const shippingHoldOptions = selectionMap?.[SelectionNames.Crm.Account.shipping_hold];
  const partnerTypeOptions = selectionMap?.[SelectionNames.Crm.Account.partner_type];
  const industryOptions = selectionMap?.[SelectionNames.Crm.industry];

  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      canFilter: true,
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      checkbox: true,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'id',
      type: FieldDataTypes.picklist,
      hide: true,
      // isEditable: openedEntity === CrmRenderType.Account,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('id'),
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'accountNumber',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('accountNumber'),
      entityType: 'accountNumber',
      minWidth: 150,
      pathToObject: RouteNames.Crm.account,
      isRelatedEntity: true,
      relatedEntityId: 'id',
      relatedEntityType: CrmType.accounts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Account.status,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'businessActivities',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('businessActivities'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('isLatest'),
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'parentAccountId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: openedEntity === CrmRenderType.Account,
      isViewable: false,
      label: nameLabelMap?.get('parentAccountName'),
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'parentAccountName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('parentAccountName'),
      minWidth: 150,
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'parentAccountId',
      relatedEntityType: CrmType.accounts,
      entityType: 'parentAccountName',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('type'),
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Account.type,
      entityType: 'accountType',
      tagColor: 'purple',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'taxIdRegistrationNumber',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('taxIdRegistrationNumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'jurisdiction',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('jurisdiction'),
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'industry',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('industry'),
      options: industryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.industry,
      entityType: 'industry',
      tagColor: 'blue',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountSource',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('accountSource'),
      entityType: 'accountSource',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountManager',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('accountManager'),
      options: accountManagerOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      pathToObject: RouteNames.Rbac.user,
      isRelatedEntity: true,
      relatedEntityId: 'name',
      relatedEntityType: 'users',
      entityType: 'user',
      isPrimaryColor: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'annualRevenue',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('annualRevenue'),
      entityType: 'annualRevenue',
      span: 12,
      isCurrencyFormat: true
    },
    {
      cellClass: 'cell',
      name: 'employeesCount',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('employeesCount'),
      entityType: 'employeesCount',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'creditHold',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('creditHold'),
      options: creditHoldOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Account.credit_hold,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shippingHold',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('shippingHold'),
      options: shippingHoldOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Account.shipping_hold,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'partnerType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('partnerType'),
      options: partnerTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Account.partner_type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'communicationPreferences',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('communicationPreferences'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountWebsite',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('accountWebsite'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountLogoUrl',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('accountLogoUrl'),
      span: 12
    },
    {
      cellClass: 'cell',
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('ownerId'),
      name: 'ownerId',
      options: [],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12,
      type: FieldDataTypes.picklist
    },
    {
      cellClass: 'cell',
      name: 'ownerName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: nameLabelMap?.get('ownerName'),
      relatedEntityId: 'ownerId',
      relatedEntityType: CrmType.accounts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'territoryId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: 'Customer Team',
      options: territoryOptions,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'territoryName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'Customer Team',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};

export const getAccountCatalogMetadata = ({ isEdit = false }: { isEdit: boolean }) => {
  const cols = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Name',
      span: 12,
      checkboxSelection: isEdit,
      headerCheckboxSelection: isEdit
    },
    {
      cellClass: 'cell',
      name: 'version',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Version',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'rank',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Rank',
      span: 12
    },
    {
      name: 'masterPriceBook',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      span: 12
    }
  ];
  return cols;
};
