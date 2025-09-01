'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  BarChartOutlined,
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  InfoCircleFilled,
  ReloadOutlined
} from '@ant-design/icons';
import {
  ColumnApi,
  ColumnGroupOpenedEvent,
  GetMainMenuItemsParams,
  GridApi,
  IGroupCellRendererParams,
  IRowNode
} from 'ag-grid-community';
import {
  Button,
  Col,
  Dropdown,
  Flex,
  FloatButton,
  Grid,
  MenuProps,
  message,
  Modal as AntModal,
  Popover,
  Row,
  theme,
  Tooltip
} from 'antd';
import dayjs from 'dayjs';
import { camelCase, debounce, each, filter, find, flatMapDeep, isEmpty, map, startCase, uniq, uniqBy } from 'lodash';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

const { useBreakpoint } = Grid;

import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetAllMetabenchObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetMetabenchApiQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useGetTLDataByQuoteIdQuery,
  useUpsertQSmartObjectMutation
} from '@/redux/actions';
import priceListItemAPI, { useGetPriceListItemsByIdsQuery } from '@/redux/actions/setup/priceListItemAPI';
import { ILineItem } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';
import { IObjectSettings } from '@/types/metabench/metabench';
import { Mode } from '@/types/modal';
import { IPriceListItem, IProduct } from '@/types/setup';
import { formatCurrency } from '@/utils/currency';
import { splitKvTagObjects, splitTagObjects } from '@/utils/tag';

import { getDisplayedColumnIds, mapBagLineItemsTreeData } from './helper';
import ManageRampLineModal from './modal/ManageRampLineModal';
import PriceGroupModal from './modal/PriceGroupModal';
import PriceWaterfallModal from './modal/PriceWaterfall/PriceWaterfallModal';
import SimpleRecipeModal from './modal/SimpleRecipeModal';
import SummaryGroupModal from './modal/SummaryGroups';
import CommittedUsageModal from '../bag/modal/CommittedUsageModal';
import MassUpdateModal from '../catalog/modal/MassUpdateModal';
import Loading from '../common/loading/Loading';
import { getMDQBagMetadata, getProductBagMetadata } from '../common/metadata/setup/bag';
import { mapTableColumns } from '../common/table/tableHelper';
import OfferPriceWaterfall from '../cpq/quote/OfferPriceWaterfall';
import { SearchBox } from '../custom/Input';
import Modal from '../custom/Modal';
import Select from '../custom/Select';
import Table from '../custom/Table';
import { Text } from '../custom/Typography';
import MatrixForm from '../setup/product/form/MatrixForm';
import { LineItemCostComponentModal } from '../setup/productv2/costProfile/LineItemCostComponentModal';
import MatrixCollapse from '../setup/productv2/matrix/MatrixCollapse';

import './table.css';

type CommittedUsageModalData = {
  isOpen: boolean;
  basePrice: number;
  committedUsageEntries: any[];
  lineItems: any[];
  productId: string;
  productConfigurationId: string;
  onReset: () => void;
  closeModal: () => void;
  selectedCommittedUsageTenure: any;
  mode?: Mode;
  open: boolean;
};

type Props = {
  quote?: any;
  entity: string;
  upSellBag?: boolean;
  fromQuote?: boolean;
  onCleanBagSuccess?: () => any;
};

