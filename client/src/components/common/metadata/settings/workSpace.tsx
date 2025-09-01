import { FieldDataTypes } from '@/constants/app';
import { commonColumns } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getWorkspaceMetadata = ({ typeOptions = [], statusOptions = [] }: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Name',
      minWidth: 210,
      pinned: 'left',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Type',
      options: typeOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Status',
      options: statusOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};

export const getTabConfigMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'tabName',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      hide: false,
      label: 'Tab Name',
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'workspaceName',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      hide: false,
      label: 'Workspace Name',
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'icon',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      hide: false,
      label: 'Icon',
      options: [],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'personalAccess',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      hide: false,
      label: 'Personal Access',
      options: [{ value: 'anyone', label: 'Anyone' }],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'active',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      hide: false,
      label: 'Active',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};

export const getFieldMapperMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'fieldName',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      hide: false,
      label: 'Field Name',
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'mappedField',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      hide: false,
      label: 'Mapped Field',
      options: [],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      hide: false,
      label: 'Type',
      options: [],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};

export const getAutomationRuleMetadata = () => [
  {
    cellClass: 'cell',
    name: 'ruleName',
    type: FieldDataTypes.input,
    isEditable: true,
    isViewable: true,
    hide: false,
    label: 'Rule Name',
    rules: [{ required: true }],
    span: 12
  },
  {
    cellClass: 'cell',
    name: 'workflow',
    type: FieldDataTypes.picklist,
    isEditable: true,
    isViewable: true,
    hide: false,
    label: 'Workflow',
    options: [],
    optionsKeyField: 'value',
    optionsNameField: 'label',
    span: 12
  },
  {
    cellClass: 'cell',
    name: 'owner',
    type: FieldDataTypes.picklist,
    isEditable: true,
    isViewable: true,
    hide: false,
    label: 'Owner',
    options: [],
    optionsKeyField: 'value',
    optionsNameField: 'label',
    span: 12
  }
];
