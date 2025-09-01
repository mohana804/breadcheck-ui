'use client';

import React, { useRef } from 'react';

import { ColumnApi, GridReadyEvent } from 'ag-grid-community';
import { LicenseManager } from 'ag-grid-enterprise';
import { AgGridReact, AgGridReactProps } from 'ag-grid-react';
import { Flex, PaginationProps } from 'antd';
import styled, { CSSProperties } from 'styled-components';

// import { FieldDataTypes } from '@/constants/app';
import { THEME } from '@/theme';
// import { IMetadata } from '@/types/common';

import Empty from './Empty';
import Pagination from './Pagination';
import ErrorResult from '../common/ErrorResult';
import Loading from '../common/loading/Loading';
import TableActions, { TableActionsProps } from '../common/page/TableActions';
import { NameCellGroupRenderer } from '../common/table/tableHelper';

import '@/theme/ag-grid-theme-builder.css';
import 'ag-grid-enterprise';
import './tablePivotSidebar.css';
import './tableFormField.css';

LicenseManager.setLicenseKey(
  'CompanyName=qworks,LicensedApplication=qworks-CPQ,LicenseType=SingleApplication,LicensedConcurrentDeveloperCount=1,LicensedProductionInstancesCount=1,AssetReference=AG-026161,ExpiryDate=9_March_2023_[v2]_MTY3ODMyMDAwMDAwMA==03580de815e73faf4073f48eb80c457b'
);

const CenterBox = styled(Flex)`
  height: 100%;
  align-items: center;
  justify-content: center;
`;

export const StyledGrid = styled(AgGridReact)<{
  floatingHeader?: boolean;
  tableBodyMaxHeight?: string;
  overviewWidth?: string;
}>`
  .ag-root-wrapper,
  .ag-root-wrapper-body {
    height: ${(props) => (props.overviewWidth ? `calc(100vh - ${props.overviewWidth})` : '100%')};
    width: 100%;
    // min-height: 300px;
  }
  .ag-body-clipper {
    flex: 1 !important;
  }
  .ag-center-cols-clipper,
  .ag-center-cols-container {
    width: 100% !important;
  }

  .ag-root {
    background: ${(props) => props.theme.mode === THEME.DARK && 'black'} !important;
    max-height: ${(props) => props.floatingHeader && props.tableBodyMaxHeight} !important;
  }

  .ag-header {
    border-bottom: ${(props) => props.theme.mode === THEME.DARK && props.theme.antd.colorBorder} !important;
  }
  .ag-cell-wrapper {
    width: 100%;
  }
  .ag-row {
    background: ${(props) => props.theme.mode === THEME.DARK && props.theme.antd.colorMiniBagItem} !important;
    // border-bottom: none !important;
    &:before {
      background: ${(props) => props.theme.mode === THEME.DARK && props.theme.antd.colorMiniBagItemHover} !important;
    }
  }

  .ag-row-hover,
  .ag-row-hover .ag-cell,
  .ag-row-selected .ag-cell {
    background: ${(props) =>
      props.theme.antd[props.theme.mode === THEME.DARK ? 'colorMiniBagItemHover' : 'colorPrimaryBg']};
  }

  .ag-header-cell {
    color: ${(props) => props.theme.mode === THEME.DARK && 'white'} !important;
  }

  .ag-header-group-cell,
  .ag-header-cell {
    padding-inline: 4px !important;
  }

  .ag-cell {
    color: ${(props) => props.theme.mode === THEME.DARK && 'white'} !important;
    display: flex !important;
    align-items: center !important;
    // border-bottom: var(--ag-row-border);
  }

  /* Hide right header and spacer */
  .ag-pinned-right-header,
  .ag-horizontal-right-spacer {
    width: 0 !important;
    min-width: 0 !important;
  }

  /* Add absolute position so that action buttons column will appear on top of other columns. pointer-events: none to pass on mousemove event to behind columns */
  .ag-pinned-right-cols-container {
    position: absolute !important;
    right: 0;
    pointer-events: none;
  }
  /* Reset pointer-events so that click can happen on action buttons */
  .ag-pinned-right-cols-container * {
    pointer-events: initial;
  }

  /* Hide border of right-cols-container */
  .ag-pinned-right-cols-container .ag-cell {
    border: none !important;
  }

  .ag-pinned-right-cols-container .ag-cell-value {
    width: 100% !important;
    justify-content: end !important;
  }

  /* Show action buttons only for row that is being hovered. For rows which are not being hovered, hide them by setting their width and padding to 0.*/
  .ag-pinned-right-cols-container .ag-row:not(.ag-row-hover),
  .ag-pinned-right-cols-container .ag-row:not(.ag-row-hover) .ag-cell {
    width: 0 !important;
    padding: 0 !important;
  }
`;

type Props = {
  table: AgGridReactProps & {
    tableKey?: string;
    floatingHeader?: boolean;
    tableBodyMaxHeight?: string;
    overviewWidth?: string;
    suppressAutosizeFirstColumn?: boolean;
  };
  error?: any;
  style?: CSSProperties;
  loading?: boolean;
  pagination?: PaginationProps;
  tableActionsProps?: TableActionsProps;
};

