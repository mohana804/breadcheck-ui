import { PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import { FieldDataTypes } from '@/constants/app';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { IGroupTemplate } from '@/types/setup/group';

import { getEmptyColumn, getIsActiveColumn, getKvTagsColumn, getTagsColumn } from '../common';

export const getFeatureOfferingMetadata = ({
  entityDef,
  tagOptions,
  kvKeyOptions,
  kvValuesOptions,
  fromProduct
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const getNameColumn = (nameLabelMap: Map<string, string | undefined>) => ({
    cellClass: 'name-cell',
    name: 'name',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    rules: [{ required: true }],
    isViewable: true,
    label: nameLabelMap?.get('name'),
    minWidth: 300,
    span: 12
  });

  const cols: IMetadata[] = [
    ...(fromProduct ? [] : [getNameColumn(nameLabelMap)]),
    getIsActiveColumn({ label: nameLabelMap?.get('isActive') }),
    getEmptyColumn({ span: 12 }),
    getTagsColumn({ label: nameLabelMap?.get('tags'), tagOptions }),
    getKvTagsColumn({ kvValuesOptions, kvKeyOptions, label: nameLabelMap?.get('kvTags') || 'Kv Tags' })
  ];

  cols.push(getIsActiveColumn({ label: nameLabelMap?.get('isActive') }));
  return [...cols, ...commonColumns];
};

export const getFeatureOfferingMetadata_Old = ({
  foTemplates,
  // fxTemplates,
  onAddParentProduct
}: {
  foTemplates?: IGroupTemplate[];
  fxTemplates?: IGroupTemplate[];
  onAddParentProduct: any;
}) => {
  const metadata: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      // label: nameLabelMap?.get('name'),
      rules: [{ required: true }],
      minWidth: 260,
      pinned: 'left',
      span: 12,
      isShowTooltip: true
    },
    {
      name: 'foTemplateId',
      label: 'Product',
      labelRenderer: (
        <>
          Product <Button className="ml-2" icon={<PlusOutlined />} size="small" onClick={onAddParentProduct} />
        </>
      ),
      rules: [{ required: true }],
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      options: foTemplates,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'featureXTemplate',
      label: 'Parent FeatureX',
      rules: [{ required: true }],
      type: FieldDataTypes.input,
      isEditable: false,
      isViewable: true,
      span: 12
    }
  ];
  return metadata;
};
