'use client';

import React, { MutableRefObject, useCallback, useEffect, useState } from 'react';

import { InfoOutlined } from '@ant-design/icons';
import { GridApi } from 'ag-grid-community';
import { Col, Row, theme } from 'antd';
import { camelCase, each, flatMapDeep, isEmpty, map, uniq } from 'lodash';

import { mapBagLineItemsTreeData } from '@/components/bag/helper';
import { getLineItemMetadata, getSOWMetadata } from '@/components/common/metadata/pricing/lineItem';
import { getMDQBagMetadata } from '@/components/common/metadata/setup/bag';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType, QuoteRenderType } from '@/constants/renderType';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetAllSetupObjectsQuery,
  useGetAssetLineItemByQuoteIdQuery,
  useGetClmObjectQuery,
  useGetMetabenchObjByNameQuery,
  useGetPriceListItemsByIdsQuery,
  useGetQuoteLineItemByQuoteIdQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { ILineItem } from '@/types/catalog';
import { Mode } from '@/types/modal';
import { convertDateToReadableFormat } from '@/utils/dateUtils';

type Props = {
  isSOW?: boolean;
  parentData: any;
  tab: string;
  apiRef?: MutableRefObject<GridApi<any> | undefined>;
  triggerRefetch?: number;
  onView: (id: string, tab: ClmRenderType | QuoteRenderType) => any; // eslint-disable-line
  onEdit?: (id: string, tab: ClmRenderType | QuoteRenderType, mode: Mode) => any; // eslint-disable-line
  onDelete?: (id: string, tab: ClmRenderType | QuoteRenderType, mode: Mode) => any; // eslint-disable-line
};

