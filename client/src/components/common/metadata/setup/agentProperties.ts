import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';

export const getAgentPropertiesMetadata = ({ selectionMap }: { selectionMap?: any }) => {
  const modelOptions = selectionMap?.[SelectionNames.Setup.Product.model];
  console.log({ selectionMap, modelOptions });
  const metadatas: IMetadata[] = [
    {
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      isEditable: false,
      isViewable: true,
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'model',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      options: modelOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.model,
      span: 24
    },
    {
      name: 'token',
      type: FieldDataTypes.inputNumber,
      isEditable: false,
      isViewable: true,
      span: 24
    },
    {
      name: 'executionTime',
      type: FieldDataTypes.inputNumber,
      isEditable: false,
      isViewable: true,
      span: 24
    },
    {
      name: 'duration',
      type: FieldDataTypes.inputNumber,
      isEditable: false,
      isViewable: true,
      span: 24
    }
  ];
  return metadatas;
};
