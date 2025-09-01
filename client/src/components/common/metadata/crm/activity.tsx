import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';

export const getActivityMetadata = ({
  accountOptions,
  campaignOptions,
  entityDef,
  leadOptions,
  opportunityOptions,
  parentType,
  selectionMap,
  tagOptions
}: any) => {
  const priorityOptions = selectionMap?.[SelectionNames.Crm.Activity.priority];
  const statusOptions = selectionMap?.[SelectionNames.Crm.Activity.status];
  const typeOptions = selectionMap?.[SelectionNames.Crm.Activity.type];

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
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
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
      selectionObjectName: SelectionNames.Crm.Activity.status,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priority',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('priority'),
      options: priorityOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Activity.priority,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('type'),
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Activity.type,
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
      name: 'dueDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('dueDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'assignedTo',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('assignedTo'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'relatedTo',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('relatedTo'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'location',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('location'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'duration',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('duration'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'reminder',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('reminder'),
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
      cellClass: 'cell',
      name: 'accountName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('accountName'),
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'accountId',
      relatedEntityType: CrmType.accounts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: parentType !== crm_types.opportunities,
      isViewable: false,
      label: nameLabelMap?.get('opportunityId'),
      options: opportunityOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('opportunityName'),
      pathToObject: RouteNames.Crm.opportunity,
      relatedEntityId: 'opportunityName',
      relatedEntityType: CrmType.opportunities,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'campaignId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: parentType !== crm_types.campaigns,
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
      label: nameLabelMap?.get('campaignName'),
      pathToObject: RouteNames.Crm.campaign,
      relatedEntityId: 'campaignId',
      relatedEntityType: CrmType.campaigns,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'leadId',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: parentType !== crm_types.leads,
      isViewable: false,
      label: nameLabelMap?.get('leadId'),
      options: leadOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'leadName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('leadName'),
      pathToObject: RouteNames.Crm.lead,
      relatedEntityId: 'leadId',
      relatedEntityType: CrmType.leads,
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
      name: 'comments',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('comments'),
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