const LineItemTable: React.FC<Props> = ({ ...props }) => {
  const { isSOW = false, parentData, tab, triggerRefetch, apiRef, onView, onDelete, onEdit } = props;
  const { token } = theme.useToken();
  const { bagData } = useCatalog();

  const [allFields, setAllFields] = useState<any>([]);
  const [rowData, setRowData] = useState<any[]>([]);
  const [allPriceListItemIds, setAllPriceListItemIds] = useState<string[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Pricing.lineitem,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allUoMsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const allUomcQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.unitOfMeasureConversion });
  const allPriceListItemsQuery = useGetPriceListItemsByIdsQuery(
    { ids: allPriceListItemIds },
    { skip: isEmpty(allPriceListItemIds) }
  );

  const quoteLineItemsQuery = useGetQuoteLineItemByQuoteIdQuery(parentData?.id, {
    skip: !parentData?.id || parentData?.status !== 'finalized'
  });
  const assetLineItemsQuery = useGetAssetLineItemByQuoteIdQuery(parentData?.id, {
    skip: !parentData?.id || parentData?.status !== 'accepted'
  });
  const quoteContractLineItemsQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.contract_line_items_by_contractId}${parentData?.contractId}` },
    {
      skip: !parentData?.contractId
    }
  );
  const contractLineItemsQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.contract_line_items_by_contractId}${parentData?.id}` },
    {
      skip: !parentData?.id || tab !== ClmRenderType.LineItems
    }
  );

  useEffect(() => {
    if (triggerRefetch && triggerRefetch > 0) {
      quoteLineItemsQuery.refetch();
      assetLineItemsQuery.refetch();
      quoteContractLineItemsQuery.refetch();
      contractLineItemsQuery.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerRefetch]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      if (isSOW) {
        setAllFields(getSOWMetadata());
      } else if (parentData?.isMultiDimension) {
        const priceUoMOptions = allUoMsQuery.data;
        const allUoMCs = allUomcQuery.data;
        const allPriceListItems = allPriceListItemsQuery.data;

        setAllFields(
          getMDQBagMetadata({
            token,
            removeRow: () => {},
            tlLineItems: bagData?.tlLineItems || {},
            priceUoMOptions,
            allUoMCs,
            allPriceListItems,
            onClickConfig: () => {},
            setOpenRampModal: () => {},
            onClickAdjustment: () => {},
            onClickMatrix: () => {},
            onOpenSimpleAdjustment: () => {},
            openCommittedUsageModal: () => {}
          })
        );
      } else {
        setAllFields(
          getLineItemMetadata({ entityDef: entityDefQuery?.data }).filter(
            (f) => !['productName', 'name'].includes(f.name as string)
          )
        );
      }
    }
  }, [
    entityDefQuery,
    isSOW,
    parentData?.isMultiDimension,
    token,
    allUoMsQuery.data,
    allUomcQuery.data,
    allPriceListItemsQuery.data,
    bagData?.tlLineItems
  ]);

  const getItems = useCallback(() => {
    if (isSOW) {
      return contractLineItemsQuery.data;
    }
    switch (tab) {
      case QuoteRenderType.LineItems:
        if (parentData?.status === 'finalized') {
          return bagData?.lineItems;
        } else if (parentData?.status === 'accepted') {
          return bagData?.lineItems;
        } else {
          return bagData?.lineItems;
        }
      case QuoteRenderType.AssetLineItems:
        return assetLineItemsQuery.data;
      case QuoteRenderType.ContractLineItems:
        return quoteContractLineItemsQuery.data;
      case ClmRenderType.LineItems:
        return contractLineItemsQuery.data;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    tab,
    isSOW,
    parentData,
    bagData,
    assetLineItemsQuery,
    quoteLineItemsQuery,
    contractLineItemsQuery,
    quoteContractLineItemsQuery
  ]);

  useEffect(() => {
    const allItems = getItems() as any[];
    if (!isEmpty(allItems) || allItems?.length === 0) {
      let priceListItemIds: string[] = [];
      if (parentData?.isMultiDimension) {
        const flattedTlItems = flatMapDeep(bagData?.tlLineItems, (locations, timePeriodName) => {
          return map(locations, (tlItems, locationName) =>
            map(tlItems, (item) => ({ ...item, timePeriodName, locationName }))
          );
        });

        let rowDataMap: Record<
          string,
          (ILineItem & {
            timePeriodName: string;
            locationName: string;
          })[]
        > = {};
        each(flattedTlItems, (item) => {
          const key = `${item.parentProductId}_${item.productId}`;
          rowDataMap[key] = [...(rowDataMap[key] || []), item];
        });

        const productLineItems = map(rowDataMap, (tlLineItems) => {
          const productDimensionsMap: Record<string, (ILineItem & { locationName: string })[]> = {};
          each(tlLineItems, ({ timePeriodName, ...item }) => {
            productDimensionsMap[timePeriodName] = [...(productDimensionsMap[timePeriodName] || []), item];
          });

          const dimensionsFields: Record<string, any> = {};
          each(productDimensionsMap, (items, timeName) => {
            each(items, (item) => {
              priceListItemIds.push(item.priceListItemId);
              dimensionsFields[`${camelCase(timeName)}-${camelCase(item.locationName)}-quantity`] = item.quantity;
              dimensionsFields[`${camelCase(timeName)}-${camelCase(item.locationName)}-netPrice`] = item.netPrice;
              dimensionsFields[`${camelCase(timeName)}-${camelCase(item.locationName)}-priceUOMId`] =
                item.priceUOMId || '--Empty--';
              dimensionsFields[`${camelCase(timeName)}-${camelCase(item.locationName)}-tlLineItem`] = { ...item };
            });
          });
          return {
            ...tlLineItems[0],
            ...dimensionsFields
          };
        });

        setAllPriceListItemIds(uniq(priceListItemIds));
        const _treeData = mapBagLineItemsTreeData(productLineItems, false);
        setRowData(map(_treeData, (item: any) => ({ ...item, action: 1 })));
      } else {
        const _rowData = mapBagLineItemsTreeData(allItems);
        setRowData(_rowData);
      }
    }
  }, [getItems, parentData?.isMultiDimension, bagData?.tlLineItems]);

  return (
    <div className="h-[500px]">
      {isSOW ? (
        <Table
          table={{
            columnDefs: mapTableColumns({
              fields: allFields,
              selectionMap: selectOptionsQuery?.data
            }),
            rowData,
            onGridReady: (params) => {
              if (apiRef) {
                apiRef.current = params.api;
              }
            },
            treeData: true,
            getDataPath: (data) => data?.tree,
            autoGroupColumnDef: { field: 'productName', headerName: 'Product Name' }
          }}
        />
      ) : (
        <Table
          table={{
            columnDefs: mapTableColumns({
              fields: allFields,
              selectionMap: selectOptionsQuery?.data,
              onView: onView,
              onEdit: onEdit,
              onDelete: onDelete,
              customActions: (data: any) => [
                {
                  tooltipProps: {
                    title: (
                      <Row>
                        <Col span={10}>
                          <Text strong>Start Date</Text>
                        </Col>
                        <Col span={14}>
                          <Text>{convertDateToReadableFormat(data?.startDate)}</Text>
                        </Col>
                        <Col span={10}>
                          <Text strong>End Date</Text>
                        </Col>
                        <Col span={14}>
                          <Text>{convertDateToReadableFormat(data?.endDate)}</Text>
                        </Col>
                      </Row>
                    )
                  },
                  buttonProps: { icon: <InfoOutlined /> },
                  hide: !data?.isTimePeriod
                }
              ],
              hideActions: (params: any) => (params.data?.hideRowActions ? ['onView', 'onEdit', 'onDelete'] : [])
            }),
            rowData: rowData,
            treeData: true,
            getDataPath: (data) => data?.tree,
            autoGroupColumnDef: { field: 'productName', headerName: 'Product Name' }
          }}
        />
      )}
    </div>
  );
};

export default LineItemTable;
