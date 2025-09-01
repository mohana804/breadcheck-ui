import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getObjectMetadata = ({ entityDef, selectionMap }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const moduleOptions = selectionMap?.[SelectionNames.Metabench.rbac_resource_module];
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      span: 12,
      tagColor: 'blue'
    },
    {
      name: 'label',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('label'),
      span: 12,
      tagColor: 'purple'
    },
    {
      name: 'apiName',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('apiName'),
      span: 12,
      tagColor: 'volcano'
    },
    {
      name: 'objectType',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('objectType'),
      span: 12,
      tagColor: 'green'
    },
    {
      name: 'isPermissionAllowed',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isPermissionAllowed'),
      span: 8
    },
    {
      name: 'auditLoggingEnabled',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: 'Audit Logging Enabled',
      span: 8
    },
    {
      name: 'activityLoggingEnabled',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: 'Activity Logging Enabled',
      span: 8
    },
    {
      cellClass: 'cell',
      name: 'businessModule',
      type: FieldDataTypes.picklistTag,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Business Module',
      // rules: [{ required: true }],
      // isDisabled: true,
      options: moduleOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.model,
      span: 13,
      tagColor: 'blue'
    }
  ];
  return cols;
};

export const getFieldMetadata = ({ typeOptions }: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isDisabled: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Name',
      minWidth: 160,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'label',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      label: 'Label',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'apiName',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      isDisabled: true,
      rules: [{ required: true }],
      label: 'Api Name',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'fieldDataType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      isDisabled: true,
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      label: 'Type',
      span: 12
    },
    {
      name: 'editable',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      isDisabled: true,
      label: 'Editable',
      span: 12
    },
    {
      name: 'visible',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      isDisabled: true,
      label: 'Visible',
      span: 12
    },
    {
      name: 'required',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      isDisabled: true,
      label: 'Required',
      span: 12
    },
    {
      name: 'auditLoggingEnabled',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Audit Logging Enabled',
      span: 12
    },
    {
      name: 'activityLoggingEnabled',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      isDisabled: true,
      label: 'Activity Logging Enabled',
      span: 12
    },
    {
      name: 'fieldLength',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: true,
      isViewable: true,
      isDisabled: true,
      rules: [{ required: true }],
      label: 'Max Length',
      span: 12
    }
  ];
  return cols;
};
