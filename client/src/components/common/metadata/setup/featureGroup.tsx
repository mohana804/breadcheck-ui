import { PlusOutlined } from '@ant-design/icons';
import { ICellRendererParams } from 'ag-grid-community';
import { Button } from 'antd';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getFeatureGroupMetadata = ({
  entityDef,
  productOptions,
  tagOptions,
  onAddParentProduct,
  kvTagOptions,
  valuesOptions
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('name'),
      rules: [{ required: true }],
      minWidth: 260,
      pinned: 'left',
      span: 12,
      isShowTooltip: true
    },
    {
      cellClass: 'cell',
      name: 'featureGroupName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('featureGroupName'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      // rules: [{ required: true }],
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('isActive'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'searchable',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('searchable'),
      span: 6
    },
    {
      cellClass: 'name',
      name: 'featureXTemplateId',
      rules: [{ required: true }],
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Parent Product',
      labelRenderer: (
        <>
          Parent Product <Button className="ml-2" icon={<PlusOutlined />} size="small" onClick={onAddParentProduct} />
        </>
      ),
      options: productOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12,
      size: 'large'
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: false,
      mode: 'tags',
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12,
      size: 'large'
    },
    {
      cellClass: 'cell',
      name: 'kvTags',
      type: FieldDataTypes.picklistKey,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: 'Key and Value',
      options: valuesOptions,
      keyOptions: kvTagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
  // return [...cols];
};

export const getFGrpToProductAssociationMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'productName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('productName'),
      span: 12,
      size: 'large'
    },
    {
      cellClass: 'cell',
      name: 'currencyIsoCode',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('currencyIsoCode'),
      span: 12,
      size: 'large'
    }
  ];

  return cols;
};

export const getFeatureMetadata = (selectionMap?: any) => {
  const typeOptions = selectionMap?.[SelectionNames.Setup.Product.type];
  const cols: IMetadata[] = [
    {
      name: 'productName',
      checkbox: true,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Feature',
      span: 12,
      minWidth: 200
    },
    {
      name: 'productCode',
      hide: false,
      isEditable: true,
      isViewable: true,
      span: 12
    },
    {
      name: 'listPrice',
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'List Price',
      span: 12
    },
    {
      name: 'type',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'hasattributes',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      span: 6
    }
  ];

  return cols;
};

const checkboxRenderer = (params: ICellRendererParams) => {
  const checked = !!params.value;
  return (
    <div className="pl-1">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => params.node.setData({ ...params.data, [params.colDef?.field || '']: e.target.checked })}
      />
    </div>
  );
};

export const getProductFeatureStepMetadata = () => {
  const cols: IMetadata[] = [
    { name: 'productName', checkbox: true, isEditable: true, isViewable: true, label: 'Feature', minWidth: 200 },
    { name: 'productCode', isEditable: true, isViewable: true },
    { name: 'listPrice', isEditable: true, isViewable: true, label: 'List Price' },
    { name: 'addOn', isEditable: true, isViewable: true, cellRenderer: checkboxRenderer },
    { name: 'default', isEditable: true, isViewable: true, cellRenderer: checkboxRenderer }
  ];

  return cols;
};

export const getAsscFeatureWithAttribute = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'featureName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('featureName'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'attributeGroupName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('attributeGroupName'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'attributeName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('attributeName'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'attributeValueName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('attributeValueName'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'isCustomizable',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('isCustomizable'),
      span: 6
    }
  ];
  return cols;
};

export const getProductToFGrpAssociationMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'featureGroupName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('featureGroupName'),
      span: 12,
      size: 'large'
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 12,
      size: 'large'
    }
  ];

  return cols;
};
