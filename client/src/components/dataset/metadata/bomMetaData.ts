import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

const bomNameLabelMap = new Map();
bomNameLabelMap.set('name', 'Name');
bomNameLabelMap.set('description', 'Description');
bomNameLabelMap.set('datasetName', 'Dataset Name');
bomNameLabelMap.set('createdBy', 'Created By');
bomNameLabelMap.set('createdDate', 'Created Date');
bomNameLabelMap.set('entityName', 'Entity Name');
bomNameLabelMap.set('isActive', 'Is Active');

export const getBoMMetadata = ({ datasetOptions, onChangeDataset, entityOptions, onChangeEntity }: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: bomNameLabelMap?.get('name'),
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
      label: bomNameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'datasetName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: bomNameLabelMap?.get('datasetName'),
      options: datasetOptions,
      optionsKeyField: 'name',
      optionsNameField: 'name',
      onChange: onChangeDataset,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'entityName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: bomNameLabelMap?.get('entityName'),
      options: entityOptions,
      optionsKeyField: 'label',
      optionsNameField: 'name',
      onChange: onChangeEntity,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdBy',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: bomNameLabelMap?.get('createdBy'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: bomNameLabelMap?.get('createdDate'),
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
      label: bomNameLabelMap?.get('isActive'),
      span: 12
    }
  ];
  return cols;
};

export const fieldDefinitionNameLabelMap = new Map();
fieldDefinitionNameLabelMap.set('labelName', 'Ontology Field');
fieldDefinitionNameLabelMap.set('mappingLabelName', 'Template Column');
fieldDefinitionNameLabelMap.set('entityName', 'Entity Name');
fieldDefinitionNameLabelMap.set('entityField', 'Entity Field');
fieldDefinitionNameLabelMap.set('field', 'Field');
fieldDefinitionNameLabelMap.set('condition', 'Condition');

export const getBoMMatchingRuleMetadata = ({ fieldOptions, onChangeField }: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'field',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('field'),
      options: fieldOptions,
      optionsKeyField: 'key',
      optionsNameField: 'value',
      onChange: onChangeField,
      span: 12,
      mode: 'multiple'
    },
    {
      cellClass: 'cell',
      name: 'condition',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: fieldDefinitionNameLabelMap?.get('condition'),
      placeholder: 'Enter condition',
      span: 12
    }
  ];
  return cols;
};
