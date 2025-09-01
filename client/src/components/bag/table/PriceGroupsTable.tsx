import React, { useEffect, useMemo, useState } from 'react';

import { PercentageOutlined } from '@ant-design/icons';
import { ColDef, IRowNode } from 'ag-grid-community';
import { Button, Flex } from 'antd';
import { each, isArray, isEmpty, keys, map, some } from 'lodash';

import Table from '@/components/custom/Table';
import { ILineItem } from '@/types/catalog';
import { formatCurrency } from '@/utils/currency';

import PriceWaterfallModal from '../modal/PriceWaterfall/PriceWaterfallModal';

type Props = {
  columns: any;
  isLoading: boolean;
  gridRef: any;
  priceGroups: any;
  setSelectedNodes: React.Dispatch<React.SetStateAction<IRowNode[]>>;
};

const PriceGroupsTable: React.FC<Props> = ({ columns, isLoading, gridRef, priceGroups, setSelectedNodes }) => {
  const [columnData, setColumnData] = useState<any>([]);
  const [rowData, setRowData] = useState<any>([]);
  const [adjustedItem, setAdjustedItem] = useState<ILineItem>();

  const commonColumns: ColDef[] = [
    {
      field: 'productName',
      editable: true,
      headerName: 'Name',
      minWidth: 240
    },
    {
      cellRenderer: (param: any) => {
        return (
          param.data && (
            <Flex className="h-full items-center">
              {param.value}{' '}
              <Button
                shape="circle"
                type="text"
                icon={<PercentageOutlined />}
                style={{ background: 'rgba(255, 202, 0, 0.88)' }}
                className="size-[32px] text-white shadow-lg"
                onClick={() => onClickAdjustment(param.data)}
              />
            </Flex>
          )
        );
      },
      field: 'adjustments',
      editable: true,
      headerName: 'Adjustments',
      minWidth: 120
    },
    {
      field: 'locationDimensionName',
      editable: true,
      headerName: 'Location Dimension',
      minWidth: 120
    },
    {
      field: 'timeDimensionName',
      editable: true,
      headerName: 'Time Dimension',
      minWidth: 120
    },
    {
      field: 'netPrice',
      editable: true,
      minWidth: 120,
      aggFunc: 'sum',
      headerName: 'Net Price',
      cellRenderer: (params: any) => {
        if (params?.data?.currencyIsoCode) {
          return formatCurrency(params.value, params.data?.currencyIsoCode);
        } else {
          return formatCurrency(params.value, params?.node?.allLeafChildren?.[0]?.data?.currencyIsoCode);
        }
      }
    }
    // {
    //   cellClass: 'cell-quantity',
    //   editable: false,
    //   field: 'totalNetPrice',
    //   headerName: 'Total Net Price',
    //   minWidth: 120
    // }
  ];

  useEffect(() => {
    if (!isEmpty(priceGroups)) {
      setColumnData([
        ...map(columns, (i) => ({ field: i.name, rowGroup: true, enableRowGroup: true, hide: true })),
        ...commonColumns
      ]);
      setRowData(processResponseTree()(priceGroups));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceGroups]);

  const onClickAdjustment = (data: ILineItem) => {
    setAdjustedItem(data);
  };

  // let colGroupData: any = {};
  // const doGroupRecursion = (priceGroups: any, index: any = 0) => {
  //   console.log('index', index);

  //   let colIndex: any = index;

  //   each(priceGroups, (pgValue, pgKey) => {

  //     if (pgKey !== 'lines') {
  //       if (typeof index === 'number') {
  //         colIndex = index + 1;
  //       }
  //     //console.log('pg',isArray(pgValue), pgValue, pgKey,colIndex);
  //     if (isArray(pgValue)) {
  //       const columnInfo = find(columns, (i) => i.sequence === colIndex - 1);
  //       console.log(columnInfo, colIndex - 1);

  //       if (!isEmpty(columnInfo)) {
  //         colGroupData[columnInfo.name] = pgKey
  //         // rows.push({
  //         //  [columnInfo.name] : pgKey,
  //         //  totalNetPrice: pgValue?.[0]?.totalNetPrice,
  //         // })
  //       }
  //       console.log('! linesss', colGroupData);
  //     }
  //       doGroupRecursion(pgValue, colIndex)
  //     } else {
  //       console.log('linesss', colGroupData);
  //       each(pgValue, i => rows.push({...i, ...colGroupData}))
  //     }
  //     ++colIndex;
  //   })
  //   return rows;
  // }

  const processResponseTree = () => {
    const colGroupData: any = {};
    const treeRows: any = [];
    const doRecursive = (data: any, i: number = 0) => {
      each(data, (iVal) => {
        if (isEmpty(iVal?.lines)) {
          const l1 = keys(iVal);
          each(l1, (i2Value) => {
            if (isArray(iVal[i2Value])) {
              // treeRows.push({
              //  [columns[i].name]: i2Value,
              //   totalNetPrice: iVal.totalNetPrice
              // })
              colGroupData[columns[i]?.name] = i2Value;
              const nextIndex = i + 1;
              doRecursive(iVal[i2Value], nextIndex);
            }
          });
        } else {
          each(iVal?.lines, (i) => treeRows.push({ ...i, ...colGroupData }));
        }
      });
      return treeRows;
    };
    return doRecursive;
  };

  const autoGroupColumnDef = useMemo(() => {
    return {
      headerValueGetter: (params: any) => `${params.colDef.headerName} Group Column`,
      minWidth: 220,
      cellRendererParams: {
        suppressCount: true,
        checkbox: true
      }
    };
  }, []);

  return (
    <div className="flex-1 h-full">
      <Table
        loading={isLoading}
        table={{
          rowData: rowData,
          columnDefs: columnData,
          groupDisplayType: 'multipleColumns',
          autoGroupColumnDef: autoGroupColumnDef,
          rowSelection: 'multiple',
          suppressAggFuncInHeader: true, // for netPrice column name -- sum(netPrice) -> Net Price
          onRowSelected: (event) => {
            const deppestSelectedNodes = event.api
              .getSelectedNodes()
              .filter((node) => !some(node.childrenAfterGroup, (child) => child.isSelected()));
            // console.log(deppestSelectedNodes);
            setSelectedNodes(deppestSelectedNodes);
          },
          onGridReady: (p) => {
            gridRef.current = p.api;
          }
        }}
      />
      {adjustedItem && <PriceWaterfallModal lineItem={adjustedItem} onCloseModal={() => setAdjustedItem(undefined)} />}
    </div>
  );
};

export default PriceGroupsTable;
