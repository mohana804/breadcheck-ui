import { ICellRendererParams } from 'ag-grid-community';

import { IMetadata } from '@/types/common';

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
export const getProductFeatureTableMetadata = () => {
  const cols: IMetadata[] = [
    { name: 'productName', checkbox: true, isEditable: true, isViewable: true, label: 'Feature', minWidth: 200 },
    { name: 'productCode', isEditable: true, isViewable: true },
    { name: 'listPrice', isEditable: true, isViewable: true, label: 'List Price' },
    { name: 'isAddon', isEditable: true, isViewable: true, cellRenderer: checkboxRenderer },
    { name: 'isDefaultAddon', isEditable: true, isViewable: true, cellRenderer: checkboxRenderer }
  ];

  return cols;
};
