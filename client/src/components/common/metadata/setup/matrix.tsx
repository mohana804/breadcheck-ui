import { Tag } from 'antd';
import { find, map } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { IGroupTemplate } from '@/types/setup/group';

export const getMatrixMetadata = ({ entityDef, selectionMap }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const usageRollUpFreqOptions = selectionMap?.[SelectionNames.Matrix.usage_rolup_frequency];
  const usageCollectionFreqOptions = selectionMap?.[SelectionNames.Matrix.usage_collection_frequency];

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
      name: 'productName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('productName'),
      isDisabled: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      // rules: [{ required: true }],
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'usageCollectionFrequency',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('usageCollectionFrequency'),
      options: usageCollectionFreqOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Matrix.adjustment_type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'usageRollUpFrequency',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('usageRollUpFrequency'),
      options: usageRollUpFreqOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Matrix.adjustment_type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('startDate'),
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('endDate'),
      span: 12,
      tagColor: 'red'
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
      name: 'enableDateRange',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('enableDateRange'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'stopProcessingMoreMatrices',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('stopProcessingMoreMatrices'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ruleType',
      type: FieldDataTypes.radio,
      hide: false,
      isEditable: false,
      isViewable: false,
      options: [
        { value: 'condition', label: 'Condition' },
        { value: 'dimension', label: 'Dimension' }
      ],
      label: nameLabelMap?.get('ruleType'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
};

//eslint-disable-next-line
export const getMatrixEntriesMetadata = ({ entityDef, selectionMap }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const adjTypeOptions = selectionMap?.[SelectionNames.Matrix.adjustment_type];
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'consumptionAttribute',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('consumptionAttribute'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'adjustedNetPrice',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('adjustedNetPrice'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'adjustmentType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('adjustmentType'),
      options: adjTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Matrix.adjustment_type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'adjustmentValue',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      options: [],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      label: nameLabelMap?.get('adjustmentValue'),
      span: 12
    }
  ];
  return [...cols];
};

export const matrixDimensionColumnDefs = ({
  hasCheckbox = false,
  displayMatrixName = false,
  allAttributeGroups
}: {
  hasCheckbox?: boolean;
  displayMatrixName?: boolean;
  allAttributeGroups?: IGroupTemplate[];
}) => {
  const cols: IMetadata[] = [
    ...(displayMatrixName
      ? [
          {
            name: 'matrixName',
            type: FieldDataTypes.input,
            label: 'Matrix Name',
            isEditable: true,
            isViewable: true
          }
        ]
      : []),
    {
      checkbox: hasCheckbox,
      name: 'name',
      type: FieldDataTypes.input,
      label: 'Name',
      isEditable: true,
      isViewable: true,
      minWidth: 120
    },
    {
      name: 'dimensionObject',
      type: FieldDataTypes.input,
      label: 'Object',
      isEditable: true,
      isViewable: true,
      minWidth: 120
    },
    {
      cellRenderer: (params: any) => {
        const d = params.data;
        const fields =
          d.dimensionObject === 'Attribute'
            ? d.attributeGroupDimensions.map(
                (field: any) => find(allAttributeGroups, (ag) => ag.id === field.groupTemplateId)?.name
              )
            : d.dimensionFields;
        return (
          <div className="flex flex-wrap gap-1">
            {map(fields, (field) => (
              <Tag key={field}>{field}</Tag>
            ))}
          </div>
        );
      },
      name: 'dimensionFields',
      type: FieldDataTypes.input,
      label: 'Field',
      isEditable: true,
      isViewable: true,
      minWidth: 140
    }
  ];
  return cols;
};