const Bag: React.FC<Props> = ({ quote, entity, fromQuote, onCleanBagSuccess }) => {
  const { token } = theme.useToken();
  const user = useAppSelector((state) => state.auth?.loggedInUser);
  const {
    bagData,
    fetching,
    deleting,
    isUpsellBag,
    revenueEntitlePlan,
    isFetchingBagData,
    deleteBagItems,
    repriceLineItems,
    refetchBagData,
    setConfigedLineItem
  } = useCatalog();
  const gridRef = useRef<GridApi | null>(null);
  const columnApi = useRef<ColumnApi | null>(null);
  const router = useRouter();

  const screens: any = useBreakpoint();

  const [openPW, setOpenPW] = useState<boolean>(false);
  const [isOpenSummaryGroups, setOpenSummaryGroups] = useState<boolean>(false);
  const [OpenPriceGroups, setOpenPriceGroups] = useState<'view' | 'manage'>();
  const [rowData, setRowData] = useState<ILineItem[]>([]);
  const [searchText, setSearchText] = useState<string>('');
  const [rampLineData, setRampLineData] = useState<any>();
  const [isOpenRampLine, setOpenRampLine] = useState<boolean>(false);
  const [adjustedItem, setAdjustedItem] = useState<ILineItem>();
  const [costComponent, setCostComponent] = useState<ILineItem>();
  const [matrixPriceListItem, setMatrixPriceListItem] = useState<{
    product: IProduct;
    priceListItem: IPriceListItem;
  }>();
  const [editedMatrix, setEditedMatrix] = useState<any>();
  const [lineItem, setLineItem] = useState<any>();
  const [committedUsageModalData, setCommittedUsageModalData] = useState<CommittedUsageModalData>();
  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const [allPriceListItemIds, setAllPriceListItemIds] = useState<string[]>([]);

  const [openMassUpdate, setOpenMassUpdate] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [openFloatButton, setOpenFloatButton] = useState(false);
  const [hoveredFloatButton, setHoveredFloatButton] = useState(false);
  const [selectedCurrencyId, setSelectedCurrencyId] = useState<string>();
  const [selectedCurrencyIsoCode, setSelectedCurrencyIsoCode] = useState<string>();
  const [simpleRecipeLineItem, setSimpleRecipeLineItem] = useState<ILineItem>();
  const [objectSettings, setObjectSettings] = useState<IObjectSettings | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [selectedRowsCount, setSelectedRowsCount] = useState<number>(0);

  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const allUomcQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.unitOfMeasureConversion });
  const allPriceListItemsQuery = useGetPriceListItemsByIdsQuery(
    { ids: allPriceListItemIds },
    { skip: isEmpty(allPriceListItemIds) }
  );
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: false });
  const allCurrenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const tlDataByQuoteIdQuery = useGetTLDataByQuoteIdQuery(
    { quoteId: quote?.id },
    { skip: !quote || isEmpty(bagData?.tlLineItems) }
  );
  const objectSettingsQuery = useGetMetabenchApiQuery(
    {
      pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=quote-bag`
    },
    { skip: isEmpty(user?.roles) }
  );
  const [upsertQSmartObject] = useUpsertQSmartObjectMutation();

  useEffect(() => {
    if (objectSettingsQuery.isSuccess) {
      const lastIndex = objectSettingsQuery.data?.length - 1;
      setObjectSettings(objectSettingsQuery.data?.[lastIndex]);
    }
  }, [objectSettingsQuery]);

  // const [updateBag, { isLoading: isLoadingUpdateBag }] = useUpdateBagMutation();

  useEffect(() => {
    const isSmall =
      (screens.xs === true || screens.sm === true) &&
      Object.keys(screens).every((key) => key === 'xs' || key === 'sm' || screens[key] === false);
    setIsSmallScreen(isSmall);
  }, [screens]);

  useEffect(() => {
    if (bagData) {
      let productLineItems: ILineItem[] = [];
      let priceListItemIds: string[] = [];
      // console.log(bagData.lineItems);

      const priceUoMOptions = allUoMsQuery.data;
      const allUoMCs = allUomcQuery.data;
      const allPriceListItems = allPriceListItemsQuery.data;
      // if (tab == 'products') {
      if (!isEmpty(bagData.lineItems)) {
        productLineItems = [...bagData.lineItems];
        priceListItemIds = bagData.lineItems.map((item) => item.priceListItemId);
        setSelectedCurrencyId(bagData.lineItems?.[0]?.currencyIsoCode);
        setSelectedCurrencyIsoCode(bagData.lineItems?.[0]?.currencyIsoCode);
        const metadata = getProductBagMetadata({
          objectSettings: objectSettings,
          selectionMap: selectOptionsQuery.data,
          priceUoMOptions,
          allUoMCs,
          allPriceListItems,
          isUpsellBag,
          removeRow,
          setOpenRampModal,
          onClickAdjustment,
          onClickCostComponent,
          onClickConfig,
          onClickMatrix,
          openCommittedUsageModal,
          onOpenSimpleAdjustment: setSimpleRecipeLineItem
        });
        // console.log(
        //   'Bag netPrice metadata:',
        //   metadata.find((field) => field.name === 'netPrice')
        // ); // Debug log
        setAllFields(metadata);
      }
      if (!isEmpty(bagData.tlLineItems)) {
        const flattedTlItems = flatMapDeep(bagData.tlLineItems, (locations, timePeriodName) => {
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
        // rowDataMap = splitByParentProductId(rowDataMap);
        // console.log({ rowDataMap });
        productLineItems = map(rowDataMap, (tlLineItems) => {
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
        if (!isEmpty(flattedTlItems)) {
          setSelectedCurrencyId(flattedTlItems?.[0]?.currencyIsoCode);
          setSelectedCurrencyIsoCode(flattedTlItems?.[0]?.currencyIsoCode);
        }

        let orderedData: any = {};
        if (!isEmpty(tlDataByQuoteIdQuery?.data?.data)) {
          const timeLocationAssocs = filter(
            map(tlDataByQuoteIdQuery?.data?.data, (tlDimension) => {
              return tlDimension as IMDTimeLocationAssociation;
            }),
            (tl) => !!tl
          );

          const sortedtlAssociatons = timeLocationAssocs.sort((a: any, b: any) => {
            if (a.timeandlocation?.timePeriodDimension && b.timeandlocation?.timePeriodDimension) {
              const startDateA = dayjs(a.timeandlocation.timePeriodDimension?.startDate);
              const startDateB = dayjs(b.timeandlocation.timePeriodDimension?.startDate);

              // First, compare by startDate
              if (startDateA.isBefore(startDateB)) return -1;
              if (startDateA.isAfter(startDateB)) return 1;

              // If startDate is the same, compare by endDate
              const endDateA = dayjs(a.timeandlocation.timePeriodDimension?.endDate);
              const endDateB = dayjs(b.timeandlocation.timePeriodDimension?.endDate);

              if (endDateA.isBefore(endDateB)) return -1;
              if (endDateA.isAfter(endDateB)) return 1;
            }

            return 0;
          });

          sortedtlAssociatons.forEach((o) => {
            if (bagData.tlLineItems[o.timeandlocation?.timePeriodDimension?.name]) {
              orderedData[o.timeandlocation.timePeriodDimension?.name] =
                bagData.tlLineItems[o.timeandlocation.timePeriodDimension?.name];
            }
          });
        } else {
          orderedData = bagData.tlLineItems;
        }

        setAllFields(
          getMDQBagMetadata({
            token,
            removeRow,
            tlLineItems: orderedData,
            priceUoMOptions,
            allUoMCs,
            allPriceListItems,
            onClickConfig,
            setOpenRampModal,
            onClickAdjustment,
            onClickMatrix,
            onOpenSimpleAdjustment: setSimpleRecipeLineItem,
            openCommittedUsageModal,
            objectSettings: objectSettings
          })
        );
      }
      const _treeData = mapBagLineItemsTreeData(productLineItems, isUpsellBag);
      // console.log({ _treeData });
      const data = map(_treeData, (item: any) => ({ ...item, action: 1 }));
      const filtered: (ILineItem & { tree: string[] })[] = [];
      each(data, (i) => {
        const isSearched = isEmpty(searchText) || i.productName?.toLowerCase()?.includes(searchText.toLowerCase());
        if (isSearched && i.tree.length == 1) {
          filtered.push({ ...i, adjustmentType: i.adjustmentType || '--Empty--' });
          const children = filter(data, (e) => e.tree.length > 1 && e.tree.includes(i.tree[0]));
          filtered.push(...children.map((c) => ({ ...c, adjustmentType: c.adjustmentType || '--Empty--' })));
        }
      });
      // console.log({ filtered });
      setRowData(uniqBy(filtered, 'id'));
      setAllPriceListItemIds(uniq(priceListItemIds));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    bagData,
    searchText,
    tlDataByQuoteIdQuery,
    allUoMsQuery,
    allUomcQuery,
    allPriceListItemsQuery,
    objectSettings,
    allProductsQuery
  ]);

  const removeRow = (data: any) => {
    deleteBagItems([data]);
  };

  const handleMenuClick: MenuProps['onClick'] | any = async (e: any) => {
    if (!gridRef.current) return;
    const selectedLineItems: ILineItem[] = gridRef.current.getSelectedRows();

    if (e.key === 'Reprice') {
      let repricedLineItems: ILineItem[] = [];
      if (!isEmpty(bagData?.tlLineItems)) {
        each(selectedLineItems, (row) => {
          each(row, (value, key) => {
            if (key.includes('tlLineItem')) repricedLineItems.push(value);
          });
        });
      } else {
        repricedLineItems = selectedLineItems;
      }

      if (isEmpty(repricedLineItems)) {
        dispatchResponseMessage({
          errorMessage: 'No rows modified to reprice.',
          messageType: 'error',
          entity: 'Bag Reprice Error'
        });
      } else {
        repriceLineItems({
          lineItems: repricedLineItems,
          currencyIsoCode: selectedCurrencyIsoCode || 'EUR',
          includeNonPriced: true // purpose: to reprice non-hasPricing items also
        });
      }
    } else if (e.key === 'Remove') {
      if (isEmpty(selectedLineItems)) {
        AntModal.confirm({
          title: 'Delete Confirmation',
          content: 'Are you sure you want to delete the all bag items?',
          okText: 'Yes',
          cancelText: 'No',
          onOk() {
            cleanBag();
          }
        });
      } else {
        deleteBagItems(selectedLineItems);
      }
    } else if (e.key == 'Edit') {
      setOpenMassUpdate(true);
    } else if (e.key == 'Finalize') {
      if (!bagData) {
        message.error('No bag data found');
        return;
      }
      setLoading(true);
      let response: any;
      if (revenueEntitlePlan?.plan) {
        response = await upsertQSmartObject({
          pathName: `plans/finalize-upsell`,
          payload: {
            revenueEntitlementId: revenueEntitlePlan?.revenueEntitlement.id,
            productConfigurationId: bagData.configuration.id,
            lineItems: bagData.lineItems.map((x) => x.id)
          }
        });
      } else {
        response = await upsertQSmartObject({
          pathName: `revenue-entitlements/${revenueEntitlePlan?.revenueEntitlement.id}/renewal/process`,
          payload: {
            productConfigurationId: bagData.configuration.id,
            lineItems: bagData.lineItems.map((x) => x.id)
          }
        });
      }
      const isSuccess = dispatchResponseMessage({
        response,
        successMessage: 'Finalized all lines successfully.',
        errorMessage: 'Failed to finalize all lines.',
        entity: 'Line Items'
      });
      if (isSuccess) {
        router.push(`/dashboard/revenueEntitlement`);
      }
      setLoading(false);
    }

    gridRef.current.deselectAll();
  };

  const cleanBag = async () => {
    if (bagData) {
      const flattedTlItems = flatMapDeep(bagData.tlLineItems, (locations, timePeriodName) => {
        return map(locations, (tlItems, locationName) =>
          map(tlItems, (item) => ({ ...item, timePeriodName, locationName }))
        );
      });
      await deleteBagItems([...bagData.lineItems, ...flattedTlItems]);
      setRowData([]);
      onCleanBagSuccess?.();
    }
  };

  const setOpenRampModal = (rampLineData?: any) => {
    setOpenRampLine(!isOpenRampLine);
    setRampLineData(rampLineData);
  };

  const dispatch = useAppDispatch();
  const openCommittedUsageModal = async (
    { childLineItems, parentLineItem }: { childLineItems: ILineItem[]; parentLineItem: ILineItem },
    productFGId: any,
    selectedCommittedUsageTenure: any
  ) => {
    const productPLI = dispatch(
      priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate({
        model: parentLineItem?.model,
        productIds: productFGId?.split('_')?.[1]
      })
    );
    const foundPLI = find((productPLI as any)?.data, (pli) => pli?.featureGroupId === parentLineItem?.featureGroupId);
    setLineItem(parentLineItem);
    setCommittedUsageModalData({
      isOpen: true,
      basePrice: foundPLI?.listPrice,
      committedUsageEntries: foundPLI?.committcommittedUsageList,
      lineItems: childLineItems,
      productConfigurationId: parentLineItem.configurationId,
      productId: productFGId,
      selectedCommittedUsageTenure,
      closeModal: () => {},
      onReset: () => {},
      mode: Mode.Create,
      open: true
    });
  };

  const onClickCostComponent = (data: ILineItem) => {
    setCostComponent(data);
  };

  const onClickAdjustment = (data: ILineItem) => {
    setAdjustedItem(data);
  };

  const onClickMatrix = async (data: ILineItem) => {
    const productPLI = await dispatch(
      priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate({
        model: data?.model,
        productIds: [data.productId]
      })
    );
    const product = find(allProductsQuery.data, (prod) => prod.id == data.productId);
    setMatrixPriceListItem({ product, priceListItem: productPLI.data[0] });
  };

  const handleClickSummaryGroup = (open: boolean) => {
    setOpenSummaryGroups(open);
  };

  const handleClickPriceGroup: MenuProps['onClick'] = (e) => {
    setOpenPriceGroups(e.key as 'view' | 'manage');
  };

  const onClickConfig = (data: ILineItem) => {
    setConfigedLineItem(data);
  };

  const expandAllDimensions = () => {
    gridRef.current?.forEachNode((node) =>
      node.setData({ ...node.data, expandDimensions: !(node.data?.expandDimensions ?? false) })
    );
  };

  // show/hide check icon
  const isExpandAllDimensions = (params: GetMainMenuItemsParams) => {
    return !!params.api.getRowNode('0')?.data?.expandDimensions;
  };

  const nameCellRenderer = (params: any) => {
    const foundProduct = find(allProductsQuery.data, (prod) => prod.id == params.data?.productId);
    let featureX: any = {};
    let featureOffering: any = {};
    if (params.data?.productType === 'FeatureOffering') {
      featureX = find(
        bagData?.lineItems,
        (item) => item.lineType === 'FeatureX' && item.productId === params.data.parentProductId
      );
    } else if (params.data?.productType?.toLowerCase() === 'feature') {
      featureX = find(
        bagData?.lineItems,
        (item) => item.lineType === 'FeatureX' && item.productId === params.data.mainParentId
      );
      featureOffering = find(
        bagData?.lineItems,
        (item) => item.lineType === 'FeatureOffering' && item.productId === params.data.parentProductId
      );
    }

    const fields = ['name', 'tags'];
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
                {featureX && featureX?.productName && (
                  <Text level={2}>
                    <span className="mr-2">{'FeatureX'}:</span>
                    <b>{featureX?.productName}</b>
                  </Text>
                )}
                {params.data?.productType?.toLowerCase() === 'feature' &&
                  featureOffering &&
                  featureOffering?.productName && (
                    <Text level={2}>
                      <span className="mr-2">{'FeatureOffering'}:</span>
                      <b>{featureOffering?.productName}</b>
                    </Text>
                  )}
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

  // const autoSizeColumns = () => {
  //   if (columnApi.current) {
  //     const colIds = getDisplayedColumnIds(columnApi.current.getAllDisplayedColumnGroups() || []);
  //     if (!isEmpty(colIds)) {
  //       columnApi.current.autoSizeAllColumns();
  //     } else {
  //       columnApi.current.resetColumnState();
  //     }
  //   }
  // };
  // useEffect(autoSizeColumns);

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

  const onCurrencyChange = (id: string) => {
    setSelectedCurrencyId(id);
    const selectedCurrency = find(allCurrenciesQuery.data, (curr) => curr.id === id);
    setSelectedCurrencyIsoCode(selectedCurrency?.currencyIsoCode || 'EUR');
    gridRef.current?.forEachNode((node: IRowNode) => {
      node.setSelected(true);
    }); // dispatchResponseMessage({
    //   infoMessage: 'Please perform Reprice on all lines.',
    //   messageType: 'info',
    //   entity: 'Reprice'
    // });
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debounceSearchText = useCallback(
    debounce((value) => setSearchText(value), 500),
    []
  );

  const handleMouseEnter = () => {
    setHoveredFloatButton(true);
  };

  const handleMouseLeave = () => {
    setHoveredFloatButton(false);
  };
  const handleOpenChange = (openStatus: boolean) => {
    setOpenFloatButton(openStatus);
  };

  return (
    <>
      {costComponent && (
        <LineItemCostComponentModal lineItem={costComponent} onCancel={() => setCostComponent(undefined)} />
      )}
      {simpleRecipeLineItem && (
        <SimpleRecipeModal
          lineItem={simpleRecipeLineItem}
          parentDetail={{
            id: fromQuote ? quote?.id : revenueEntitlePlan?.revenueEntitlement.id,
            isMultiDimension: quote?.isMultiDimension || false,
            name: fromQuote ? quote?.name : revenueEntitlePlan?.revenueEntitlement.name,
            type: fromQuote ? 'quote' : 'entitlement'
          }}
          onClose={() => setSimpleRecipeLineItem(undefined)}
          onRefetch={refetchBagData}
          openRecipeModal={true}
        />
      )}
      {openMassUpdate && (
        <MassUpdateModal
          open={openMassUpdate}
          rowSelected={gridRef.current?.getSelectedRows() ?? []}
          entity={entity}
          onClose={() => setOpenMassUpdate(false)}
          onRefetchBagConfigById={refetchBagData}
          onUpdateFailed={() => {
            gridRef.current?.forEachNode((node: IRowNode) => {
              node.setSelected(false);
            });
          }}
        />
      )}
      {matrixPriceListItem && (
        <Modal
          open={!!matrixPriceListItem}
          onCancel={() => setMatrixPriceListItem(undefined)}
          title="Edit Matrix"
          width={1000}
        >
          <MatrixCollapse priceListItem={matrixPriceListItem?.priceListItem} />
        </Modal>
      )}
      {editedMatrix && (
        <Modal
          open={!!matrixPriceListItem}
          onCancel={() => setMatrixPriceListItem(undefined)}
          title="Edit Matrix"
          width={1000}
        >
          <MatrixForm
            matrix={editedMatrix}
            pli={matrixPriceListItem?.priceListItem}
            product={matrixPriceListItem?.product}
            onCancel={() => setEditedMatrix(undefined)}
          />
        </Modal>
      )}
      <div className="h-full overflow-auto">
        {adjustedItem && (
          <PriceWaterfallModal lineItem={adjustedItem} onCloseModal={() => setAdjustedItem(undefined)} quote={quote} />
        )}
        {isOpenSummaryGroups && (
          <SummaryGroupModal
            quote={quote}
            open={isOpenSummaryGroups}
            configId={bagData?.configuration?.id}
            onCloseModal={() => setOpenSummaryGroups(false)}
            currencyIsoCode={selectedCurrencyIsoCode}
          />
        )}
        {OpenPriceGroups && (
          <PriceGroupModal
            mode={OpenPriceGroups}
            selectedLineItems={gridRef.current?.getSelectedRows() ?? []}
            onClose={() => setOpenPriceGroups(undefined)}
          />
        )}
        {isOpenRampLine && (
          <ManageRampLineModal
            open={isOpenRampLine}
            rampLineData={rampLineData}
            onClose={() => setOpenRampLine(false)}
            refetchBag={refetchBagData}
          />
        )}
        {openPW && <OfferPriceWaterfall open={openPW} quoteId={quote.id} onCancel={() => setOpenPW(false)} />}
        {(fetching || deleting || isFetchingBagData || loading) && <Loading></Loading>}
        <Flex className="mb-3 items-center" justify={fromQuote ? 'space-between' : 'end'}>
          <Flex gap={8}>
            {!fromQuote && (
              <Tooltip title="Refresh">
                <Button size="large" icon={<ReloadOutlined />} type="primary" onClick={refetchBagData} />
              </Tooltip>
            )}
            <SearchBox
              placeholder="Search something"
              className="w-[200px]"
              size="large"
              onChange={(e) => debounceSearchText(e.target.value)}
            />
            {objectSettings?.customFields?.allowCurrencyChange && (
              <Select
                placeholder="Select currency"
                value={selectedCurrencyId}
                size="large"
                className="w-[100px]"
                options={map(allCurrenciesQuery.data, (curr) => ({ value: curr.id, label: curr.currencyIsoCode }))}
                onChange={onCurrencyChange}
              />
            )}
          </Flex>
          {fromQuote && (
            <Flex gap={8}>
              <Tooltip title="Refresh">
                <Button size="middle" icon={<ReloadOutlined />} type="primary" onClick={refetchBagData} />
              </Tooltip>
              {objectSettings?.customFields?.hasQuoteWaterfall && (
                <Tooltip title="Waterfall">
                  <Button
                    size="middle"
                    shape="circle"
                    type="text"
                    icon={<BarChartOutlined />}
                    style={{ background: 'rgba(73, 71, 224, 0.88)' }}
                    className="text-white shadow-md"
                    onClick={() => setOpenPW(true)}
                  />
                </Tooltip>
              )}
              {objectSettings?.customFields?.hasPriceGroup && (
                <Dropdown
                  menu={{
                    items: [
                      { label: 'View', key: 'view' },
                      { label: 'Manage', key: 'manage' }
                    ],
                    onClick: handleClickPriceGroup
                  }}
                >
                  <Button size="large">Price Groups</Button>
                </Dropdown>
              )}
              {objectSettings?.customFields?.hasSummaryGroups && (
                <Button onClick={() => handleClickSummaryGroup(true)} size="large">
                  Summary Groups
                </Button>
              )}
            </Flex>
          )}
        </Flex>
        {allProductsQuery.isSuccess && (
          <div
            style={{ height: `calc(100% - ${fromQuote ? 97 : 109}px)`, minHeight: 300 }}
            className="[&_.ag-cell-wrapper]:pl-0 [&_.ag-cell-wrapper]:ml-0"
          >
            <Table
              table={{
                rowData: rowData,
                columnDefs: mapTableColumns({
                  fields: allFields,
                  selectionMap: selectOptionsQuery?.data
                }),
                autoGroupColumnDef: {
                  headerName: 'Name',
                  field: 'productName',
                  pinned: 'left',
                  minWidth: 250,
                  headerCheckboxSelection: true,
                  cellRendererParams: {
                    checkbox: true,
                    suppressCount: true,
                    innerRenderer: 'nameCellRenderer'
                  } as IGroupCellRendererParams
                },
                components: { nameCellRenderer },
                treeData: true,
                getDataPath: (data: any) => data.tree,
                groupSelectsChildren: true,
                rowSelection: 'multiple',
                suppressAggFuncInHeader: false,
                suppressRowClickSelection: true,
                onSelectionChanged: (e) => setSelectedRowsCount(e.api.getSelectedRows().length),
                onGridReady: (params) => {
                  gridRef.current = params.api;
                  columnApi.current = params.columnApi;
                },
                tooltipShowDelay: 0,
                tooltipHideDelay: 2000,
                getMainMenuItems: (params) => [
                  ...params.defaultItems,
                  { name: 'Expand All Dimensions', action: expandAllDimensions, checked: isExpandAllDimensions(params) }
                ],
                defaultColGroupDef: { headerClass: 'border-right' },
                defaultColDef: {
                  cellStyle: (params) => {
                    const { level } = params.node;
                    const indent = 24;
                    const groupCol = params.column.getColId() === 'ag-Grid-AutoColumn';
                    if (groupCol) {
                      return {
                        paddingLeft: level * indent + 'px'
                      };
                    }
                  }
                },
                onColumnGroupOpened: onColumnGroupOpened,
                onCellValueChanged: (event) => {
                  // console.log(event);
                  if (event.column.getColId() == 'priceUOM' || event.column.getColId().includes('priceUOM')) {
                    dispatchResponseMessage({
                      infoMessage: 'Please perform Reprice on all lines.',
                      messageType: 'info',
                      entity: 'Reprice'
                    });
                  }
                },
                ...(!isEmpty(bagData?.tlLineItems)
                  ? { defaultColDef: { headerClass: 'border-right', cellClass: 'border-right' } }
                  : {})
              }}
            />
          </div>
        )}
        {allProductsQuery.isLoading && <Loading />}
        {/* {!fromQuote && (
          <Flex justify="space-between" align="center" className="mt-5 mb-2">
            <Text level={3}>Summary Groups</Text>
            <Button icon={<EyeOutlined />} type="text" onClick={() => handleClickSummaryGroup(true)}>
              Summary Groups
            </Button>
          </Flex>
        )} */}
        <Row justify="space-between" align={'middle'} className="py-2 px-6">
          <Col span={8}>
            <Row justify={'start'}>
              <Col>
                <div>Total Selected Products:</div>
              </Col>
              <Col className="ml-4">
                <div>{selectedRowsCount}</div>
              </Col>
            </Row>
          </Col>
          {/* <Col span={8}>
            <Flex className="pl-6">
              <div>Total Discount:</div>
              <div className="ml-4">0</div>
            </Flex>
          </Col> */}
          <Col span={8}>
            <Flex align="center" justify="end">
              <Flex>
                <span>Total Amount:</span>
                <span style={{ color: token.colorPrimary }} className="ml-2">
                  {formatCurrency(bagData?.summary?.netAmount || 0, selectedCurrencyIsoCode)}
                </span>
              </Flex>
              {!isSmallScreen ? (
                <Dropdown
                  menu={{
                    items: [
                      ...(isUpsellBag ? [{ label: 'Finalize', key: 'Finalize' }] : []),
                      { label: 'Reprice', key: 'Reprice' },
                      { label: 'Edit', key: 'Edit' },
                      { label: 'Remove', key: 'Remove' }
                    ],
                    onClick: handleMenuClick
                  }}
                  className="ml-6"
                >
                  <Button type="primary" icon={<DownOutlined />}>
                    Reprice
                  </Button>
                </Dropdown>
              ) : (
                <Tooltip color="black" title="Reprice" placement="left" open={hoveredFloatButton && !openFloatButton}>
                  <FloatButton.Group
                    trigger="hover"
                    type="primary"
                    // style={{ right: 300, bottom: 75 }}
                    style={{ insetInlineEnd: 24 }}
                    onOpenChange={handleOpenChange}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    icon={<Image alt="button" src={'/icons/reprice-white.svg'} width={18} height={18} />}
                  >
                    <Tooltip color="black" title="Reprice" placement="left">
                      <FloatButton
                        onClick={() => handleMenuClick({ key: 'Reprice' })}
                        icon={<Image alt="button" src={'/icons/reprice-black.svg'} width={18} height={18} />}
                      />
                    </Tooltip>
                    <Tooltip color="black" title="Edit" placement="left">
                      <FloatButton onClick={() => handleMenuClick({ key: 'Edit' })} icon={<EditOutlined />} />
                    </Tooltip>
                    <Tooltip color="black" title="Remove" placement="left">
                      <FloatButton onClick={() => handleMenuClick({ key: 'Remove' })} icon={<DeleteOutlined />} />
                    </Tooltip>
                  </FloatButton.Group>
                </Tooltip>
              )}
            </Flex>
          </Col>
        </Row>
        {committedUsageModalData?.isOpen && (
          <CommittedUsageModal
            basePrice={committedUsageModalData?.basePrice}
            closeModal={() => setCommittedUsageModalData({ ...committedUsageModalData, isOpen: false })}
            committedUsageEntries={committedUsageModalData?.committedUsageEntries}
            lineItems={committedUsageModalData?.lineItems}
            onReset={() => setCommittedUsageModalData({ ...committedUsageModalData, isOpen: false })}
            productConfigurationId={committedUsageModalData?.productConfigurationId}
            productId={committedUsageModalData?.productId}
            selectedCommittedUsageTenure={committedUsageModalData?.selectedCommittedUsageTenure}
            lineItem={lineItem}
            mode={Mode.Edit}
            open={true}
          />
        )}
      </div>
    </>
  );
};

export default Bag;
