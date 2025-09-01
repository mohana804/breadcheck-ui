import { SelectHTMLAttributes } from 'react';

import { ICellRendererParams } from 'ag-grid-community';
import { map } from 'lodash';

export const selectCellRenderer = ({
  field,
  options,
  params,
  optionsKeyField = 'id',
  optionsNameField = 'name'
}: {
  field: string;
  options: any[];
  optionsKeyField?: string;
  optionsNameField?: string;
  params: ICellRendererParams;
} & SelectHTMLAttributes<HTMLSelectElement>) => {
  return (
    <select
      onChange={(e) => {
        params.node.setDataValue(field, e.target.value);
      }}
      className="table-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      value={params.value}
    >
      <option value={undefined}>--Empty--</option>
      {map(options, (op) => (
        <option key={op[optionsKeyField]} value={op[optionsKeyField]}>
          {op[optionsNameField]}
        </option>
      ))}
    </select>
  );
};
