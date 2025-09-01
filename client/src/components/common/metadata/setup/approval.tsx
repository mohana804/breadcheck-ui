import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getApprovalProcessMetadata = ({
  entityDef,
  selectionMap,
  isTypeParallel,
  kvTagOptions,
  valuesOptions
}: any) => {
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
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      // rules: [{ required: true }],
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sequence',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('sequence'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'approvalType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('approvalType'),
      options: selectionMap?.[SelectionNames.Approval.type],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'approvalCriteria',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: isTypeParallel,
      isViewable: true,
      label: 'Approval Criteria',
      options: selectionMap?.[SelectionNames.Approval.criteria] as any[],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'kvTags',
      type: FieldDataTypes.picklistKey,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Key and Value',
      options: valuesOptions,
      keyOptions: kvTagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];

  return cols;
};

export const getApprovalCriteriaMetadata = ({ entityDef, selectionMap, targetObject }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const typeOptions = selectionMap?.[SelectionNames.Clm.Contract.type];

  const getObjectField = (): IMetadata => ({
    cellClass: 'cell',
    name: 'object',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: 'Target Object',
    options: selectionMap?.[SelectionNames.Approval.target_object],
    optionsKeyField: 'selectValue',
    optionsNameField: 'displayName',
    rules: [{ required: true }],
    span: 12
  });

  const getFieldField = (): IMetadata => ({
    cellClass: 'cell',
    name: 'field',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('field'),
    options: [],
    optionsKeyField: 'key',
    optionsNameField: 'value',
    rules: [{ required: true }],
    span: 12
  });

  const getOperatorField = (): IMetadata => ({
    cellClass: 'cell',
    name: 'operator',
    type: FieldDataTypes.picklist,
    hide: true,
    isEditable: true,
    isViewable: false,
    label: nameLabelMap?.get('operator'),
    options: selectionMap?.[SelectionNames.Approval.operator],
    optionsKeyField: 'selectValue',
    optionsNameField: 'displayName',
    rules: [{ required: true }],
    span: 12
  });

  const getValueField = (): IMetadata => ({
    cellClass: 'cell',
    name: 'value',
    type: FieldDataTypes.inputNumber,
    hide: true,
    isEditable: true,
    isViewable: false,
    label: nameLabelMap?.get('value'),
    rules: [{ required: true }],
    span: 12
  });

  const getEntryCriteriaField = (): IMetadata => ({
    cellClass: 'cell',
    name: 'entryCriteria',
    type: FieldDataTypes.inputNumber,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('entryCriteria'),
    span: 12
  });

  const getTypeField = (): IMetadata => ({
    cellClass: 'cell',
    name: 'contractType',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    isViewableOnModal: true,
    label: nameLabelMap?.get('contractType'),
    options: typeOptions,
    optionsKeyField: 'selectValue',
    optionsNameField: 'displayName',
    selectionObjectName: SelectionNames.Clm.Contract.type,
    span: 12,
    tagColor: 'geekblue'
  });

  const cols: IMetadata[] = [
    getObjectField(),
    getFieldField(),
    getOperatorField(),
    getValueField(),
    getEntryCriteriaField(),
    ...(targetObject === 'Contract' ? [getTypeField()] : [])
  ];
  return [...cols, ...commonColumns];
  // return cols;
};

export const getProcessStepMetadata = ({ entityDef, selectionMap }: any) => {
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
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'stepCriteria',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Step Criteria',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'dependentStepId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Dependency On',
      options: [],
      optionsKeyField: 'key',
      optionsNameField: 'value',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      // rules: [{ required: true }],
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'IF',
      type: FieldDataTypes.empty,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('targetObject'),
      span: 1
    },
    {
      cellClass: 'cell',
      name: 'object',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Object',
      isDisabled: true,
      span: 11
    },
    {
      cellClass: 'cell',
      name: 'IS',
      type: FieldDataTypes.empty,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('targetObject'),
      span: 1
    },
    {
      cellClass: 'cell',
      name: 'operator',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('operator'),
      options: selectionMap?.[SelectionNames.Approval.operator],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 5
    },
    {
      cellClass: 'cell',
      name: 'value',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('value'),
      optionsKeyField: 'key',
      optionsNameField: 'value',
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'roleId',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Approver Role',
      options: [],
      optionsKeyField: 'key',
      optionsNameField: 'value',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'userId',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Approver User',
      options: [],
      optionsKeyField: 'key',
      optionsNameField: 'value',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'dueDateCondition',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Due Date',
      options: [],
      optionsKeyField: 'key',
      optionsNameField: 'value',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'days',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('days'),
      span: 12
    }
  ];
  return [...cols];
};
