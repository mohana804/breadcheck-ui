import React, { useCallback, useEffect, useState } from 'react';

import { DeleteOutlined, DoubleRightOutlined, FilterOutlined, PlusOutlined } from '@ant-design/icons';
import { ColDef, GridApi, GridReadyEvent, IRowNode, RowDragEndEvent } from 'ag-grid-community';
import { LicenseManager } from 'ag-grid-enterprise';
import { AgGridReactProps } from 'ag-grid-react';
import { Col, Flex, Popover, PopoverProps, Row, Tooltip } from 'antd';
import { each, map, uniqBy } from 'lodash';

import Button from '@/components/custom/Button';
import { SearchBox } from '@/components/custom/Input';
import { StyledGrid } from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';

import { defaultColDef, rowClassRules } from './CommonGridUtils';

import '@/theme/ag-grid-theme-builder.css';
import 'ag-grid-enterprise';

LicenseManager.setLicenseKey(
  'CompanyName=qworks,LicensedApplication=qworks-CPQ,LicenseType=SingleApplication,LicensedConcurrentDeveloperCount=1,LicensedProductionInstancesCount=1,AssetReference=AG-026161,ExpiryDate=9_March_2023_[v2]_MTY3ODMyMDAwMDAwMA==03580de815e73faf4073f48eb80c457b'
);

const headerHeight = 36;
const rowHeight = 36;

type SideGridProps = {
  hint?: string;
  gridApi?: GridApi<any>;
  rowData: any[];
  colDefs: ColDef[];
  selectedRows: any[];
  extraOptions?: AgGridReactProps;
  uniqueFieldName: string;
  enableRowDragCheck?: boolean;
  customBtn?: {
    side: string;
    icon: React.ReactNode;
    onClick?: () => any;
    label?: string;
    disable?: boolean;
    popoverProps?: PopoverProps;
  };

  setGridApi: React.Dispatch<React.SetStateAction<GridApi<any> | undefined>>;
  onClickAdd?: () => any;
  onClickFilter?: () => any;
  onSelectionChanged?: (e: any) => any; //eslint-disable-line
  onClickDelete?: (gridApi: GridApi) => any; //eslint-disable-line
  setSelectedRows: (items: any[]) => void; // eslint-disable-line
};

export const SideGrid: React.FC<SideGridProps> = ({ ...props }) => {
  const {
    hint,
    gridApi,
    rowData,
    colDefs,
    customBtn,
    selectedRows,
    extraOptions,
    uniqueFieldName,
    enableRowDragCheck = false,
    setGridApi,
    onClickAdd,
    onClickFilter,
    onClickDelete,
    setSelectedRows
    // onSelectionChanged
  } = props;

  const onSearchInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event?.target?.value;
    gridApi?.setQuickFilter(value);
  };

  const onRowDragEnd = (e: RowDragEndEvent) => {
    if (enableRowDragCheck && e) {
      const selectedRowsTemp = selectedRows.filter((i) => i?.id !== e.node?.data?.id);

      selectedRowsTemp.splice(e.node.childIndex, 0, e.node.data);
      setSelectedRows(selectedRowsTemp);
    }
  };

  const onGridReady = (params: GridReadyEvent<any>) => {
    setGridApi(params.api);
    params.api.sizeColumnsToFit();
    extraOptions?.onGridReady?.(params);
  };

  return (
    <>
      <Text className="text-neutral-500 ">{hint}</Text>
      <Flex gap="small" className="mt-3 items-center">
        <SearchBox size="large" onChange={(event) => onSearchInputChange(event)} placeholder="Search" />
        {customBtn && (
          <Tooltip color="black" title={customBtn.label}>
            <Popover trigger={['click']} {...customBtn.popoverProps}>
              <Button onClick={customBtn.onClick} icon={customBtn.icon} disabled={customBtn.disable} />
            </Popover>
          </Tooltip>
        )}

        {onClickFilter && (
          <Tooltip color="black" title={'Filter'}>
            <Button onClick={onClickFilter} icon={<FilterOutlined />} />
          </Tooltip>
        )}
        {onClickAdd && (
          <Tooltip color="black" title={'Add'}>
            <Button onClick={onClickAdd} icon={<PlusOutlined />} />
          </Tooltip>
        )}
        {onClickDelete && (
          <Tooltip color="black" title={'Delete'}>
            <Button onClick={() => onClickDelete(gridApi as GridApi)} icon={<DeleteOutlined />} />
          </Tooltip>
        )}
      </Flex>
      <div className="ag-theme-custom w-full" style={{ height: 'calc(100% - 82px)' }}>
        <StyledGrid
          animateRows
          rowDragManaged
          rowDragEntireRow
          rowClass="row"
          getRowId={(params: any) => params?.data?.[uniqueFieldName]}
          rowHeight={rowHeight}
          headerHeight={headerHeight}
          onRowDragEnd={onRowDragEnd}
          defaultColDef={defaultColDef({})}
          rowSelection="multiple"
          // onSelectionChanged={onSelectionChanged}
          rowMultiSelectWithClick={true}
          rowClassRules={rowClassRules}
          rowData={rowData}
          columnDefs={colDefs}
          cacheQuickFilter={true}
          {...extraOptions}
          onGridReady={(params) => onGridReady(params)}
        />
      </div>
    </>
  );
};

