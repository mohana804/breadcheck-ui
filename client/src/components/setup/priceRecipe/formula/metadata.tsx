import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';
import { ISelectionOptions } from '@/types/metabench/metabench';

export const getFormulaExpressionsMetadata = ({
  referenceFields,
  selectionOptions
}: {
  referenceFields: string[];
  selectionOptions: ISelectionOptions;
}) => {
  const cols: IMetadata[] = [
    {
      name: 'componentType',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      span: 12,
      options: [
        { value: 'FIELD', label: 'Field' },
        { value: 'VALUE', label: 'Value' },
        { value: 'OPERATOR', label: 'Operator' },
        { value: 'PARENTHESIS', label: 'Parenthesis' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label'
    },
    {
      name: 'referenceObject',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      span: 6,
      options: [
        { value: 'PLI', label: 'Price List Item' },
        { value: 'lineItem', label: 'Line Item' },
        { value: 'product', label: 'Product' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label'
    },
    {
      name: 'referenceField',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      span: 6,
      options: referenceFields.map((field) => ({ value: field, label: field })),
      optionsKeyField: 'value',
      optionsNameField: 'label'
    },
    {
      name: 'operator',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      span: 12,
      options: selectionOptions[SelectionNames.Setup.PriceRecipe.formula_operator],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName'
    },
    {
      name: 'numericValue',
      type: FieldDataTypes.inputNumber,
      isEditable: true,
      isViewable: false,
      span: 12
    },
    {
      name: 'parenthesisType',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      span: 12,
      options: [
        { value: 'OPEN', label: 'Open' },
        { value: 'CLOSE', label: 'Close' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label'
    }
  ];
  return cols;
};
