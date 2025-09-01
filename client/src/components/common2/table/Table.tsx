import React from 'react';

import { ColumnApi, GridApi, GridOptions, GridReadyEvent } from 'ag-grid-community';
import { LicenseManager } from 'ag-grid-enterprise';
import { AgGridReact, AgGridReactProps } from 'ag-grid-react';
import { Pagination, PaginationProps, Spin } from 'antd';
import styled from 'styled-components';

import { NameCellGroupRenderer } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import { THEME } from '@/theme';

import '@/theme/ag-grid-theme-builder.css';
import 'ag-grid-enterprise';
import './css/tableFormField.css';
import './css/tablePivotSidebar.css';
import { convertMetadataToColumnDefs, ConvertMetadataToColumnDefsParams } from './helper';
import { CustomBar, CustomBarProps } from '../CustomBar';

LicenseManager.setLicenseKey(
  'CompanyName=qworks,LicensedApplication=qworks-CPQ,LicenseType=SingleApplication,LicensedConcurrentDeveloperCount=1,LicensedProductionInstancesCount=1,AssetReference=AG-026161,ExpiryDate=9_March_2023_[v2]_MTY3ODMyMDAwMDAwMA==03580de815e73faf4073f48eb80c457b'
);

export const StyledGrid = styled(AgGridReact)<{ small?: boolean }>`
  .ag-root-wrapper,
  .ag-root-wrapper-body {
    height: 100%;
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
  }

  .ag-header {
    border-bottom: ${(props) => props.theme.mode === THEME.DARK && props.theme.antd.colorBorder} !important;
  }
  .ag-cell-wrapper {
    width: 100%;
  }
  .ag-row {
    background: ${(props) => props.theme.mode === THEME.DARK && props.theme.antd.colorMiniBagItem} !important;
    // border-bottom: var(--ag-row-border) !important;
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

  .ag-cell,
  .ag-header-group-cell,
  .ag-header-cell {
    padding-inline: 12px !important;
  }

  .ag-cell {
    color: ${(props) => props.theme.mode === THEME.DARK && 'white'} !important;
    display: flex !important;
    font-size: ${(props) => (props.small ? '12px' : '16px')} !important;
    align-items: center !important;
  }

  /* Hide right header and spacer */
  .ag-pinned-right-header,
  .ag-horizontal-right-spacer {
    width: 0 !important;
    min-width: 0 !important;
  }

  .ag-row-drag.ag-invisible {
    display: none;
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
  .ag-pinned-right-header {
    border: none !important;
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

export type TableProps = AgGridReactProps & {
  large?: boolean;
  loading?: boolean;
  metadata?: ConvertMetadataToColumnDefsParams;
  treeFieldName?: string;
  paginationProps?: PaginationProps;
  suppressAutoSizeOnFirstRender?: boolean;
  // customBar: should use React.useMemo wrap this prop if use searchbox
  // to prevent re-render of searchbox when parent-comp re-render
  customBar?: CustomBarProps;
};
export const Table = React.forwardRef<AgGridReact, TableProps>(
  (
    {
      large,
      loading,
      metadata,
      treeFieldName,
      customBar,
      paginationProps,
      suppressAutoSizeOnFirstRender,
      ...tableProps
    },
    ref
  ) => {
    const gridApiRef = React.useRef<GridApi | null>(null);

    // EFFECTS
    React.useEffect(() => {
      if (gridApiRef.current) {
        if (loading) {
          gridApiRef.current.showLoadingOverlay();
        } else {
          gridApiRef.current.hideOverlay();
        }
      }
    }, [loading]);

    // METHODS
    const autoSizeColumns = (api: ColumnApi) => {
      if (suppressAutoSizeOnFirstRender) return;

      const colIds = api
        .getColumns()
        ?.filter((col) => !col.getColDef().flex)
        .map((col) => col.getId());
      api.autoSizeColumns(colIds ?? []);
    };

    const onGridReady = (p: GridReadyEvent) => {
      gridApiRef.current = p.api;
      p.api.setDomLayout('autoHeight');

      autoSizeColumns(p.columnApi);
      // p.columnApi.autoSizeColumns(autoSizedColIds);
      tableProps.onGridReady?.(p);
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
          field={tableProps.autoGroupColumnDef?.field || 'name'}
        />
      );
    };

    const getTableHeight = () => {
      let minus = 0;
      if (paginationProps) {
        minus += 21;
        minus += 24;
      }
      if (customBar) {
        minus += customBar.height ?? 32;
        minus += 12;
      }

      return `calc(100% - ${minus}px)`;
    };

    const gridOptions: GridOptions = {
      rowHeight: large ? 56 : 36,
      headerHeight: large ? 54 : 36,
      noRowsOverlayComponent: Empty,
      loadingOverlayComponent: Spin,
      treeData: !!treeFieldName,
      getDataPath: treeFieldName ? (data: any) => data[treeFieldName] : undefined,
      onGridReady,
      getMainMenuItems: () => {
        return ['generalMenuTab', 'columnsMenuTab'];
      }
    };
    return (
      <React.Fragment>
        {customBar && <CustomBar className="mb-3" {...customBar} />}
        <div className={`ag-theme-custom w-full`} style={{ height: getTableHeight() }}>
          <StyledGrid
            ref={ref}
            small={!large}
            rowHeight={36}
            headerHeight={36}
            animateRows
            alwaysShowVerticalScroll
            {...gridOptions}
            {...tableProps}
            columnDefs={metadata ? convertMetadataToColumnDefs(metadata) : tableProps.columnDefs}
            defaultColDef={{
              sortable: true,
              cellStyle: (params) => {
                const { level } = params.node;
                const indent = 24;
                const groupCol = params.column.getColId() === 'ag-Grid-AutoColumn';
                if (groupCol) {
                  return {
                    paddingLeft: level * indent + 'px'
                  };
                }
              },
              ...tableProps.defaultColDef
            }}
            components={{ nameCellGroupRenderer, ...tableProps.components }}
            autoGroupColumnDef={{
              cellRendererParams: { innerRenderer: 'nameCellGroupRenderer' },
              ...tableProps.autoGroupColumnDef
            }}
            onRowGroupOpened={(p) => {
              setTimeout(() => autoSizeColumns(p.columnApi), 10);
              tableProps.onRowGroupOpened?.(p);
            }}
            onFirstDataRendered={(p) => {
              setTimeout(() => autoSizeColumns(p.columnApi), 10);
              tableProps.onFirstDataRendered?.(p);
            }}
          />
        </div>

        {paginationProps && (
          <div className="flex justify-end mt-4">
            <Pagination
              showTotal={(total) => `Total ${total} items`}
              showSizeChanger
              defaultPageSize={20}
              {...paginationProps}
            />
          </div>
        )}
      </React.Fragment>
    );
  }
);

Table.displayName = 'Table';