type CommonDragDropGridsProps = {
  entityName: string;
  selectedRows: any[];
  dragDropData: any[];
  extraOptions?: AgGridReactProps;
  uniqueFieldName?: string;
  dropGridColumns: ColDef[];
  sourceGridColumns: ColDef[];
  enableRowDragCheck?: boolean;
  displayDeleteButton?: boolean;
  customBtn?: {
    side: 'left' | 'right';
    icon: React.ReactNode;
    onClick?: () => any;
    label?: string;
    disable?: boolean;
    popoverProps?: PopoverProps;
  };
  onClickAdd?: () => any;
  onClickFilter?: () => any;
  setSelectedRows: (items: any[]) => void; //eslint-disable-line
};

const CommonDragDropGrids: React.FC<CommonDragDropGridsProps> = ({
  customBtn,
  entityName,
  extraOptions,
  dragDropData,
  selectedRows,
  uniqueFieldName = 'id',
  dropGridColumns,
  sourceGridColumns,
  enableRowDragCheck = false,
  displayDeleteButton = false,
  onClickAdd,
  onClickFilter,
  setSelectedRows
}) => {
  const [rawData, setRawData] = useState<any[]>([]);
  const [dropColumns, setDropColumns] = useState<any[]>([]);
  const [dropGridApi, setDropGridApi] = useState<GridApi<any>>();
  const [sourceGridApi, setSourceGridApi] = useState<GridApi<any>>();
  const [dropGridRowData, setDropGridRowData] = useState<any[]>([]);
  const [sourceGridRowData, setSourceGridRowData] = useState<any[]>([]);

  useEffect(() => {
    if (displayDeleteButton) {
      const actionCol = {
        // eslint-disable-next-line
        cellRenderer: function (params: any) {
          return (
            <Button onClick={(event) => event.stopPropagation()} style={{ visibility: 'hidden' }}>
              <DeleteOutlined />
            </Button>
          );
        },
        field: 'delete',
        filter: false,
        headerName: '',
        sortable: false
      };
      const updatedCols = [actionCol, ...dropGridColumns];
      setDropColumns(updatedCols);
    } else {
      setDropColumns(dropGridColumns);
    }
  }, [displayDeleteButton, dropGridColumns]);

  useEffect(() => {
    if (dragDropData?.length) {
      const result = getUniqueDataFromSource(dragDropData, selectedRows);
      setRawData(result);
      setSourceGridRowData([...result]);
      setDropGridRowData(selectedRows);
      sourceGridApi?.deselectAll();
    } else {
      setRawData([]);
      setSourceGridRowData([]);
      setDropGridRowData([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragDropData, selectedRows]);

  const getUniqueDataFromSource = (originalData: any[], removalData: any[]) => {
    const newData: any[] = [];

    originalData.forEach((item) => {
      let temp = null;
      if (item?.tree?.length) {
        temp = removalData.some((i) => item?.tree.includes(i[uniqueFieldName]));
      } else {
        temp = removalData.some((i) => i?.[uniqueFieldName] === item[uniqueFieldName]);
      }
      if (!temp) newData.push(item);
    });
    return newData;
  };

  const onDragStop = useCallback(
    (params: RowDragEndEvent<any>) => {
      if (dropGridApi) {
        const nodes = params.nodes;

        const newdata: any[] = [];
        dropGridApi.forEachNode((rowNode) => {
          newdata.push(rowNode.data);
        });

        nodes.forEach(function (node) {
          node.setSelected(false);
          // Pushing child nodes
          node?.childrenAfterGroup?.forEach((childNode) => {
            newdata.push(childNode?.data);
          });
        });
        setSelectedRows(newdata);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dropGridApi]
  );

  useEffect(() => {
    if (!sourceGridApi || !dropGridApi) {
      return;
    }
    const dropZoneParams = dropGridApi.getRowDropZoneParams({ onDragStop });

    sourceGridApi.removeRowDropZone(dropZoneParams);
    sourceGridApi.addRowDropZone(dropZoneParams);
  }, [sourceGridApi, dropGridApi, onDragStop]);

  const setDataAfterRemoval = (rawData: any[], selectedData: any[]) => {
    setRawData(rawData);
    setSelectedRows(selectedData);
  };

  const getSelectedParentAndChildren = (api: GridApi) => {
    const selectedNodes = api.getSelectedNodes();
    const selectedLeaves: IRowNode[] = [];
    each(selectedNodes, (node) => {
      selectedLeaves.push(node);
      if (node.childrenAfterGroup) {
        each(node.childrenAfterGroup, (leaf) => {
          selectedLeaves.push(leaf);
        });
      }
    });
    const selectedRowData = map(uniqBy(selectedLeaves, 'id'), (leaf) => leaf.data);
    return selectedRowData;
  };

  const onRemoveSelected = (api: GridApi) => {
    const selectedRowData = getSelectedParentAndChildren(api);
    if (!selectedRowData.length) return;

    // if (onClickDelete) {
    //   map(selectedRowData, async (item: any) => await onClickDelete(item.id));
    // }

    api.applyTransactionAsync({ remove: selectedRowData }, () => {
      const currentRows: any[] = [];
      api.forEachNode((rowNode) => {
        // Checking for Parent
        if (rowNode.level !== 0) {
          // If it has valid Parent then only considering the children.
          if (rowNode?.parent?.data) {
            currentRows.push(rowNode?.data);
          }
        } else if (rowNode?.data) {
          currentRows.push(rowNode.data);
        }
      });

      // Adding removed data back to rawdata
      const newData = [...rawData];
      newData.push(...selectedRowData);

      setDataAfterRemoval(newData, currentRows);
      // setSelectedRows(currentRows);
    });
  };

  const onMoveSelected = (event: React.MouseEvent) => {
    event.preventDefault();
    const selectedRowData = sourceGridApi ? getSelectedParentAndChildren(sourceGridApi) : [];
    if (!selectedRowData?.length) return;

    sourceGridApi?.applyTransactionAsync({ remove: selectedRowData }, () => {
      const currentRows = [];
      sourceGridApi?.forEachNode((rowNode) => {
        // Checking for Parent
        if (rowNode.level !== 0) {
          // If it has valid Parent then only considering the children.
          if (rowNode?.parent?.data) {
            currentRows.push(rowNode?.data);
          }
        } else if (rowNode?.data) {
          currentRows.push(rowNode.data);
        }
      });

      const newData = getUniqueDataFromSource(rawData, selectedRowData);
      const selectedDataTemp = [...selectedRows];
      selectedDataTemp.push(...selectedRowData);

      setDataAfterRemoval(newData, selectedDataTemp);
    });
  };

  return (
    <div className="common-dnd-grids h-full">
      <Row className="h-full">
        <Col span={11} className="h-full rounded-md border-neutral-300 border-solid border p-3">
          <SideGrid
            hint={`Select the ${entityName}(s) from the list below`}
            gridApi={sourceGridApi}
            setGridApi={setSourceGridApi}
            rowData={sourceGridRowData}
            colDefs={sourceGridColumns}
            selectedRows={selectedRows}
            extraOptions={{ ...extraOptions, rowDragMultiRow: true }}
            uniqueFieldName={uniqueFieldName}
            enableRowDragCheck={enableRowDragCheck}
            onClickAdd={onClickAdd}
            onClickFilter={onClickFilter}
            setSelectedRows={setSelectedRows}
            customBtn={customBtn?.side === 'left' ? customBtn : undefined}
          />
        </Col>

        <Col span={2} style={{ alignSelf: 'center', fontSize: 24, textAlign: 'center' }}>
          <div className="middleToggleButton">
            <Button type="text" size="large" onClick={onMoveSelected} icon={<DoubleRightOutlined />} />
          </div>
        </Col>

        <Col span={11} className="h-full rounded-md border-neutral-300 border-solid border p-3">
          <SideGrid
            hint={`Review the selected ${entityName}(s) from the list below`}
            gridApi={dropGridApi}
            setGridApi={setDropGridApi}
            rowData={dropGridRowData}
            colDefs={dropColumns}
            selectedRows={selectedRows}
            extraOptions={extraOptions}
            uniqueFieldName={uniqueFieldName}
            enableRowDragCheck={enableRowDragCheck}
            onClickDelete={onRemoveSelected}
            setSelectedRows={setSelectedRows}
            customBtn={customBtn?.side === 'right' ? customBtn : undefined}
          />
        </Col>
      </Row>
    </div>
  );
};

export default CommonDragDropGrids;
