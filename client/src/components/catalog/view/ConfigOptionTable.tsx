'use client';
import React, { Dispatch, SetStateAction, useRef } from 'react';

import { InfoCircleOutlined } from '@ant-design/icons';
import { FirstDataRenderedEvent, GridApi } from 'ag-grid-community';
import { IRowNode } from 'ag-grid-community';
import { Badge, Flex, Skeleton, theme, Tooltip } from 'antd';
import { isEmpty, some } from 'lodash';

import Table from '@/components/custom/Table';
import { IOptionGroup } from '@/types/setup/optionGroup';

import { getConfigOptionColumns, getConfigOptionTreeData, getOptionGroupColumns } from '../helper';

type Props = {
  isFetching: boolean;
  optionGroups: IOptionGroup[];
  parentproductId?: string;
  selectedRows?: { [key: string]: any[] };
  onAddAttribute: (data: any) => any; // eslint-disable-line no-unused-vars
  setSelectedRows: Dispatch<SetStateAction<{ [key: string]: any[] } | undefined>>;
  onQuantityChange: (OGId: string, data: any) => any; // eslint-disable-line no-unused-vars
};

const ConfigOptionTable: React.FC<Props> = ({
  optionGroups,
  isFetching,
  selectedRows,
  setSelectedRows,
  onQuantityChange
}) => {
  const { token } = theme.useToken();
  const detailApis = useRef<{ api: GridApi; optionGroup: IOptionGroup }[]>([]);

  const nameCellRenderer = (params: any) => {
    const { name, productCode, productFamily } = params.data;
    return (
      <Flex gap={8} align="center">
        {name}
        <Tooltip
          title={
            <div>
              {productCode && <div>{`Product Code: ${productCode}`}</div>}
              {productFamily && <div>{`Product Family: ${productFamily}`}</div>}
            </div>
          }
        >
          <InfoCircleOutlined style={{ color: token.colorPrimary, fontSize: 14 }} />
        </Tooltip>
      </Flex>
    );
  };

  const nameGroupCellRenderer = (params: any) => {
    const { name, children, isSystemGenerated } = params.data;
    return (
      <Flex gap={4} align="center">
        <Badge
          className="site-badge-count-109"
          count={`${children.length ?? 0}`}
          style={{ backgroundColor: '#52c41a', fontSize: '10px', fontWeight: 'bold' }}
        />
        <Tooltip title={name}>
          <span className="truncate">{isSystemGenerated ? '' : name}</span>
        </Tooltip>
      </Flex>
    );
  };

  const detailCellRenderer: React.FC<{ optionGroup: IOptionGroup }> = ({ optionGroup }) => {
    // console.log(getConfigOptionTreeData(optionGroup));
    return (
      <div className="px-3 h-[300px]">
        <Table
          loading={isFetching}
          table={{
            rowData: getConfigOptionTreeData(optionGroup),
            columnDefs: getConfigOptionColumns(),
            getDataPath: (data: any) => data.groupIds,
            treeData: true,
            groupDefaultExpanded: -1,
            components: { nameCellRenderer },
            rowSelection: 'multiple',
            suppressRowClickSelection: true,
            onCellValueChanged: (e) => onQuantityChange(optionGroup.id, e.data),
            onSelectionChanged: (e) =>
              setSelectedRows((prev) => ({ ...prev, [optionGroup.id]: e.api.getSelectedRows() })),
            defaultColDef: {
              cellStyle: (params) => {
                const { level } = params.node;
                const groupCell = params.value === params.node.key;
                const indent = 24;
                if (groupCell) {
                  return {
                    paddingLeft: level * indent + 'px'
                  };
                }
              }
            },
            autoGroupColumnDef: {
              headerName: 'Name',
              flex: 3,
              headerCheckboxSelection: true,
              cellRendererParams: (p: any) => ({
                checkbox: p.data?.type !== 'OptionGroup',
                suppressCount: true,
                innerRenderer: 'nameCellRenderer'
              })
            },
            onGridReady: (event) => {
              const existed = detailApis.current.some((detail) => detail.optionGroup.id === optionGroup.id);
              if (existed) {
                detailApis.current = detailApis.current.map((detail) =>
                  detail.optionGroup.id === optionGroup.id ? { optionGroup, api: event.api } : { ...detail }
                );
              } else {
                detailApis.current.push({ optionGroup, api: event.api });
              }
            },
            onFirstDataRendered: (params: FirstDataRenderedEvent<any>) => {
              params.api.forEachNode((node: IRowNode) => {
                const isRowSelected =
                  isEmpty(selectedRows?.[optionGroup.id]) ||
                  some(selectedRows?.[optionGroup.id], (row) => row.id === node.data.id);
                if (isRowSelected) {
                  node.setSelected(true);
                }
              });
            }
          }}
        />
      </div>
    );
  };

  return isFetching ? (
    <Skeleton active />
  ) : (
    <Table
      table={{
        rowData: optionGroups,
        columnDefs: getOptionGroupColumns(),
        components: { nameGroupCellRenderer },
        masterDetail: true,
        onSelectionChanged: (event) => {
          event.api.forEachNode((node) => {
            node.setExpanded(true);
          });
          setTimeout(() => {
            // console.log(detailApis.current);
            detailApis.current.forEach((detail) => {
              if (event.api.getSelectedRows().length > 0) {
                detail.api.selectAll();
              } else {
                detail.api.deselectAll();
              }
            });
          }, 500);
        },
        defaultColDef: { cellStyle: { background: token.colorPrimaryBgHover } },
        detailCellRenderer: detailCellRenderer,
        onFirstDataRendered: (e) => e.api.forEachNode((node) => node.setExpanded(true)),
        detailCellRendererParams: (params: any) => ({ optionGroup: params.data })
      }}
    />
  );
};

export default ConfigOptionTable;
