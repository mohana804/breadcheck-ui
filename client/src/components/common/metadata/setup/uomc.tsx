import { uniqBy } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { IUnitOfMeasure } from '@/types/setup/uom';

export const getUomcMetadata = ({
  entityDef,
  uomOptions
}: {
  entityDef: any;
  selectionMap?: any;
  uomOptions?: IUnitOfMeasure[];
  sourceUomId?: string;
}) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const usageTypeOptions = uniqBy(uomOptions || [], 'usageType');

  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      label: nameLabelMap?.get('name'),
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      name: 'usageType',
      type: FieldDataTypes.picklist,
      hide: false,
      label: nameLabelMap?.get('usageType'),
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      options: usageTypeOptions,
      optionsKeyField: 'usageType',
      optionsNameField: 'usageType',
      span: 12
    },
    {
      name: 'expression',
      type: FieldDataTypes.input,
      hide: true,
      label: nameLabelMap?.get('expression'),
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      name: 'value',
      type: FieldDataTypes.inputNumber,
      hide: true,
      label: nameLabelMap?.get('expression'),
      isEditable: false,
      isViewable: true,
      span: 12
    }
  ];
  return [...cols];
};
export const getUomcListMetadata = ({
  idx,
  entityDef,
  selectionMap
}: {
  idx: string;
  entityDef?: any;
  selectionMap?: any;
}) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      name: [idx, 'sourceUoM'],
      type: FieldDataTypes.input,
      hide: false,
      label: 'Source UOM',
      isDisabled: true,
      isEditable: true,
      isViewable: true,
      span: 6
    },
    {
      cellClass: 'cell',
      name: [idx, 'operator'],
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('operator'),
      options: selectionMap?.[SelectionNames.Setup.PriceRecipe.formula_operator],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 6
    },
    {
      name: [idx, 'targetUoM'],
      type: FieldDataTypes.input,
      hide: false,
      label: 'Target UOM',
      isDisabled: true,
      isEditable: true,
      isViewable: true,
      span: 6
    },

    {
      name: [idx, 'value'],
      type: FieldDataTypes.inputNumber,
      hide: false,
      label: nameLabelMap?.get('value'),
      isEditable: true,
      isViewable: true,
      span: 6
    }
  ];
  return [...cols];
};
