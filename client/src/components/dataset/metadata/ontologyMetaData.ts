import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const ontologyNameLabelMap = new Map();
ontologyNameLabelMap.set('name', 'Name');
ontologyNameLabelMap.set('description', 'Description');
ontologyNameLabelMap.set('createdBy', 'Created By');
ontologyNameLabelMap.set('createdDate', 'Created Date');
ontologyNameLabelMap.set('hasMapper', 'Has Mapper');
ontologyNameLabelMap.set('isActive', 'Is Active');
ontologyNameLabelMap.set('apiName', 'API Name');
ontologyNameLabelMap.set('import', 'Import Template');
ontologyNameLabelMap.set('rowNumber', 'Row Number');
ontologyNameLabelMap.set('sheetName', 'Sheet Name');

export const getOntologyMetadata = (importProps?: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyNameLabelMap?.get('name'),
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
      label: ontologyNameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: false }],
      isViewable: true,
      label: ontologyNameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'hasMapper',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: ontologyNameLabelMap?.get('hasMapper'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'apiName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: ontologyNameLabelMap?.get('apiName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'import',
      type: FieldDataTypes.image,
      importProps: importProps,
      hide: false,
      isEditable: false,
      isViewable: false,
      label: ontologyNameLabelMap?.get('import'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'rowNumber',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: ontologyNameLabelMap?.get('rowNumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sheetName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: ontologyNameLabelMap?.get('sheetName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdBy',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: ontologyNameLabelMap?.get('createdBy'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: ontologyNameLabelMap?.get('createdDate'),
      span: 12
    }
  ];
  return cols;
};

const fieldDefinitionNameLabelMap = new Map();
fieldDefinitionNameLabelMap.set('label', 'Label');
fieldDefinitionNameLabelMap.set('apiName', 'API Name');
fieldDefinitionNameLabelMap.set('fieldDataType', 'Data Type');
fieldDefinitionNameLabelMap.set('editable', 'Is Editable');
fieldDefinitionNameLabelMap.set('validations', 'Validations');

export const getOntologyFieldDefinitionMetadata = ({
  dataTypeOptions,
  onChangeDataType,
  validateOptions,
  onChangeValidation
}: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'label',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('label'),
      pinned: 'left',
      minWidth: 240,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'apiName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('apiName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'required',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('required'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'fieldDataType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('fieldDataType'),
      options: dataTypeOptions,
      optionsKeyField: 'displayName',
      optionsNameField: 'displayName',
      onChange: onChangeDataType,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'validations',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: fieldDefinitionNameLabelMap?.get('validations'),
      options: validateOptions,
      optionsKeyField: 'displayName',
      optionsNameField: 'displayName',
      onChange: onChangeValidation,
      span: 12
    }
  ];
  return cols;
};

export const ontologyFieldDefinitionNameLabelMap = new Map();
ontologyFieldDefinitionNameLabelMap.set('fields', 'Fields');
ontologyFieldDefinitionNameLabelMap.set('function', 'Function');
ontologyFieldDefinitionNameLabelMap.set('operator', 'Operator');
ontologyFieldDefinitionNameLabelMap.set('referenceObjType', 'Reference Object Type');
ontologyFieldDefinitionNameLabelMap.set('referenceObjValue', 'Reference Object Value');
ontologyFieldDefinitionNameLabelMap.set('referenceObjValueFieldDefField', 'Fields');
ontologyFieldDefinitionNameLabelMap.set('errorMessage', 'Error Message');
ontologyFieldDefinitionNameLabelMap.set('summarizedObject', 'Summarized Object');
ontologyFieldDefinitionNameLabelMap.set('value', 'Value');
ontologyFieldDefinitionNameLabelMap.set('sequence', 'Sequence');
ontologyFieldDefinitionNameLabelMap.set('getFromMasterObject', 'Load options from master object?');
ontologyFieldDefinitionNameLabelMap.set('masterObjectType', 'Reference Type');
ontologyFieldDefinitionNameLabelMap.set('masterOptions', 'Reference Value');
ontologyFieldDefinitionNameLabelMap.set('plName', 'List Name');

export const getOntologyFormulaFieldMetadata = ({
  functionOptions,
  onChangeFunction,
  operatorOptions,
  onChangeOperator,
  fieldOptions,
  onChangeField
}: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'function',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('function'),
      pinned: 'left',
      options: functionOptions,
      optionsKeyField: 'displayName',
      optionsNameField: 'displayName',
      onChange: onChangeFunction,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'operator',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('operator'),
      options: operatorOptions,
      optionsKeyField: 'displayName',
      optionsNameField: 'displayName',
      onChange: onChangeOperator,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'fields',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('fields'),
      options: fieldOptions,
      optionsKeyField: 'label',
      optionsNameField: 'label',
      onChange: onChangeField,
      picklistMode: 'multiple',
      span: 12
    }
  ];
  return cols;
};

export const getOntologyListFieldMetadata = ({
  masterObjectOptions,
  onMasterObjectOptionChange,
  masterOptions,
  onMasterOptionChange
}: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'getFromMasterObject',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('getFromMasterObject'),
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'masterObjectType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('masterObjectType'),
      options: masterObjectOptions,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      onChange: onMasterObjectOptionChange,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'masterOptions',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('masterOptions'),
      options: masterOptions,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      onChange: onMasterOptionChange,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'plName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('plName'),
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'value',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('value'),
      pinned: 'left',
      span: 12
    }
  ];
  return cols;
};

export const getOntologyReferenceFieldMetadata = ({
  referenceTypeOptions,
  onChangeReferenceType,
  referenceObjValueOptions,
  onChangeReferenceObjValue
}: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'referenceObjType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('referenceObjType'),
      pinned: 'left',
      options: referenceTypeOptions,
      optionsKeyField: 'displayName',
      optionsNameField: 'displayName',
      onChange: onChangeReferenceType,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'referenceObjValue',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('referenceObjValue'),
      options: referenceObjValueOptions,
      optionsKeyField: 'objectName',
      optionsNameField: 'objectName',
      onChange: onChangeReferenceObjValue,
      span: 12
    }
  ];
  return cols;
};

export const getOntologyRollupSummaryFieldMetadata = ({
  summarizedObjectOptions,
  onChangesummarizedObject,
  operatorOptions,
  onChangeOperator,
  valueOptions,
  onChangevalue
}: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'summarizedObject',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('summarizedObject'),
      pinned: 'left',
      options: summarizedObjectOptions,
      optionsKeyField: 'name',
      optionsNameField: 'name',
      onChange: onChangesummarizedObject,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'operator',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('operator'),
      options: operatorOptions,
      optionsKeyField: 'displayName',
      optionsNameField: 'displayName',
      onChange: onChangeOperator,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'value',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('value'),
      options: valueOptions,
      optionsKeyField: 'apiName',
      optionsNameField: 'labelName',
      onChange: onChangevalue,
      span: 12
    }
  ];
  return cols;
};

export const getOntologySequenceFieldMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'sequence',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: ontologyFieldDefinitionNameLabelMap?.get('sequence'),
      pinned: 'left',
      span: 12
    }
  ];
  return cols;
};
