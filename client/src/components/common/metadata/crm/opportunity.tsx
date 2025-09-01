import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';

export const getOppMetadata = ({
  accountOptions,
  campaignOptions,
  entityDef,
  leadOptions,
  opportunityOptions,
  parentType,
  selectionMap,
  tagOptions,
  stageOptionType
}: any) => {
  const stageOptions =
    selectionMap?.[
      !stageOptionType
        ? SelectionNames.Crm.Opportunity.stage
        : stageOptionType === 'open'
          ? SelectionNames.Crm.Opportunity.stage_open
          : SelectionNames.Crm.Opportunity.stage_closed
    ];

  const statusOptions = selectionMap?.[SelectionNames.Crm.Opportunity.status];
  const typeOptions = selectionMap?.[SelectionNames.Crm.Opportunity.type];
  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];
  const leadSrcOptions = selectionMap?.[SelectionNames.Crm.lead_source];
  const probOfCloseOptions = selectionMap?.[SelectionNames.Crm.Opportunity.probability_of_close];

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
      canFilter: true,
      cellClass: 'cell',
      name: 'accountId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: parentType !== crm_types.accounts,
      isViewable: false,
      label: nameLabelMap?.get('accountName'),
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
      canFilter: true,
      cellClass: 'cell web-cell',
      name: 'opportunityNumber',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('opportunityNumber'),
      entityType: 'opportunityNumber',
      minWidth: 120,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'opportunityType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('opportunityType'),
      minWidth: 120,
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Opportunity.type,
      entityType: 'opportunityType',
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
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell web-cell',
      name: 'opportunityStage',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('opportunityStage'),
      minWidth: 120,
      options: stageOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Opportunity.stage,
      entityType: 'opportunityStage',
      span: 12,
      tagColor: 'volcano'
    },
    {
      cellClass: 'cell',
      name: 'leadSource',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('leadSource'),
      options: leadSrcOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.lead_source,
      entityType: 'leadSource',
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
      isCurrencyFormat: true,
      name: 'salesAmount',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('salesAmount'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customerBudget',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('customerBudget'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'expectedCloseDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('expectedCloseDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'probabilityOfClose',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('probabilityOfClose'),
      options: probOfCloseOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'campaignId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: parentType !== crm_types.campaigns,
      isViewable: false,
      label: nameLabelMap?.get('campaignName'),
      options: campaignOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'campaignName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('campaignName'),
      minWidth: 100,
      pathToObject: RouteNames.Crm.campaign,
      relatedEntityId: 'campaignId',
      relatedEntityType: CrmType.campaigns,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'leadId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: parentType !== crm_types.leads,
      isViewable: false,
      label: nameLabelMap?.get('leadName'),
      options: leadOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'leadName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('leadName'),
      minWidth: 100,
      pathToObject: RouteNames.Crm.lead,
      relatedEntityId: 'leadId',
      relatedEntityType: CrmType.leads,
      entityType: CrmType.leads,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'parentOpportunity',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('parentOpportunity'),
      options: opportunityOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'parentOpportunityName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('parentOpportunityName'),
      minWidth: 200,
      pathToObject: RouteNames.Crm.opportunity,
      relatedEntityId: 'parentOpportunityName',
      relatedEntityType: CrmType.opportunities,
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
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'notes',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('notes'),
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.picklist,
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
      minWidth: 120,
      relatedEntityId: 'ownerId',
      relatedEntityType: CrmType.opportunities,
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};

export const getOppTeamMetadata = ({ contactOptions, delegationOptions, entityDef, roleOptions }: any) => {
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
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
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
      cellClass: 'cell',
      name: 'delegationUser',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('delegationUser'),
      options: delegationOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'primary',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('primary'),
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
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('contactName'),
      pathToObject: RouteNames.Crm.contact,
      relatedEntityId: 'contactId',
      relatedEntityType: CrmType.opp_teams,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'roleId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('roleId'),
      options: roleOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'roleName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('roleName'),
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'roleId',
      relatedEntityType: CrmType.opp_teams,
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
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'notes',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('notes'),
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
};

export const getOppProdMetadata = ({ entityDef, selectionMap }: any) => {
  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];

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
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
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
      cellClass: 'cell',
      name: 'productID',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('productID'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('productName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productCode',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('productCode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'unitPrice',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('unitPrice'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quantity',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('quantity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalPrice',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('totalPrice'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'associatedOpportunityID',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('associatedOpportunityID'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'currencyId',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('currencyId'),
      options: currencyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.currency,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isBundle',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('isBundle'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priceIncluded',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('priceIncluded'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'parentProductId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('parentProductId'),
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
    }
  ];
  return [...cols, ...commonColumns];
};
