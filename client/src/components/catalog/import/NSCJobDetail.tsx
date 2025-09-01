'use client';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { GetRowIdParams, GridApi, RowDragEndEvent, ColDef } from 'ag-grid-community';
import { Col, Flex, Row, theme } from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { find, flatMap, isEmpty, map } from 'lodash';
import { useRouter } from 'next/navigation';

import JobCreateCFEModal from '@/components/catalog/modal/JobCreateCFEModal';
import { SideGrid } from '@/components/common/agGird/CommonDragDropGrids';
import { getAggridSelectedParentAndChildren } from '@/components/common/agGird/helper';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import RowActions from '@/components/common/table/RowAction';
import { getColumn } from '@/components/common/table/tableHelper';
import ProductFilterSidebar from '@/components/setup/product/ProductFilterSidebar';
import { EntityNames } from '@/constants/entity';
import { mapEntityIcon } from '@/helpers/common/icon';
import { useGetSmartQuoteDataByTypeQuery } from '@/redux/actions';
import { ProductType } from '@/types/setup';

import NSCJobRecordDetail from './NSCJobRecordDetail';

import './grid.css';

type Props = { accountId?: string; breadcrumb?: ItemType[]; onBack: any; jobId: string; source?: string };

const NSCJobDetail: React.FC<Props> = ({ accountId, breadcrumb, onBack, jobId, source }) => {
  const { token } = theme.useToken();
  const router = useRouter();

  const avalableOptions = useRef<any[]>([]);

  const [dropGridApi, setDropGridApi] = useState<GridApi<any>>();
  const [cfeModalType, setCfeModalType] = useState<'oneToOneCFE' | 'manyToOneCFE'>();
  const [sourceGridApi, setSourceGridApi] = useState<GridApi<any>>();
  const [dropGridRowData, setDropGridRowData] = useState<any[]>([]);
  const [sourceGridRowData, setSourceGridRowData] = useState<any[]>([]);
  const [selectedDropRows, setSelectedDropRows] = useState<any[]>([]);
  const [selectedSourceRows, setSelectedSourceRows] = useState<any[]>([]);
  const [viewType, setViewType] = useState<'Records' | 'Detail'>('Records');
  const [selectedProdCode, setSelectedProdCode] = useState();

  // eslint-disable-next-line no-unused-vars
  const recordObjectsQuery = useGetSmartQuoteDataByTypeQuery({
    body: { submittedfileid: jobId },
    limit: 9999,
    offset: 0,
    type: 'nse'
  });

  useEffect(() => {
    if (sourceGridApi && dropGridApi) {
      const dropZoneParams = dropGridApi.getRowDropZoneParams();

      sourceGridApi.removeRowDropZone(dropZoneParams);
      sourceGridApi.addRowDropZone(dropZoneParams);
    }
  }, [sourceGridApi, dropGridApi]);

  useEffect(() => {
    if (recordObjectsQuery.data) {
      const sourceRows = flatMap(recordObjectsQuery.data?.results, (r) => r.si);
      avalableOptions.current = sourceRows;
      setSourceGridRowData(sourceRows);

      const parentRows: any[] = [];
      const allSIs = flatMap(recordObjectsQuery.data?.results, (r) => {
        const parentRowId = `${Math.random()}`;
        parentRows.push({ ...r, tree: [parentRowId], rowId: parentRowId });
        return map(r.si, (item) => {
          const rowId = `${Math.random()}`;
          return { ...item, tree: [parentRowId, rowId], rowId };
        });
      });
      setDropGridRowData([...parentRows, ...allSIs]);
      sourceGridApi?.deselectAll();
    } else {
      setSourceGridRowData([]);
      setDropGridRowData([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordObjectsQuery]);

  // const onMoveSelected = (event: React.MouseEvent) => {
  //   event.preventDefault();
  //   if (sourceGridApi && dropGridApi) {
  //     const selectedRowData = getAggridSelectedParentAndChildren(sourceGridApi);
  //     if (!selectedRowData?.length) return;
  //     dropGridApi.applyTransactionAsync({
  //       add: selectedRowData.map((row) => {
  //         const rowId = Math.random();
  //         return { ...row, rowId, tree: [rowId] };
  //       })
  //     });
  //     sourceGridApi.deselectAll();
  //   }
  // };

  const onRemoveSelected = (api: GridApi) => {
    const selectedRowData = getAggridSelectedParentAndChildren(api);
    const deletedRows = selectedRowData.filter((row) => row.elementtype_s === 'SI AC');
    // console.log(selectedRowData, deletedRows);
    if (!deletedRows.length) return;
    api.applyTransactionAsync({ remove: deletedRows });
    api.deselectAll();
  };

  const onRowDragMove = (event: RowDragEndEvent) => {
    const movingNode = event.node;
    const overNode = event.overNode;
    if (movingNode?.data?.si !== undefined) return;
    if (!movingNode.data.rowId) movingNode.setData({ ...movingNode.data, rowId: `${Math.random()}` });
    if (overNode) {
      const parentId = overNode.group ? overNode.data.id : overNode.data.tree[0];
      const parentNode = event.api.getRowNode(parentId);
      const childExisted = parentNode?.childrenAfterGroup?.some(
        (c) => c.data.productid_s === movingNode.data.productid_s
      );

      if (!childExisted) {
        const needToChangeParent = movingNode?.data.tree && !movingNode?.data.tree?.includes(parentId);
        const needToAddChild = !movingNode?.data.tree && movingNode.data.rowId;
        if (needToChangeParent) {
          // console.log('change', movingNode.data.rowId);
          dropGridApi!.applyTransaction({
            update: [{ ...movingNode.data, tree: [parentId, movingNode.data.rowId] }]
          });
          // dropGridApi!.clearFocusedCell();
        } else if (needToAddChild) {
          // console.log('add', movingNode.data.rowId);
          movingNode.setData({ ...movingNode.data, tree: [parentId, movingNode.data.rowId] });
          dropGridApi!.applyTransaction({
            add: [{ ...movingNode.data, tree: [parentId, movingNode.data.rowId] }]
          });
        } else {
          dropGridApi!.applyTransaction({
            update: [{ ...movingNode.data, tree: [parentId, movingNode.data.rowId] }]
          });
        }
      }
    }
  };

  const cellRenderer = (params: any) => {
    if (params.data) {
      const { elementtype_s, productdescription_s } = params.data;
      const IconComponent = mapEntityIcon({
        entity: elementtype_s === 'SI AC' ? ProductType.CustomerBundleOption : ProductType.CustomerBundle,
        token
      });
      return (
        <Flex gap={8}>
          {IconComponent}
          {productdescription_s}
        </Flex>
      );
    }
  };

  // const findParent = (id: any) => {
  //   return find(dropGridRowData, (row) => row.rowId === id);
  // };

  // const checkParentRow = (selectedDropRows: any) => {
  //   const clonedSelectedDropRows: any = [...selectedDropRows];
  //   selectedDropRows.forEach((row: any) => {
  //     if (row.tree.length > 1 && find(clonedSelectedDropRows, (row) => row.rowId !== row.tree[0])) {
  //       clonedSelectedDropRows.push(findParent(row.tree[0]));
  //     }
  //   });
  //   return uniqBy(clonedSelectedDropRows, 'id');
  // };

  const memoizedSetFilteredProducts = useCallback((filteredProducts: any[]) => {
    setSourceGridRowData(filteredProducts);
  }, []);
  const memoizedAvalableOptions = useMemo(
    () => avalableOptions.current,
    // eslint-disable-next-line
    [avalableOptions.current]
  );
  const memoizedExtraOptions: any = useMemo(
    () => ({
      sideBar: {
        toolPanels: [
          'columns',
          {
            id: 'myFilters',
            labelDefault: 'Filters',
            labelKey: 'filters',
            width: 200,
            maxWidth: 200,
            iconKey: 'filter',
            toolPanel: ProductFilterSidebar,
            toolPanelParams: {
              show: true,
              resizeable: false,
              allProducts: memoizedAvalableOptions,
              sectionsFields: ['classificationl1_s', 'classificationl2_s', 'classificationl3_s', 'parent_s'],
              setFilteredProducts: memoizedSetFilteredProducts
            }
          }
        ],
        position: 'left',
        defaultToolPanel: 'myFilters'
      }
    }),
    [memoizedAvalableOptions, memoizedSetFilteredProducts]
  );

  return (
    <>
      {viewType === 'Records' && (
        <CommonPageLayout
          headingProps={{
            entityName: EntityNames.Common.pos,
            title: 'Job Records',
            onBack,
            breadcrumb,
            buttons: []
          }}
        >
          {/* <ProductFilterSidebar
            show={true}
            allProducts={avalableOptions.current}
            sectionsFields={['classificationl1_s', 'classificationl2_s', 'classificationl3_s', 'parent_s']}
            setFilteredProducts={setSourceGridRowData}
          /> */}
          <Row className="h-full">
            <Col span={13} className="h-full rounded-md border-neutral-300 border-solid border p-3">
              <SideGrid
                hint={`Select the Records from the list below`}
                gridApi={sourceGridApi}
                rowData={sourceGridRowData}
                colDefs={[
                  getColumn('productdescription_s', 'Description', 150, cellRenderer),
                  { field: 'productid_s', headerName: 'Code', hide: false },
                  { field: 'quantity_s', headerName: 'Quantity', hide: false },
                  { field: 'irpunit_s', headerName: 'IRP', hide: false },
                  { field: 'cuid_s', headerName: 'CU Id', hide: false },
                  { field: 'cudescription_s', headerName: 'CU Description', hide: true },
                  { field: 'cutype_s', headerName: 'CU Type', hide: true },
                  { field: 'custatus_s', headerName: 'CU Status', hide: true },
                  { field: 'position_s', headerName: 'Position', hide: true },
                  { field: 'parentposition_s', headerName: 'Parent Position', hide: true },
                  { field: 'itemcategory_s', headerName: 'Item Category', hide: true },
                  {
                    headerName: 'actions',
                    field: 'actions',
                    minWidth: 100,
                    maxWidth: 1000,
                    // pinned: 'right',
                    cellRendererSelector: (params: any) => {
                      return {
                        component: RowActions,
                        params: {
                          id: params?.data?.id,
                          data: params.data,
                          onView: (id: string) => {
                            const row = find(sourceGridRowData, (r) => r.id === id);
                            if (source === 'account') {
                              setViewType('Detail');
                              setSelectedProdCode(row.productid_s);
                            } else {
                              router.push(`/dashboard/import/nsc/${jobId}/${row.productid_s}`);
                            }
                          }
                        }
                      };
                    }
                  }
                ].map((col: ColDef) => ({
                  ...col,
                  pinned: col.field == 'actions' ? 'right' : undefined,
                  enablePivot: true,
                  enableValue: ['quantity_s', 'irpunit_s'].includes(col.field as string),
                  enableRowGroup: true
                }))}
                setGridApi={setSourceGridApi}
                selectedRows={selectedSourceRows}
                extraOptions={{
                  ...memoizedExtraOptions,
                  onSelectionChanged: (e) => setSelectedSourceRows(e.api.getSelectedRows())
                }}
                setSelectedRows={setSelectedSourceRows}
                onSelectionChanged={(e) => setSelectedSourceRows(e.api.getSelectedRows())}
                uniqueFieldName="id"
                customBtn={{
                  icon: mapEntityIcon({ entity: 'oneToOneCFE', size: 20, token }),
                  side: 'left',
                  label: '1:1 CFE',
                  disable: isEmpty(selectedSourceRows),
                  onClick: () => setCfeModalType('oneToOneCFE')
                }}
              />
            </Col>
            <Col span={1} />

            {/* <Col span={2} style={{ alignSelf: 'center', fontSize: 24, textAlign: 'center' }}>
              <div className="middleToggleButton">
                <Button type="text" size="large" onClick={onMoveSelected} icon={<DoubleRightOutlined />} />
              </div>
            </Col> */}

            <Col span={10} className="h-full rounded-md border-neutral-300 border-solid border p-3">
              <SideGrid
                hint={`Review the selected Records from the list below`}
                gridApi={dropGridApi}
                rowData={dropGridRowData}
                colDefs={[
                  {
                    field: 'productid_s',
                    headerName: 'Code'
                  },
                  {
                    headerName: 'actions',
                    field: 'actions',
                    minWidth: 100,
                    maxWidth: 1000,
                    pinned: 'right',
                    cellRendererSelector: (params: any) => {
                      return {
                        component: RowActions,
                        params: {
                          id: params?.data?.id,
                          data: params.data,
                          onView: (id: string) => {
                            const row = find(dropGridRowData, (r) => r.id === id);
                            if (source === 'account') {
                              setViewType('Detail');
                              setSelectedProdCode(row.productid_s);
                            } else {
                              router.push(`/dashboard/import/nsc/${jobId}/${row.productid_s}`);
                            }
                          }
                        }
                      };
                    }
                  }
                ]}
                setGridApi={setDropGridApi}
                selectedRows={selectedDropRows}
                uniqueFieldName="id"
                enableRowDragCheck={false}
                setSelectedRows={setSelectedDropRows}
                onSelectionChanged={(e) => setSelectedDropRows(e.api.getSelectedRows())}
                onClickDelete={onRemoveSelected}
                extraOptions={{
                  onRowDragMove,
                  treeData: true,
                  getRowId: (params: GetRowIdParams<any>) => params.data.rowId,
                  getDataPath: (data) => data.tree,
                  groupDefaultExpanded: 1,
                  groupSelectsChildren: true,
                  autoGroupColumnDef: {
                    // ...(getColumn('cudescription_s', 'Groups', 150, cellRenderer)),
                    field: 'productdescription_s',
                    rowDrag: (p) => p?.data?.tree?.length == 2 || p?.data?.rowId,
                    headerName: 'Groups',
                    checkboxSelection: true,
                    headerCheckboxSelection: true,
                    cellRendererParams: { innerRenderer: cellRenderer }
                  },
                  onSelectionChanged: (e) => {
                    const selected: any[] = [];
                    e.api.forEachNode((node) => {
                      if (node.isSelected()) {
                        selected.push(node.data);
                        if (node.parent?.data && !selected.some((s) => s.rowId === node.parent?.data.rowId)) {
                          selected.push(node.parent.data);
                        }
                      }
                    });
                    setSelectedDropRows(selected);
                  }
                }}
                customBtn={{
                  icon: mapEntityIcon({ entity: 'manyToOneCFE', size: 20, token }),
                  side: 'right',
                  label: 'N:1 CFE',
                  disable: isEmpty(selectedDropRows),
                  onClick: () => setCfeModalType('manyToOneCFE')
                }}
              />
            </Col>
          </Row>

          {cfeModalType && jobId && (
            <JobCreateCFEModal
              accountId={accountId}
              jobId={jobId}
              open={!!cfeModalType}
              cfeType={cfeModalType}
              onCancel={() => setCfeModalType(undefined)}
              optionProducts={cfeModalType == 'oneToOneCFE' ? selectedSourceRows : selectedDropRows}
              onCreateSuccess={() => setCfeModalType(undefined)}
            />
          )}
        </CommonPageLayout>
      )}
      {viewType === 'Detail' && selectedProdCode && (
        <NSCJobRecordDetail
          jobId={jobId}
          productCode={selectedProdCode}
          breadcrumb={[]}
          onBack={() => setViewType('Records')}
        />
      )}
    </>
  );
};

export default NSCJobDetail;
