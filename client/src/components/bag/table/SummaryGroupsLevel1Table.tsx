import React, { useEffect, useRef, useState } from 'react';

import { ColumnApi, GetMainMenuItemsParams } from 'ag-grid-community';
import { theme } from 'antd';

import { getSummaryGroupLevel1Metadata } from '@/components/common/metadata/cpq/quote/summaryGroupMetadata';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { LabelNames } from '@/constants/app';

import { formatSGLevel1TableRowData } from './helper';

type Props = {
  selectOptionsQuery: any;
  allProductsQuery: any;
  gridRef: any;
  pricePointSummary: any;
  currencyIsoCode: any;
  isLoading: any;
};

const SummaryGroupsLevel1Table: React.FC<Props> = ({
  selectOptionsQuery,
  // allProductsQuery,
  gridRef,
  pricePointSummary,
  currencyIsoCode,
  isLoading
}) => {
  // eslint-disable-next-line
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [allFields, setAllFields] = useState<any[]>([]);
  const [rowData, setRowData] = useState<any[]>([]);
  const columnApi = useRef<ColumnApi | null>(null);
  const { token } = theme.useToken();

  useEffect(() => {
    if (pricePointSummary.data) {
      setAllFields(
        getSummaryGroupLevel1Metadata({
          tlLineItems: pricePointSummary.data,
          currencyIsoCode
        })
      );
      const { formatRowData, totalRowData } = formatSGLevel1TableRowData(pricePointSummary.data);
      setRowData([
        ...formatRowData,
        { name: `${LabelNames.offer_quote} Subtotal`, isHighlightRow: true, phases: totalRowData }
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pricePointSummary]);

  const expandAllDimensions = () => {
    gridRef.current?.forEachNode((node: any) =>
      node.setData({ ...node.data, expandDimensions: !(node.data?.expandDimensions ?? false) })
    );
  };

  const isExpandAllDimensions = (params: GetMainMenuItemsParams) => {
    return !!params.api.getRowNode('0')?.data?.expandDimensions;
  };

  // const onColumnGroupOpened = (event: ColumnGroupOpenedEvent) => {
  //   if (event.columnGroup) {
  //     const allColumnsInGroup = event.columnGroup.getLeafColumns().map((col) => col.getColId());

  //     if (columnApi.current) {
  //       columnApi.current.autoSizeColumns(allColumnsInGroup);
  //       const colIds = getDisplayedColumnIds(columnApi.current.getAllDisplayedColumnGroups() || []);
  //       if (isEmpty(colIds)) {
  //         columnApi.current.resetColumnState();
  //       }
  //     }
  //   }
  // };

  // const nameCellRenderer = (params: any) => {
  //   const foundProduct = find(allProductsQuery.data, (prod) => prod.id == params.data.productId);
  //   // console.log({ foundProduct });
  //   const fields = ['name', 'tags', 'kvTags', 'classificationL1', 'classificationL2'];
  //   return (
  //     <Flex className="gap-2 items-center">
  //       <Popover
  //         content={
  //           foundProduct ? (
  //             <Flex vertical>
  //               {map(fields, (field) => (
  //                 <Text level={2}>
  //                   <span className="mr-2">{startCase(field)}:</span>
  //                   {!['tags', 'kvTags'].includes(field) && <b>{foundProduct[field]}</b>}
  //                   {field == 'tags' && splitTagObjects(foundProduct.tags)}
  //                   {field == 'kvTags' && splitKvTagObjects(foundProduct.kvTags)}
  //                 </Text>
  //               ))}
  //             </Flex>
  //           ) : (
  //             <Text>Product not found</Text>
  //           )
  //         }
  //       >
  //         <Button
  //           style={{ paddingInline: 'revert' }}
  //           icon={<InfoCircleFilled style={{ color: token.colorInfo }} />}
  //           type="text"
  //         />
  //       </Popover>
  //       <span className="truncate">{params.data?.productName}</span>
  //     </Flex>
  //   );
  // };

  return (
    <div>
      <div className="ag-theme-custom">
        <div style={{ height: 500 }}>
          <Table
            loading={isLoading}
            table={{
              rowData: rowData,
              columnDefs: mapTableColumns({
                fields: allFields,
                selectionMap: selectOptionsQuery?.data
              }),
              // autoGroupColumnDef: {
              //   headerName: 'Name',
              //   field: 'groupName',
              //   pinned: 'left',
              //   minWidth: 250,
              //   headerCheckboxSelection: true,
              //   cellRendererParams: {
              //     checkbox: true,
              //     suppressCount: true
              //     // innerRenderer: 'nameCellRenderer'
              //   } as IGroupCellRendererParams
              // },
              // components: { nameCellRenderer },
              // treeData: true,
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
                headerClass: 'border-right',
                cellClass: 'border-right',
                cellStyle: (params: any) => {
                  if (params.data.isHighlightRow) {
                    return { backgroundColor: token.colorPrimaryBg, color: token.colorPrimary, fontSize: 14 };
                  }
                  return null;
                }
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default SummaryGroupsLevel1Table;
