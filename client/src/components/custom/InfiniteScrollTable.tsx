/* eslint-disable react/display-name */
'use client';

import React, { CSSProperties, useCallback, useEffect, useImperativeHandle, useState } from 'react';

import '@/theme/ag-grid-theme-builder.css';
import { GridApi, GridReadyEvent } from 'ag-grid-community';
import { AgGridReact, AgGridReactProps } from 'ag-grid-react';
import { PaginationProps } from 'antd';
import { isEmpty } from 'lodash';
import styled from 'styled-components';

import { PaginationControls } from '@/constants/enums';

type Props = {
  table?: AgGridReactProps;
  pagination?: PaginationProps;
  style?: CSSProperties;
  extraParams: {
    // eslint-disable-next-line no-unused-vars
    paginationPromise: (n: number, s: string) => Promise<void>;
    searchString: string;
  };
  //ref?: any,
};

const StyledGrid = styled(AgGridReact)`
  .ag-root-wrapper,
  .ag-root-wrapper-body {
    height: 100%;
    width: 100%;
  }
  .ag-body-clipper {
    flex: 1 !important;
  }
  .ag-center-cols-clipper,
  .ag-center-cols-container {
    width: 100% !important;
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
  }

  /* Show action buttons only for row that is being hovered. For rows which are not being hovered, hide them by setting their width and padding to 0.*/
  .ag-pinned-right-cols-container .ag-row:not(.ag-row-hover),
  .ag-pinned-right-cols-container .ag-row:not(.ag-row-hover) .ag-cell {
    width: 0 !important;
    padding: 0 !important;
  }
`;

export type InfiniteScrollTableRef = {
  gridApi?: GridApi | undefined;
  refreshGrid: () => void;
};

/*const InfiniteScrollTable: React.FC<Props> = ({ style, table, pagination, extraParams }, ref) => {
  const [gridApi, setGridApi] = useState<GridApi>();

  useEffect(() => {
    if (gridApi) {
      const dataSource = {
        getRows: async (params: any) => {
          // Use startRow and endRow for sending pagination to Backend
          // params.startRow : Start Page
          // params.endRow : End Page
          const page = params.endRow / PaginationControls.Size - 1;
          const paginationResponse: any = await extraParams.paginationPromise(page, extraParams.searchString);
          const { data, totalRecords } = paginationResponse;
          if (pagination) {
            gridApi?.showLoadingOverlay();
            if (!isEmpty(data)) {
              params.successCallback(data, totalRecords);
              gridApi.hideOverlay();
            } else {
              params.successCallback([], 0);
              //setGridHeight(150);
              gridApi.showNoRowsOverlay();
            }
          } else {
            // infinite scroll
            if (!isEmpty(data)) {
              let lastRow = -1;
              if (totalRecords <= params.endRow) {
                lastRow = totalRecords;
              }
              params.successCallback(data, lastRow);
            } else {
              params.successCallback([], 0);
              //setGridHeight(150);
              gridApi.showNoRowsOverlay();
            }
          }
        }
      };
      gridApi.setDatasource(dataSource);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridApi, extraParams?.searchString]);
  

  const handleGridReady = (p: GridReadyEvent) => {
    p.api.sizeColumnsToFit();
    p.api.setDomLayout('autoHeight');
    setGridApi(p.api);
  };

  const refreshGrid = useCallback(() => {
    gridApi?.refreshInfiniteCache();
  },[gridApi])

  useImperativeHandle(ref, () => ({
    refreshGrid,
    gridApi
  }));

  return (
    <>
      <div style={{ ...style }}>
        <div className="ag-theme-custom">
          <AgGridReact
            {...table}
            defaultColDef={{
              flex: 2,
              sortable: true,
              valueFormatter: (p) => p.value || '--'
            }}
            onGridReady={handleGridReady}
          />
        </div>
      </div>
    </>
  );
};
export default React.forwardRef(InfiniteScrollTable); */

export const InfiniteScrollTable = React.forwardRef<InfiniteScrollTableRef, Props>((props, ref) => {
  //export const InfiniteScrollTable = React.forwardRef((props: Props, ref: Ref<InfiniteScrollTableRef>)=> {
  const { style, table, extraParams } = props;
  const [gridApi, setGridApi] = useState<GridApi | undefined>();
  const [gridHeight, setGridHeight] = useState<number | string>('90vh');

  useEffect(() => {
    if (gridApi) {
      const dataSource = {
        getRows: async (params: any) => {
          // Use startRow and endRow for sending pagination to Backend
          // params.startRow : Start Page
          // params.endRow : End Page
          const page = params.endRow / PaginationControls.Size - 1;
          const paginationResponse: any = await extraParams.paginationPromise(page, extraParams.searchString);
          const { data, totalRecords } = paginationResponse;
          // infinite scroll
          if (!isEmpty(data)) {
            let lastRow = -1;
            if (totalRecords <= params.endRow) {
              lastRow = totalRecords;
            }
            setGridHeight('90vh');
            gridApi.hideOverlay();
            params.successCallback(data, lastRow);
          } else {
            params.successCallback([], 0);
            setGridHeight(150);
            gridApi.showNoRowsOverlay();
          }
        }
      };
      gridApi.setDatasource(dataSource);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridApi, extraParams?.searchString]);

  const handleGridReady = (p: GridReadyEvent) => {
    p.api.sizeColumnsToFit();
    p.api.setDomLayout('autoHeight');
    setGridApi(p.api);
  };

  const refreshGrid = useCallback(() => {
    gridApi?.refreshInfiniteCache();
  }, [gridApi]);

  useImperativeHandle(ref, () => ({
    refreshGrid,
    gridApi
  }));

  return (
    <>
      <div style={{ ...style, height: gridHeight }}>
        <div className="ag-theme-custom">
          <StyledGrid
            {...table}
            defaultColDef={{
              flex: 2,
              sortable: true,
              valueFormatter: (p) => p.value || '--'
            }}
            onGridReady={handleGridReady}
          />
        </div>
      </div>
    </>
  );
});
