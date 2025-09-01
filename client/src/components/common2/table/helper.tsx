import React from 'react';

import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { isBoolean, isNumber, last, map, orderBy } from 'lodash';

import { IFieldDefinition } from '@/types/metabench/metabench';
import { IMetadataV2 } from '@/types/metadata';
import { convertDateToReadableFormat } from '@/utils/dateUtils';

import { FormItemType } from '../form/type/form.type';
import { Tag } from '../Tag';
import { RowActions, RowActionsProps } from './RowActions';

export type ConvertMetadataToColumnDefsParams = {
  metadata: IMetadataV2[];
  rowActions?: RowActionsProps['actions'];
  objectSettings?: IFieldDefinition[];
};
export const convertMetadataToColumnDefs = (params: ConvertMetadataToColumnDefsParams) => {
  const { metadata, rowActions, objectSettings } = params;
  let viewableFields: IMetadataV2[] = [];

  // If object settings are provided, use them to determine the order of the fields
  if (objectSettings) {
    objectSettings.forEach((fieldDef) => {
      const _metadata = metadata.find(
        ({ name }) =>
          (typeof name === 'string' ? name : String(last(name)) || '').toLowerCase() === fieldDef.name?.toLowerCase()
      );
      if (_metadata) {
        viewableFields.push({ ..._metadata, label: fieldDef.label, hideFromTable: false } as IMetadataV2);
      }
    });
    viewableFields = orderBy(viewableFields, 'sequenceNumber', 'asc');
  } else {
    viewableFields.push(...metadata.filter((field) => !field.hideFromTable));
  }
  const colDefs: ColDef[] = map(viewableFields, (item) => {
    const { name, label, tableColDef } = item;
    return {
      ...tableColDef,
      field: typeof name === 'string' ? name : String(last(name)),
      headerComponent: typeof label === 'string' ? () => label : label,
      cellRenderer: tableColDef?.cellRenderer
        ? tableColDef.cellRenderer
        : (p: ICellRendererParams) => <React.Fragment>{mapCellRenderer(p, item)}</React.Fragment>
    };
  });

  if (rowActions) {
    colDefs.push({
      field: 'actions',
      minWidth: 150,
      maxWidth: 1000,
      pinned: 'right',
      cellRendererSelector: (p: ICellRendererParams) => ({
        component: RowActions,
        params: { actions: rowActions, data: p.data }
      })
    });
  }

  return colDefs;
};

export const mapCellRenderer = (params: ICellRendererParams, metadata: IMetadataV2) => {
  const { value } = params;
  if (!value && !isNumber(value) && !isBoolean(value)) {
    return '--';
  }

  const { type, tagColor, formItemProps } = metadata;

  if (type === FormItemType.PICK_LIST) {
    return (
      formItemProps?.options?.find((item) => item[formItemProps?.optionsKeyField ?? 'value'] === value)?.[
        formItemProps?.optionsNameField ?? 'label'
      ] ?? value
    );
  }

  // Date column -> Tag
  if (type === FormItemType.DATE)
    return (
      <Tag color={tagColor ?? 'geekblue'} className="text-xs">
        {convertDateToReadableFormat(value)}
      </Tag>
    );

  // Checkbox -> YES/NO
  if (type === FormItemType.CHECKBOX)
    return (
      <Tag color={tagColor ?? (value ? 'green' : 'red')} className="text-xs">
        {value ? 'YES' : 'NO'}
      </Tag>
    );

  if (metadata.priceField) {
    return <div className="text-red-400">${value?.toFixed(2)}</div>;
  }

  if (tagColor || metadata.tagColorMapValue) {
    const _tagColor = tagColor ?? metadata.tagColorMapValue?.[value];
    return (
      <Tag color={_tagColor} className="text-xs">
        {value}
      </Tag>
    );
  }

  return value;
};
