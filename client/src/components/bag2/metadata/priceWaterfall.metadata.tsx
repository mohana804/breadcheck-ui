import { ICellRendererParams } from 'ag-grid-community';
import { Tooltip } from 'antd';

import { FormItemType } from '@/components/common2/form/type/form.type';
import Checkbox from '@/components/custom/Checkbox';
import { Text } from '@/components/custom/Typography';
import { IMetadataV2 } from '@/types/metadata';

export const priceRecipeNameCellRenderer = (params: ICellRendererParams) => {
  if (params.data) {
    return (
      <Tooltip
        color="#fff"
        title={
          <Text level={2} className="text-[#333]">
            <span className="mr-2">Display Name:</span>
            {<b>{params.data?.displayName || '--'}</b>}
          </Text>
        }
      >
        <Text ellipsis>{params.value}</Text>
      </Tooltip>
    );
  }
};

export const getPriceWaterfallMetadata = () => {
  const cols: IMetadataV2[] = [
    {
      name: 'name',
      type: FormItemType.TEXT,
      tableColDef: { pinned: 'left', width: 250, cellRenderer: priceRecipeNameCellRenderer }
    },
    { name: 'appliedOnAmount', label: 'Actual Price', type: FormItemType.NUMBER, priceField: true },
    {
      name: 'adjustmentType',
      type: FormItemType.PICK_LIST,
      tagColorMapValue: { Recipe: 'purple', PricePoint: 'blue' }
    },
    { name: 'adjustmentValue', type: FormItemType.NUMBER, label: 'Value', priceField: true },
    { name: 'afterAdjustment', type: FormItemType.NUMBER, label: 'After Adjustment', priceField: true },
    { name: 'netPrice', type: FormItemType.NUMBER, priceField: true }
  ];
  return cols;
};

export const getEditPriceWaterfallMetadata = () => {
  const cols: IMetadataV2[] = [
    { name: 'adjustmentType', type: FormItemType.TEXT, tagColorMapValue: { PricePoint: 'blue', Recipe: 'purple' } },
    { name: 'adjustmentValue', type: FormItemType.TEXT },
    {
      name: 'enable',
      type: FormItemType.TEXT,
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) => {
          const { adjustmentType, isEnabled } = params.data;
          return adjustmentType === 'Recipe' ? (
            <Checkbox
              checked={isEnabled}
              onChange={(e) => params.node.setData({ ...params.data, isEnabled: e.target.checked })}
            />
          ) : (
            ''
          );
        }
      }
    }
  ];

  return cols;
};
