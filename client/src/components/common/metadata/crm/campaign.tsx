import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getCampaignMetadata = ({ campaignOptions, entityDef, selectionMap, tagOptions }: any) => {
  const statusOptions = selectionMap?.[SelectionNames.Crm.Campaign.status];
  const typeOptions = selectionMap?.[SelectionNames.Crm.Campaign.type];
  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];

  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      checkbox: true,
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
      canFilter: true,
      cellClass: 'cell',
      name: 'campaignType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('campaignType'),
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Campaign.type,
      entityType: 'campaignType',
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
      isViewableOnModal: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Campaign.status,
      entityType: 'status',
      span: 12,
      tagColor: 'cyan'
    },
    {
      cellClass: 'cell',
      name: 'parentCampaignId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('parentCampaignName'),
      options: campaignOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      pathToObject: RouteNames.Crm.campaign,
      relatedEntityType: CrmType.campaigns,
      entityType: 'parentCampaignName',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'parentCampaignName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('parentCampaignName'),
      minWidth: 150,
      relatedEntityId: 'parentCampaignId',
      relatedEntityType: CrmType.accounts,
      entityType: 'parentCampaignName',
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
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('startDate'),
      entityType: 'startDate',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('endDate'),
      entityType: 'endDate',
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'budgetedCost',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('budgetedCost'),
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'actualCost',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('actualCost'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'numberOfConvertedLeads',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('numberOfConvertedLeads'),
      entityType: 'numberOfConvertedLeads',
      span: 12
    },
    // {
    //   cellClass: "cell",
    //   name: "currencyId",
    //   type: FieldDataTypes.input,
    //   hide: true,
    //   isEditable: true,
    //   isRequired: false,
    //   isViewable: true,
    //   label: "Currency Id",
    // span: 12
    // },
    {
      cellClass: 'cell',
      name: 'expectedRevenue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('expectedRevenue'),
      entityType: 'expectedRevenue',
      isCurrencyFormat: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'numberOfLeads',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('numberOfLeads'),
      entityType: 'numberOfLeads',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'numberOfOpportunities',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('numberOfOpportunities'),
      entityType: 'numberOfOpportunities',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'amountAllOpportunities',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('amountAllOpportunities'),
      entityType: 'amountAllOpportunities',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'amountWonOpportunities',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('amountWonOpportunities'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'numberOfWonOpportunities',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('numberOfWonOpportunities'),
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
      isViewable: false,
      isViewableOnModal: true,
      label: nameLabelMap?.get('ownerName'),
      relatedEntityId: 'ownerId',
      relatedEntityType: CrmType.accounts,
      entityType: 'ownerName',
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
    }
  ];
  return [...cols, ...commonColumns];
};
