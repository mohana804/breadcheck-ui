import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getUomMetadata = ({ entityDef }: { entityDef: any }) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      rules: [{ required: true }],
      label: nameLabelMap?.get('name'),
      isEditable: true,
      isViewable: true,
      minWidth: 260,
      pinned: 'left',
      span: 24
    },
    {
      name: 'usageType',
      type: FieldDataTypes.input,
      hide: false,
      rules: [{ required: true }],
      label: nameLabelMap?.get('usageType'),
      isEditable: true,
      isViewable: true,
      span: 24
    },
    {
      name: 'measureUoM',
      type: FieldDataTypes.input,
      hide: false,
      rules: [{ required: true }],
      label: 'Measure UOM',
      isEditable: true,
      isViewable: true,
      span: 24
    }
    // {
    //   name: 'sourceUoM',
    //   type: FieldDataTypes.input,
    //   hide: false,
    //   label: 'Source UOM',
    //   isEditable: true,
    //   isViewable: true,
    //   span: 12
    // },
    // {
    //   name: 'targetUoM',
    //   type: FieldDataTypes.input,
    //   hide: false,
    //   label: 'Target UOM',
    //   isEditable: true,
    //   isViewable: true,
    //   span: 12
    // },
    // {
    //   name: 'expression',
    //   type: FieldDataTypes.input,
    //   hide: false,
    //   label: nameLabelMap?.get('expression'),
    //   isEditable: true,
    //   isViewable: true,
    //   span: 12
    // },
    // {
    //   name: 'value',
    //   type: FieldDataTypes.inputNumber,
    //   hide: false,
    //   label: nameLabelMap?.get('value'),
    //   isEditable: true,
    //   isViewable: true,
    //   span: 12
    // }
  ];
  return [...cols];
};
