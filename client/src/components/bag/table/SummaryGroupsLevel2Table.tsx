import React, { useEffect, useRef, useState } from 'react';

import { InfoCircleFilled } from '@ant-design/icons';
import {
  ColumnApi,
  ColumnGroupOpenedEvent,
  GetMainMenuItemsParams,
  GridApi,
  IGroupCellRendererParams
} from 'ag-grid-community';
import { Button, Flex, Popover, theme } from 'antd';
import { every, filter, find, isEmpty, map, some, startCase } from 'lodash';

import { getSummaryGroupLevel2Metadata } from '@/components/common/metadata/cpq/quote/summaryGroupMetadata';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import ProductFilterSidebar from '@/components/setup/product/ProductFilterSidebar';
import { splitKvTagObjects, splitTagObjects } from '@/utils/tag';

import { formatSGLevel2TableRowData } from './helper';
import { getDisplayedColumnIds } from '../helper';

type Props = {
  selectOptionsQuery: any;
  allProductsQuery: any;
  pricePointSummary: any;
  setFieldName: any;
  fieldName: string[];
  currencyIsoCode: any;
  isLoading: any;
};

const SummaryGroupsLevel2Table: React.FC<Props> = ({
  selectOptionsQuery,
  allProductsQuery,
  pricePointSummary,
  setFieldName,
  fieldName,
  currencyIsoCode
}) => {
  // eslint-disable-next-line
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [isFirstRun, setIsFirstRun] = useState(true);
  const [allFields, setAllFields] = useState<any[]>([]);
  const [rowData, setRowData] = useState<any[]>([]);
  const recordsRef = useRef<any[]>([]);
  const gridRef = useRef<GridApi | null>(null);
  const filterValueRef = useRef<any>(null);
  const columnApi = useRef<ColumnApi | null>(null);
  const { token } = theme.useToken();

  useEffect(() => {
    if (pricePointSummary.data) {
      setAllFields(
        getSummaryGroupLevel2Metadata({
          tlLineItems: pricePointSummary.data,
          currencyIsoCode,
          rowData
        })?.map((obj: any) => (isFirstRun && obj.name === 'l2BGDescription' ? { ...obj, groups: true } : obj))
      );
      if (isFirstRun) {
        setFieldName(['l2BGDescription']);
        setIsFirstRun(false);
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pricePointSummary, rowData]);

  useEffect(() => {
    if (!isEmpty(pricePointSummary.data)) {
      const _rowData = formatSGLevel2TableRowData(pricePointSummary.data, fieldName);
      setRowData(_rowData);
    }
  }, [pricePointSummary, fieldName]);

  const expandAllDimensions = () => {
    gridRef.current?.forEachNode((node: any) =>
      node.setData({ ...node.data, expandDimensions: !(node.data?.expandDimensions ?? false) })
    );
  };

  const isExpandAllDimensions = (params: GetMainMenuItemsParams) => {
    return !!params.api.getRowNode('0')?.data?.expandDimensions;
  };

  const onColumnGroupOpened = (event: ColumnGroupOpenedEvent) => {
    if (event.columnGroup) {
      const allColumnsInGroup = event.columnGroup.getLeafColumns().map((col) => col.getColId());

      if (columnApi.current) {
        columnApi.current.autoSizeColumns(allColumnsInGroup);
        const colIds = getDisplayedColumnIds(columnApi.current.getAllDisplayedColumnGroups() || []);
        if (isEmpty(colIds)) {
          columnApi.current.resetColumnState();
        }
      }
    }
  };

  const handleNSCFilter = (filterValue: any) => {
    filterValueRef.current = filterValue;
    const parentIds: string[] = [];
    const filteredRowData = filter(recordsRef.current, (prod) => {
      const productData = prod.data ?? prod;
      if (prod?.tree?.length == 2 && !parentIds.includes(prod?.tree?.[0])) parentIds.push(prod?.tree?.[0]);
      const isNotMatchFilter = some(filterValue, (options, key) => {
        if (!isEmpty(options)) {
          if (key == 'tags') {
            return every(productData.tags, (tag) => !options.includes(tag.id.toLowerCase()));
          } else if (key == 'kvTags') {
            return every(productData.kvTags, (kvTag) => !options.includes(kvTag.id.toLowerCase()));
          } else return !options.includes(productData[key]?.toLowerCase());
        } else return false;
      });
      return !isNotMatchFilter;
    });

    const parentRows = filter(recordsRef.current, (prod) => parentIds.includes(prod.id));
    // console.log({ parentRows, parentIds });
    gridRef.current?.setRowData([...filteredRowData, ...parentRows]);
  };

  const nameCellRenderer = (params: any) => {
    const foundProduct = find(allProductsQuery.data, (prod) => prod.id == params.data.productId);
    // console.log({ foundProduct });
    const fields = ['name', 'tags', 'kvTags', 'classificationL1', 'classificationL2'];
    return (
      <Flex className="gap-2 items-center">
        <Popover
          content={
            foundProduct ? (
              <Flex vertical>
                {map(fields, (field) => (
                  <Text level={2}>
                    <span className="mr-2">{startCase(field)}:</span>
                    {!['tags', 'kvTags'].includes(field) && <b>{foundProduct[field]}</b>}
                    {field == 'tags' && splitTagObjects(foundProduct.tags)}
                    {field == 'kvTags' && splitKvTagObjects(foundProduct.kvTags)}
                  </Text>
                ))}
              </Flex>
            ) : (
              <Text>Product not found</Text>
            )
          }
        >
          <Button
            style={{ paddingInline: 'revert' }}
            icon={<InfoCircleFilled style={{ color: token.colorInfo }} />}
            type="text"
          />
        </Popover>
        <span className="truncate">{params.data?.productName}</span>
      </Flex>
    );
  };

  return (
    <div>
      <div className="ag-theme-custom">
        <div style={{ height: 500 }}>
          <Table
            table={{
              rowData: rowData,
              columnDefs: mapTableColumns({
                fields: allFields,
                selectionMap: selectOptionsQuery?.data
              }),
              autoGroupColumnDef: {
                headerName: 'Name',
                field: 'name',
                pinned: 'left',
                minWidth: 150,
                headerCheckboxSelection: true,
                cellRendererParams: {
                  checkbox: true,
                  suppressCount: true
                } as IGroupCellRendererParams
              },
              components: { nameCellRenderer },
              treeData: true,
              getDataPath: (data: any) => data.tree,
              groupSelectsChildren: true,
              rowSelection: 'multiple',
              suppressAggFuncInHeader: false,
              suppressRowClickSelection: true,
              onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows()),
              onGridReady: (params) => {
                gridRef.current = params.api;
                columnApi.current = params.columnApi;
              },
              tooltipShowDelay: 0,
              tooltipHideDelay: 2000,
              getMainMenuItems: (params) => [
                ...params.defaultItems,
                {
                  name: 'Expand All Dimensions',
                  action: expandAllDimensions,
                  checked: isExpandAllDimensions(params)
                }
              ],
              defaultColGroupDef: { headerClass: 'border-right' },
              defaultColDef: {
                cellStyle: (params: any) => {
                  const { level } = params.node;
                  const groupCell = params.value === params.node.key;
                  const indent = 23.5;

                  if (groupCell && isEmpty(params.node.childrenAfterGroup)) {
                    return {
                      paddingLeft: level * indent + 'px'
                    };
                  }
                }
              },
              onColumnGroupOpened: onColumnGroupOpened,
              onColumnRowGroupChanged: (event) => {
                // Check if a column was dropped into the row group panel
                if (event.source === 'toolPanelUi') {
                  const columns: any = event.columns;
                  if (columns.length > 0) setFieldName(columns.map((column: any) => column.colId));
                  else setFieldName(['l2BGDescription']);
                }
              },
              sideBar: {
                toolPanels: [
                  {
                    id: 'columns',
                    labelDefault: 'Columns',
                    labelKey: 'columns',
                    iconKey: 'columns',
                    toolPanel: 'agColumnsToolPanel',
                    toolPanelParams: {
                      suppressPivots: true,
                      suppressPivotMode: true
                    }
                  },
                  {
                    id: 'myFilters',
                    labelDefault: 'Filters',
                    labelKey: 'filters',
                    iconKey: 'filter',
                    toolPanel: ProductFilterSidebar,
                    toolPanelParams: {
                      show: true,
                      resizeable: false,
                      allProducts: rowData,
                      filterValue: filterValueRef.current,
                      onFilterChanged: handleNSCFilter,
                      sectionsFields: ['groupName', 'kvTags']
                    }
                  }
                ],
                position: 'left',
                defaultToolPanel: 'columns'
              },
              pivotPanelShow: 'always'
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default SummaryGroupsLevel2Table;
