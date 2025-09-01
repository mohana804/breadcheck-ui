import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';

export const getLeadMetadata = ({
  accountOptions,
  campaignOptions,
  contactOptions,
  entityDef,
  parentType,
  selectionMap,
  tagOptions
}: any) => {
  const statusOptions = selectionMap?.[SelectionNames.Crm.Lead.status];
  const leadSrcOptions = selectionMap?.[SelectionNames.Crm.lead_source];
  const industryOptions = selectionMap?.[SelectionNames.Crm.industry];
  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];

  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      checkbox: true,
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 210,
      pinned: 'left',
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
      canFilter: true,
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      isViewableOnModal: true,
      selectionObjectName: SelectionNames.Crm.Lead.status,
      entityType: 'status',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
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
      cellClass: 'cell',
      name: 'title',
      type: FieldDataTypes.input,
      hide: true,
      // icon: <GrStatusGood />,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('title'),
      entityType: 'title',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'firstName',
      type: FieldDataTypes.input,
      hide: true,
      // icon: <RiOpenSourceFill />,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('firstName'),
      entityType: 'firstName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'middleName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('middleName'),
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'lastName',
      type: FieldDataTypes.input,
      hide: true,
      // icon: <FiUsers />,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('lastName'),
      entityType: 'lastName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'suffix',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('suffix'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'address',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('address'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'annualRevenue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      // icon: <FaIndustry />,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('annualRevenue'),
      entityType: 'annualRevenue',
      isCurrencyFormat: true,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'company',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('company'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'numberOfEmployees',
      type: FieldDataTypes.inputNumber,
      hide: true,
      // icon: <CgWebsite />,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('numberOfEmployees'),
      entityType: 'numberOfEmployees',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'doNotCall',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('doNotCall'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'phone',
      type: FieldDataTypes.phoneNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('phone'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'mobilePhone',
      type: FieldDataTypes.phoneNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('mobilePhone'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'email',
      type: FieldDataTypes.input,
      rules: [{ type: 'email' }],
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('email'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'hasOptedOutOfEmail',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('hasOptedOutOfEmail'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'fax',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('fax'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'hasOptedOutOfFax',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('hasOptedOutOfFax'),
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'industry',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('industry'),
      options: industryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.industry,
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
    },
    {
      cellClass: 'cell',
      name: 'leadSource',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('leadSource'),
      options: leadSrcOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.lead_source,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'website',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('website'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'convertedDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('convertedDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: parentType !== crm_types.accounts,
      isViewable: false,
      label: nameLabelMap?.get('accountId'),
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'accountName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isRelatedEntity: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('accountName'),
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'accountId',
      relatedEntityType: CrmType.accounts,
      entityType: 'accountName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contactId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('contactId'),
      options: contactOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contactName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('contactName'),
      pathToObject: RouteNames.Crm.contact,
      relatedEntityId: 'contactId',
      relatedEntityType: CrmType.contacts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'campaignId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('campaignId'),
      options: campaignOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'campaignName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('campaignName'),
      pathToObject: RouteNames.Crm.campaign,
      relatedEntityId: 'campaignId',
      relatedEntityType: CrmType.campaigns,
      entityType: 'campaignName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'converted',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('converted'),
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
    },
    {
      cellClass: 'cell',
      name: 'ownerId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('ownerId'),
      options: [],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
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
    }
  ];
  return [...cols, ...commonColumns];
};
