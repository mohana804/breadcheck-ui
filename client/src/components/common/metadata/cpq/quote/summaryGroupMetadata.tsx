// import NumbericEdit from '@/components/cpq/quote/NumbericEdit';
import { map } from 'lodash';

import HeaderRenderer from '@/components/bag/HeaderRenderer';
import { commonColumns } from '@/helpers/common/entity';
import { ILineItem } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { formatCurrency } from '@/utils/currency';

/* eslint-disable no-unused-vars */
export const getSummaryGroupLevel1Metadata = ({
  tlLineItems,
  currencyIsoCode
}: {
  tlLineItems: any;
  currencyIsoCode: any;
  removeRow?: (data: any) => any;
  onChangeTlItemQuantity?: (fieldName: string, productItem: ILineItem, tlItem: ILineItem, quantity: number) => any;
  onClickConfig?: (data: ILineItem) => any;
  onClickAdjustment?: (data: any) => any;
  setOpenRampModal?: (data: any) => any;
  openCommittedUsageModal?: any;
}) => {
  const cols: IMetadata[] = [
    {
      name: 'name',
      isEditable: false,
      isViewable: true,
      minWidth: 150,
      pinned: 'left'
    },
    {
      name: 'Phases',
      isEditable: false,
      isViewable: true,
      children: map(tlLineItems, (phases, phaseName) => {
        return {
          headerName: phaseName,
          minWidth: 150,
          groupId: phaseName,
          children: map(phases, (_, countryName) => ({
            headerName: countryName,
            minWidth: 150,
            columnGroupShow:
              Number(Object.keys(phases).findIndex((phs) => phs === countryName)) === 0 ? 'close' : 'open',
            children: [
              {
                field: `Price`,
                headerComponent: HeaderRenderer,
                headerComponentParams: { name: 'Price', color: 'gold' },
                minWidth: 150,
                maxWidth: 150,
                colSpan: (params: any) => {
                  const isVoucher = params.data.name === 'voucher';
                  if (isVoucher) return 2;
                  return 1;
                },
                cellRenderer: (params: any) => {
                  const isVoucher = params.data.name === 'voucher';

                  const value = isVoucher
                    ? formatCurrency(params.data.phases?.[phaseName]?.[countryName] || 0, currencyIsoCode)
                    : formatCurrency(params.data.phases?.[phaseName]?.[countryName]?.totalCup || 0, currencyIsoCode);

                  return value;
                }
              },
              {
                field: `Cost`,
                headerComponent: HeaderRenderer,
                headerComponentParams: { name: 'Cost', color: 'red' },
                minWidth: 150,
                maxWidth: 150,
                cellRenderer: (params: any) =>
                  formatCurrency(params.data.phases?.[phaseName]?.[countryName]?.totalCost || 0, currencyIsoCode)
              }
            ]
          }))
        };
      })
    }
  ];
  return [...cols, ...commonColumns];
};