const Table: React.FC<Props> = ({ table, pagination, loading, error, tableActionsProps }) => {
  const tableActionRef = useRef<HTMLDivElement>(null);

  const autoSizeFirstCol = (columnApi: ColumnApi) => {
    if (!table.suppressAutosizeFirstColumn) {
      // console.log('Autosize first ccol');
      // console.log(p.columnApi.getAllDisplayedColumns());
      const firstColId = columnApi?.getAllDisplayedColumns()?.[0]?.getColId();
      columnApi.autoSizeColumn(firstColId);
    }
  };

  const handleGridReady = (p: GridReadyEvent) => {
    p.columnApi.autoSizeColumn('actions');
    p.api.setDomLayout('autoHeight');

    autoSizeFirstCol(p.columnApi);
    table?.onGridReady?.(p);
  };

  const nameCellGroupRenderer = (params: any) => {
    const allRowData: any = [];
    params.api.forEachNode((node: any) => {
      allRowData.push(node.data);
    });

    return (
      <NameCellGroupRenderer
        input={params?.data}
        params={params}
        tableData={allRowData}
        field={table?.autoGroupColumnDef?.field || 'name'}
      />
    );
  };

  return (
    <div
      className="w-full"
      style={{
        height: table?.overviewWidth
          ? `calc(100vh - ${table.overviewWidth})`
          : `calc(100% - ${pagination ? '42px' : '0px'})`
      }}
    >
      {tableActionsProps && (
        <div ref={tableActionRef}>
          <TableActions {...tableActionsProps} />
        </div>
      )}
      <div
        style={{
          height: tableActionRef.current ? `calc(100% - ${tableActionRef.current.offsetHeight + 20}px)` : '100%'
        }}
      >
        {error ? (
          <CenterBox>
            <ErrorResult error={error} errorMessage="Error while fetching Quotes data!" />
          </CenterBox>
        ) : loading ? (
          <CenterBox>
            <Loading />
          </CenterBox>
        ) : (
          <div className={`ag-theme-custom w-full h-full`} key={table.tableKey}>
            <StyledGrid
              animateRows
              alwaysShowVerticalScroll
              // getRowId={(params: GetRowIdParams<any>) => params.data.id}
              rowHeight={36}
              headerHeight={36}
              {...table}
              {...(table.treeData
                ? {
                    components: table?.components ? table.components : { nameCellGroupRenderer },
                    autoGroupColumnDef: {
                      cellRendererParams: { innerRenderer: 'nameCellGroupRenderer' },
                      ...table.autoGroupColumnDef
                    }
                  }
                : {})}
              onGridReady={handleGridReady}
              floatingHeader={table.floatingHeader}
              tableBodyMaxHeight={table.tableBodyMaxHeight}
              noRowsOverlayComponent={Empty}
              noRowsOverlayComponentParams={{ type: 'colorful' }}
              defaultColDef={{
                flex: 1,
                minWidth: 100,
                maxWidth: 500,
                sortable: true,
                valueFormatter: (p) => p.value || '--',
                // headerClass(p) {
                //   if (
                //     [FieldDataTypes.inputNumber, FieldDataTypes.number].includes(
                //       (p.colDef as IMetadata)?.type as 'number' | 'inputNumber'
                //     )
                //   ) {
                //     return '[&_.ag-cell-label-container]:flex-row [&_.ag-header-cell-label]:justify-end';
                //   }
                //   return undefined;
                // },
                // cellStyle: (p) => {
                //   if (
                //     !['string', 'boolean', 'object', 'undefined'].includes(typeof p.value) &&
                //     !Number.isNaN(Number(p.value))
                //   )
                //     return { justifyContent: 'flex-end' };
                //   return null;
                // },
                cellStyle: { fontSize: '12px', paddingInline: 4, ...table.defaultColDef?.cellStyle },
                headerClass: `px-1 ${table.defaultColDef?.headerClass}`,
                ...table.defaultColDef
              }}
              defaultColGroupDef={{
                headerClass: `px-1 ${table.defaultColDef?.headerClass}`,
                ...table.defaultColGroupDef
              }}
              onRowGroupOpened={(p) => {
                setTimeout(() => autoSizeFirstCol(p.columnApi), 10);
                table.onRowGroupOpened?.(p);
              }}
              onFirstDataRendered={(p) => {
                setTimeout(() => autoSizeFirstCol(p.columnApi), 10);
                table.onFirstDataRendered?.(p);
              }}
            />
          </div>
        )}

        {/* table?.rowData && table?.rowData?.length > 0 ? (
          <>
          
          </>
        ) : (
          <CenterBox>
            <Empty type="colorful" />
          </CenterBox>
        )} */}
        {pagination && (
          <Pagination
            className="pt-4 text-right"
            showSizeChanger
            pageSizeOptions={[20, 30, 40, 50, 100]}
            showTotal={(total) => `Total ${total} items`}
            defaultPageSize={20}
            {...pagination}
          />
        )}
      </div>
    </div>
  );
};
export default Table;
