import { InputHTMLAttributes } from 'react';

import { ICellRendererParams } from 'ag-grid-community';

export const inputCellRenderer = ({
  params,
  field,
  ...inputAttributes
}: { params: ICellRendererParams; field: string } & InputHTMLAttributes<HTMLInputElement>) => {
  return (
    <input
      placeholder="Enter"
      type="number"
      className="table-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      value={params.value}
      onInput={(e) => params.node.setDataValue(field, (e.target as HTMLInputElement).value)}
      {...inputAttributes}
    />
  );
};