export const getSummaryGroupLevel2Metadata = ({
  rowData,
  tlLineItems,
  currencyIsoCode
}: {
  rowData: any[];
  tlLineItems: any;
  currencyIsoCode: any;
  removeRow?: (data: any) => any;
  onChangeTlItemQuantity?: (fieldName: string, productItem: ILineItem, tlItem: ILineItem, quantity: number) => any;
  onClickConfig?: (data: ILineItem) => any;
  onClickAdjustment?: (data: any) => any;
  setOpenRampModal?: (data: any) => any;
  openCommittedUsageModal?: any;
}) => {
  const cols: IMetadata[] = [
    {
      name: 'l1Code',
      label: 'L1 Code',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l1Description',
      label: 'L1 Description',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l2BGCode',
      label: 'L2 BG Code',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l2BGDescription',
      label: 'L2 BG Description',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l3BGCode',
      label: 'L3 BG Code',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l3BGDescription',
      label: 'L3 BG Description',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l4BG1Code',
      label: 'L4 BG1 Code',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l4BG1Description',
      label: 'L4 BG1 Description',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l5BG2Code',
      label: 'L5 BG2 Code',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l5BG2Description',
      label: 'L5 BG2 Description',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l6BG3Code',
      label: 'L6 BG3 Code',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'l6BG3Description',
      label: 'L6 BG3 Description',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      enableRowGroup: true
    },
    {
      name: 'price',
      label: 'Price',
      isEditable: false,
      isViewable: true,
      minWidth: 80,
      maxWidth: 150,
      hide: true,
      aggFunc: 'Sum',
      enableValue: true,
      suppressColumnsToolPanel: true
    },
    {
      name: 'Phases',
      isEditable: false,
      isViewable: true,
      suppressColumnsToolPanel: true,
      children: map(tlLineItems, (phases, phaseName) => {
        return {
          headerName: phaseName,
          groupId: phaseName,
          suppressColumnsToolPanel: true,
          children: [
            ...map(phases, (_, countryName) => ({
              headerName: countryName,
              minWidth: 150,
              suppressColumnsToolPanel: true,
              columnGroupShow:
                Number(Object.keys(phases).findIndex((phs) => phs === countryName)) === 0 ? 'close' : 'open',
              children: map(['totalIrp', 'totalClp', 'totalCnp', 'totalCp', 'totalCup'], (key) => {
                return {
                  field: `${phaseName}-${key}`,
                  minWidth: 100,
                  // maxWidth: 100,
                  headerName: key.replace('total', '').toUpperCase(),
                  headerClass: key == 'totalCup' ? 'border-right' : undefined,
                  cellClass: key == 'totalCup' ? 'border-right' : undefined,
                  suppressColumnsToolPanel: true,
                  cellRenderer: (params: any) => {
                    // console.log(params.node);
                    const data = params.node.data;
                    return formatCurrency(data?.phases?.[phaseName]?.[countryName]?.[key] || 0, currencyIsoCode);
                  }
                };
              })
            }))
          ]
        };
      })
    }
    // {
    //   name: 'phases',
    //   isEditable: false,
    //   isViewable: true,
    //   suppressColumnsToolPanel: true,
    //   children: map(tlLineItems, (phases, phaseName) => {
    //     return {
    //       headerName: phaseName,
    //       minWidth: 150,
    //       groupId: phaseName,
    //       suppressColumnsToolPanel: true,
    //       children: [
    //         ...map(phases, (rowData, levelName, index) => ({
    //           headerName: levelName,
    //           minWidth: 150,
    //           suppressColumnsToolPanel: true,
    //           columnGroupShow:
    //             Number(Object.keys(phases).findIndex((phs) => phs === levelName)) === 0 ? 'close' : 'open',
    //           children: [
    //             {
    //               headerName: 'Sum (Price)',
    //               headerGroupComponent: HeaderRenderer,
    //               headerGroupComponentParams: { name: 'Sum (Price)', index: Math.ceil(Math.random() * 6) },
    //               columnGroupShow: Number(index) === 0 ? 'close' : 'open',
    //               minWidth: 150,
    //               suppressColumnsToolPanel: true,
    //               children: map(['totalIrp', 'totalClp', 'totalCnp', 'totalCp', 'totalCup'], (key) => {
    //                 return {
    //                   minWidth: 80,
    //                   maxWidth: 150,
    //                   headerName: key.replace('total', '').toUpperCase(),
    //                   suppressColumnsToolPanel: true,
    //                   cellRenderer: (record: any) => {
    //                     const value = record.data.groupName === levelName ? record.data[key] : 0;
    //                     return (
    //                       <>{isNumber(value) ? formatCurrency(Number(value.toFixed(2)), currencyIsoCode) : '--'}</>
    //                     );
    //                   }
    //                 };
    //               })
    //             }
    //           ]
    //         }))
    //       ]
    //     };
    //   })
    // }
  ];
  return [
    ...cols,
    ...commonColumns.map((col) => ({
      ...col, // Spread the existing properties
      suppressColumnsToolPanel: true
    }))
  ];
};
