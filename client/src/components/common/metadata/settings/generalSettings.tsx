import { ColDef, ICellRendererParams } from 'ag-grid-community';

import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

const checkboxRenderer = (params: ICellRendererParams) => {
  const checked = params.value ? params.value : false;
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

export const getGeneralSettingMetadata = (params: { editMode?: boolean; entity: string }) => {
  const { editMode = false, entity } = params;
  const cols: ColDef[] = [
    { field: 'name', pinned: 'left', minWidth: 160, rowDrag: true },
    {
      field: 'label',
      minWidth: 160,
      cellRenderer: editMode
        ? (params: ICellRendererParams) => (
            <input
              type="text"
              value={params.value}
              className="pl-1 table-input"
              onChange={(e) => params.node.setData({ ...params.data, label: e.target.value })}
            />
          )
        : null,
      suppressKeyboardEvent: () => true
    }
  ];

  if (editMode) {
    cols.push({ field: 'visibleInList', cellRenderer: checkboxRenderer });
    if (!['quote-bag', 'quote-catalog'].includes(entity)) {
      cols.push(
        { field: 'visibleInDetail', cellRenderer: checkboxRenderer },
        { field: 'editable', cellRenderer: checkboxRenderer },
        { field: 'required', cellRenderer: checkboxRenderer }
      );
    }
  }
  return cols;
};

export const getGeneralSettingQuoteBagFlagMetadata = () => {
  const cols: IMetadata[] = [
    {
      name: 'hasCostProfile',
      label: 'Cost Profile',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'hasQuoteWaterfall',
      label: 'Quote Waterfall',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'hasPriceGroup',
      label: 'Price Group',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'hasL1L2Groups',
      label: 'L1/L2 Groups',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'hasSummaryGroups',
      label: 'Summary Groups',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'hasCostComponents',
      label: 'Cost Components',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'hasWaterfall',
      label: 'Waterfall',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'hasAdjustments',
      label: 'Adjustments',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'hasMatrix',
      label: 'Matrix',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'hasConfigure',
      label: 'Configure',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    },
    {
      name: 'allowCurrencyChange',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 8
    }
  ];
  return cols;
};

export const getGeneralSettingQuoteOthersFlagMetadata = () => {
  const cols: IMetadata[] = [
    {
      name: 'priceSetting',
      label: 'Price Setting',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      options: [
        { label: 'Best Price', value: 'bestPrice' },
        { label: 'First Find', value: 'firstFind' }
      ],
      span: 12
    }
  ];
  return cols;
};

export const getGeneralSettingContractFlagMetadata = () => {
  const cols: IMetadata[] = [
    {
      name: 'priceSetting',
      label: 'Price Setting',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      options: [
        { label: 'Best Price', value: 'bestPrice' },
        { label: 'First Find', value: 'firstFind' },
        { label: 'Rank Based', value: 'rankBased' }
      ],
      span: 12
    }
  ];
  return cols;
};
