import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';

export const getElementMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isRelatedEntityIcon: true,
      label: 'Name',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'timeUsage',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Time Usage',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'status',
      type: FieldDataTypes.switch,
      hide: false,
      isEditable: true,
      isViewable: true,
      isSwitchField: true,
      label: 'Status',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'objectType',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isApprovalStatus: true,
      isHideIcon: true,
      label: 'Object Type',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'blockType',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isApprovalStatus: true,
      isHideIcon: true,
      label: 'Block Type',
      sortable: false,
      span: 12
    }
  ];
  return [...cols];
};

export const getTemplateMetadata = () => {
  const cols = [
    {
      canFilter: true,
      cellClass: 'name-cell',
      name: 'title',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      checkbox: true,
      label: 'Title',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Created Date',
      sortable: false,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.switch,
      hide: false,
      isEditable: true,
      isViewable: true,
      isSwitchField: true,
      label: 'Status',
      sortable: false,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isApprovalStatus: true,
      isHideIcon: true,
      label: 'Type',
      sortable: false,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'author',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isApprovalStatus: true,
      isHideIcon: true,
      label: 'Author',
      sortable: false,
      isPrimaryColor: true,
      span: 12
    }
  ];
  return [...cols];
};

export const getPageManagerMetadata = () => {
  const cols = [
    {
      canFilter: true,
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      checkbox: true,
      label: 'Name',
      sortable: false,
      isPrimaryWithoutTag: true,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Created Date',
      sortable: false,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.switch,
      hide: false,
      isEditable: true,
      isViewable: true,
      isSwitchField: true,
      label: 'Status',
      sortable: false,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isApprovalStatus: true,
      isHideIcon: true,
      label: 'Type',
      sortable: false,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'createdBy',
      type: FieldDataTypes.input,
      isEditable: false,
      isViewable: true,
      label: 'Created By',
      isRelatedEntity: true,
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'accountId',
      relatedEntityType: CrmType.accounts,
      span: 12
    }
  ];
  return [...cols];
};
