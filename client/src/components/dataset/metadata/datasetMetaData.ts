import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const datasetNameLabelMap = new Map();
datasetNameLabelMap.set('name', 'Name');
datasetNameLabelMap.set('description', 'Description');
datasetNameLabelMap.set('ontologyId', 'Ontology');
datasetNameLabelMap.set('createdBy', 'Created By');
datasetNameLabelMap.set('createdDate', 'Created Date');
datasetNameLabelMap.set('hasMapper', 'Has Mapper');
datasetNameLabelMap.set('isActive', 'Is Active');
datasetNameLabelMap.set('apiName', 'API Name');
datasetNameLabelMap.set('import', 'Import Template');
datasetNameLabelMap.set('rowNumber', 'Row Number');
datasetNameLabelMap.set('sheetName', 'Sheet Name');
datasetNameLabelMap.set('stdObjectMappingRequired', 'Allow import data to existing tables?');

export const getDatasetMetadata = ({ ontologyOptions, onChangeOntology, importProps }: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: datasetNameLabelMap?.get('name'),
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
      label: datasetNameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ontologyId',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: false,
      label: datasetNameLabelMap?.get('ontologyId'),
      options: ontologyOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      onChange: onChangeOntology,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ontologyName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: datasetNameLabelMap?.get('ontologyName'),
      isRelatedEntity: true,
      pathToObject: '/dashboard/dataset/ontology',
      relatedEntityId: 'ontologyId',
      relatedEntityType: 'dataset',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdBy',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: datasetNameLabelMap?.get('createdBy'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: datasetNameLabelMap?.get('createdDate'),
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
      label: datasetNameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'hasMapper',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: datasetNameLabelMap?.get('hasMapper'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'apiName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: datasetNameLabelMap?.get('apiName'),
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
      label: datasetNameLabelMap?.get('import'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'rowNumber',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: datasetNameLabelMap?.get('rowNumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sheetName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: datasetNameLabelMap?.get('sheetName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isStdObjectMappingRequired',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: datasetNameLabelMap?.get('isStdObjectMappingRequired'),
      span: 12
    }
  ];
  return cols;
};

export const fieldDefinitionNameLabelMap = new Map();
fieldDefinitionNameLabelMap.set('labelName', 'Template Column');
fieldDefinitionNameLabelMap.set('mappingLabelName', 'Ontology Field');
fieldDefinitionNameLabelMap.set('scopeDown', 'Scope Down');
fieldDefinitionNameLabelMap.set('entityName', 'Entity Name');
fieldDefinitionNameLabelMap.set('entityField', 'Entity Field');

export const getDatasetFieldDefinitionMetadata = ({
  mappingLabelNameOptions,
  onChangeMappingLabelName,
  entityNameOptions,
  onChangeEntityName
}: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'mappingLabelName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('mappingLabelName'),
      options: mappingLabelNameOptions,
      optionsKeyField: 'key',
      optionsNameField: 'value',
      onChange: onChangeMappingLabelName,
      pinned: 'left',
      span: 16
    },
    {
      cellClass: 'cell',
      name: 'labelName',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('labelName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'scopeDown',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('scopeDown'),
      span: 8
    },
    {
      cellClass: 'cell',
      name: 'entityName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('entityName'),
      options: entityNameOptions,
      optionsKeyField: 'apiName',
      optionsNameField: 'label',
      onChange: onChangeEntityName,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'entityField',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('entityField'),
      span: 12
    }
  ];
  return cols;
};
