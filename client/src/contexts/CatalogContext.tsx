'use client';
import React, { Dispatch, SetStateAction, createContext, useEffect, useState } from 'react';

import { Dictionary } from '@reduxjs/toolkit';
import { each, filter, find, flatMapDeep, includes, isEmpty, map, uniqBy } from 'lodash';

import { dispatchResponseMessage } from '@/helpers/common/api';
import { useUpsertQSmartObjectMutation } from '@/redux/actions';
import {
  useAddToBagMutation,
  useDeleteBagItemsMutation,
  useGetBagByConfigIdQuery,
  useInitializeBagQuery,
  useRepriceBagMutation
} from '@/redux/actions/bagAPI';
import { IBagConfig, ILineItem } from '@/types/catalog';
import { IQuote } from '@/types/cpq/quote';
import { GraphNodeData } from '@/types/graph';
import { IRevenueEntitlement, IRevenueEntitlementPlan } from '@/types/revenueEntitlement';
import { IPriceListItem } from '@/types/setup';
import { IProduct, ProductType } from '@/types/setup/product';
import { getAddToBagPayload } from '@/utils/bagUtils';
import { formatCurrency } from '@/utils/currency';

/* eslint-disable no-unused-vars */
export type AddToBagFunc = (
  prods: { product: IProduct; priceListItem: IPriceListItem; attributeGroupMaps?: any[] }[]
) => Promise<ILineItem[] | undefined>;
type RepriceLineItemsFunc = (params: {
  lineItems: ILineItem[];
  currencyIsoCode?: string;
  includeNonPriced?: boolean;
}) => Promise<any>;
export type BagDataType = {
  totals: any;
  summary?: any;
  sheetIds: string[];
  bagItems: ILineItem[];
  lineItems: ILineItem[];
  configuration: IBagConfig;
  isMultiDimension: boolean;
  lineItemByProductId: Dictionary<any>;
  tlLineItems: Record<string, Record<string, ILineItem[]>>;
};
type SkipInitialBagConfig = {
  quoteId?: string;
  contractId?: string;
  revenueEntitlementId?: string;
};
type CatalogProducts = {
  optionProducts: any[];
  products: any[];
  catalogProductsByType: { [key: string]: any[] };
  productsTree: any[];
  productsTreeDatas: GraphNodeData[];
  productsWithNoCategory: any[];
};
type ContextType = {
  bagData?: BagDataType;
  setBagData?: Dispatch<SetStateAction<any>>;
  fetching: boolean;
  deleting: boolean;
  isUpsellBag: boolean;
  addingToBag: boolean;
  revenueEntitlePlan?: {
    revenueEntitlement: IRevenueEntitlement;
    plan?: IRevenueEntitlementPlan;
  };
  catalogProducts?: CatalogProducts;
  customButtons?: React.ReactNode;
  configedProduct?: { product: IProduct; priceListItem: IPriceListItem };
  configedFeatureX?: IProduct;
  configedLineItem?: ILineItem;
  isFetchingBagData?: boolean;
  addProdsToBag: AddToBagFunc;
  refetchBagData: () => any;
  refetchInitialBag: () => any;
  deleteBagItems: (items: ILineItem[], locationDimensionName?: string) => any;
  repriceLineItems: RepriceLineItemsFunc;
  setCatalogProducts: Dispatch<SetStateAction<CatalogProducts | undefined>>;
  setConfigedProduct: Dispatch<SetStateAction<{ product: IProduct; priceListItem: IPriceListItem } | undefined>>;
  setConfigedFeatureX: Dispatch<SetStateAction<IProduct | undefined>>;
  setConfigedLineItem: Dispatch<SetStateAction<ILineItem | undefined>>;
  setQuote(quote: IQuote): any;
  setRevenueEntitlementPlan: (revenue: {
    revenueEntitlement: IRevenueEntitlement;
    plan?: IRevenueEntitlementPlan;
  }) => void;
  getQuoteId: () => string | undefined;
  getQuote: () => IQuote | undefined;
  getTotalNetPrice: () => string | undefined;
  setContractId(id: string): any;
  resetCatalogState: () => void;
};
/* eslint-enable no-unused-vars */

const CatalogContext = createContext<ContextType>({
  fetching: false,
  deleting: false,
  addingToBag: false,
  isUpsellBag: false,
  customButtons: <></>,
  isFetchingBagData: false,
  addProdsToBag: async () => [],
  refetchBagData: () => {},
  refetchInitialBag: () => {},
  deleteBagItems: () => {},
  repriceLineItems: async () => {},
  setRevenueEntitlementPlan: () => {},
  setCatalogProducts: () => {},
  setConfigedProduct: () => {},
  setConfigedFeatureX: () => {},
  setConfigedLineItem: () => {},
  setQuote: () => {},
  getQuoteId: () => '',
  getQuote: () => undefined,
  getTotalNetPrice: () => undefined,
  setContractId: () => {},
  resetCatalogState: () => {}
});

const CatalogProvider: React.FC<{
  children: React.ReactNode;
  upSellBag?: boolean;
  // eslint-disable-next-line no-unused-vars
  skipInitialBagConfig?: (params: SkipInitialBagConfig) => { skip: boolean };
}> = ({ children, upSellBag, skipInitialBagConfig }) => {
  const [bagData, setBagData] = useState<BagDataType>();
  const [quoteId, setQuoteId] = useState<string>();
  const [currentQuote, setCurrentQuote] = useState<any>();
  const [bagNetAmount, setBagNetAmount] = useState<any>();
  const [contract, setContract] = useState<string>();
  const [fetching, setFetching] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [addingToBag, setAddingToBag] = useState(false);
  const [isUpsellBag, setIsUpsellBag] = useState(false);
  const [revenueEntitlePlan, setRevenueEntitlePlan] = useState<{
    revenueEntitlement: IRevenueEntitlement;
    plan?: IRevenueEntitlementPlan;
  }>();
  const [configedLineItem, setConfigedLineItem] = useState<ILineItem>();
  const [configedProduct, setConfigedProduct] = useState<{ product: IProduct; priceListItem: IPriceListItem }>();
  const [configedFeatureX, setConfigedFeatureX] = useState<IProduct>();
  const [catalogProducts, setCatalogProducts] = useState<CatalogProducts>();
  const [productConfigurationId, setProductConfigurationId] = useState<string>();

  const {
    data: initialBagData,
    refetch: refetchInitialBag,
    error: initialBagError
  } = useInitializeBagQuery(
    upSellBag
      ? { revenueEntitlementId: revenueEntitlePlan?.revenueEntitlement.id }
      : quoteId
        ? { quoteId }
        : contract
          ? { contractId: contract }
          : {},
    {
      refetchOnMountOrArgChange: true,
      ...skipInitialBagConfig?.({
        quoteId,
        contractId: contract,
        revenueEntitlementId: revenueEntitlePlan?.revenueEntitlement.id
      })
    }
  );
  const bagDataQuery = useGetBagByConfigIdQuery(productConfigurationId, {
    skip: !productConfigurationId,
    refetchOnMountOrArgChange: true
  });
  const [postUpsellLineItemsQuery] = useUpsertQSmartObjectMutation();

  const [repriceBag] = useRepriceBagMutation();
  const [addLineItems] = useAddToBagMutation();
  const [deleteLineItems] = useDeleteBagItemsMutation();

  useEffect(() => {
    (async () => {
      if (upSellBag && revenueEntitlePlan && productConfigurationId) {
        setFetching(true);
        let lineItems: ILineItem[] = [];
        if (revenueEntitlePlan.plan) {
          const res: any = await postUpsellLineItemsQuery({
            pathName: 'plans/upsell',
            payload: {
              planId: revenueEntitlePlan.plan?.id,
              quoteId: revenueEntitlePlan.revenueEntitlement.quoteId,
              productConfigurationId
            }
          });
          lineItems = res.data?.data;
        } else {
          const response: any = await postUpsellLineItemsQuery({
            pathName: `revenue-entitlements/${revenueEntitlePlan.revenueEntitlement.id}/renewal/prepare?parentConfigurationId=${productConfigurationId}`
          });
          const isSuccess = dispatchResponseMessage({
            response,
            successMessage: 'Fetched Lines for Renewal successfully.',
            errorMessage: 'Failed to fetch Lines for Renewal.',
            entity: 'Renewal: Line Items'
          });
          if (isSuccess) {
            lineItems = response.data?.data;
          } else {
            setFetching(false);
            return;
          }
        }
        // lineItems = filter(lineItems, (lineItem) => !lineItem.parentProductId);
        setBagData({
          configuration: initialBagData.data,
          lineItems,
          bagItems: [...uniqBy(lineItems, 'id')],
          isMultiDimension: false,
          totals: {
            netAmount: lineItems.reduce((acc, item) => {
              const addedPrice = item?.parentProductId === null && item?.netPrice ? item?.netPrice : 0;
              return acc + addedPrice;
            }, 0)
          },
          summary: initialBagData.data?.summary,
          sheetIds: [],
          lineItemByProductId: {},
          tlLineItems: {}
        });
        setFetching(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upSellBag, productConfigurationId, revenueEntitlePlan]);

  useEffect(() => {
    if (initialBagError && (quoteId || contract))
      dispatchResponseMessage({
        response: '',
        entity: 'Bag',
        messageType: 'error',
        name: '',
        errorMessage: <>Failed to retrieve bag data. Adding products will not be possible !!!</>
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBagError]);

  useEffect(() => {
    if (!bagData) {
      if (productConfigurationId) refetchBagData();
      else if (quoteId) refetchInitialBag();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productConfigurationId, quoteId]);

  useEffect(() => {
    if (initialBagData?.data) setProductConfigurationId(initialBagData?.data?.id);
    else setBagData(undefined);
  }, [initialBagData]);

  useEffect(() => {
    if (productConfigurationId && bagDataQuery.data) {
      const lineItems: ILineItem[] = bagDataQuery.data.lineItems;
      const flattedTlItems = flatMapDeep(bagDataQuery.data.tlLineItems, (locations, timePeriodName) => {
        return map(locations, (tlItems, locationName) =>
          map(tlItems, (item) => ({ ...item, timePeriodName, locationName }))
        );
      });
      const currencyCode = isEmpty(lineItems) ? flattedTlItems?.[0]?.currencyIsoCode : lineItems?.[0]?.currencyIsoCode;
      setBagNetAmount(formatCurrency(bagDataQuery.data?.totals?.netAmount, currencyCode));
      const filtered = filter(
        flattedTlItems,
        (lineItem) => lineItem.parentProductId === null || lineItem.parentProductId === undefined
      );
      const groupedByProductId = filtered.reduce((acc, item) => {
        if (!acc[item.productId]) acc[item.productId] = [];
        acc[item.productId].push(item);
        return acc;
      }, {});
      // console.log(groupedByProductId);
      const tlLineItems = map(groupedByProductId, (products) => {
        return {
          ...products[0],
          listPrice: products.reduce((sum: number, item: ILineItem) => sum + (item.listPrice || 0), 0)
        };
      });
      setBagData({
        ...bagDataQuery.data,
        totals: {
          ...bagDataQuery.data.totals,
          netAmount: lineItems.reduce((acc, item) => {
            const addedPrice = item.parentProductId === null && item.netPrice ? item.netPrice : 0;
            return acc + addedPrice;
          }, 0)
        },
        summary: bagDataQuery.data?.summary,
        bagItems: [...uniqBy(lineItems, 'id'), ...tlLineItems],
        isMultiDimension: !isEmpty(tlLineItems)
      });
    }
  }, [bagDataQuery, productConfigurationId]);

  const refetchBagData = () => {
    bagDataQuery.refetch();
  };

  const resetCatalogState = () => {
    setQuoteId(undefined);
    setBagData(undefined);
    setContract(undefined);
    setProductConfigurationId(undefined);
  };

  const setQuote = (quote: IQuote) => {
    setCurrentQuote(quote);
    if (quote.productConfigurationId && !quote.clonedFrom) {
      setProductConfigurationId(quote.productConfigurationId);
    } else {
      setQuoteId(quote.id);
    }
  };

  const getQuoteId = () => quoteId;

  const getQuote = () => currentQuote;
  const getTotalNetPrice = () => bagNetAmount;

  const setContractId = (id: string) => {
    setContract(id);
  };

  const setRevenueEntitlementPlan = (revenue: {
    revenueEntitlement: IRevenueEntitlement;
    plan?: IRevenueEntitlementPlan;
  }) => {
    setIsUpsellBag(true);
    setRevenueEntitlePlan(revenue);
  };

  const addProdsToBag: AddToBagFunc = async (prods) => {
    if (bagData?.configuration) {
      // console.log('bagData: ', bagData);
      setFetching(true);
      setAddingToBag(true);

      const requestBody = getAddToBagPayload({
        bagConfig: bagData.configuration,
        products: prods
        // attributes
      });

      if (!requestBody) {
        dispatchResponseMessage({
          response: '',
          entity: 'Bag',
          messageType: 'error',
          name: '',
          errorMessage: <>Product Config Error: No Associated PLI Found!</>
        });
        setFetching(false);
        setAddingToBag(false);
        return;
      }

      if (requestBody?.isPliMisMatch) {
        dispatchResponseMessage({
          response: '',
          entity: 'Bag',
          messageType: 'error',
          name: '',
          errorMessage: <>Product Config Error: Associated PLIs not found for one or more options!</>
        });
        setFetching(false);
        setAddingToBag(false);
        return;
      }

      const { data: resData, error: addLinesError }: any = await addLineItems({
        requestBody
      });

      setFetching(false);
      setAddingToBag(false);
      const resLineItems = [...(resData?.data || [])];
      const addedProductIds = prods.map((p) => p.product.id);
      const resLineItemsProductIds = resLineItems.map((item) => item.productId);
      if (!addedProductIds.every((element) => resLineItemsProductIds.includes(element))) {
        dispatchResponseMessage({
          response: '',
          entity: 'Bag',
          messageType: 'warning',
          name: '',
          warningMessage: <>There is some issue when add products to bag. Please try again</>
        });
      }

      if (!isEmpty(addLinesError)) {
        dispatchResponseMessage({
          response: '',
          entity: 'Bag',
          messageType: 'error',
          name: '',
          errorMessage: <>{addLinesError}</>
        });
        return;
      } else {
        dispatchResponseMessage({
          response: '',
          entity: 'Bag',
          messageType: 'info',
          name: '',
          infoMessage: <>Products has been added successfully</>
        });
        refetchBagData();
        return resLineItems;
      }
    } else {
      dispatchResponseMessage({
        response: '',
        entity: 'Bag',
        messageType: 'warning',
        name: '',
        warningMessage: <>There is no Bag Configuration</>
      });
      return;
    }
  };

  const getRepriceLine = ({
    item,
    _quantity,
    _startDate
  }: {
    item?: ILineItem;
    _quantity: number;
    _startDate: any;
  }) => {
    return {
      quantity: _quantity,
      id: item?.id,
      startDate: _startDate,
      endDate: item?.endDate,
      model: item?.model,
      priceUOMId: item?.priceUOMId,
      priceUOMName: item?.priceUOMName,
      sellingTerm: item?.sellingTerm,
      attributeGroupMaps: item?.attributeGroupMaps
    };
  };

  const repriceLineItems: RepriceLineItemsFunc = async ({ lineItems, currencyIsoCode, includeNonPriced }) => {
    setFetching(true);

    let trimmedLineItems: any[] = [];

    if (includeNonPriced) {
      each(lineItems, (item) => {
        let _quantity: number = item.quantity;
        let _startDate: any = item.startDate;

        // Lines with hasPricing: false are not displayed in Bag
        // we need to find those lines and send it reprice
        // applies for both FeatuerX/AgentX flows
        if (
          item.productType?.toLowerCase() === ProductType.FeatureOffering.toLowerCase() ||
          item.productType?.toLowerCase() === ProductType.AgentOffering.toLowerCase()
        ) {
          const foundParentX = find(bagData?.bagItems, (e) => e?.productId === item.parentProductId && !e.hasPricing);
          // console.log({item});
          // console.log({_startDate});

          trimmedLineItems.push(getRepriceLine({ item: foundParentX, _quantity, _startDate }));

          const childType =
            item.productType?.toLowerCase() === ProductType.FeatureOffering.toLowerCase()
              ? ProductType.Feature
              : ProductType.AgentAction;
          const foundChildLines = filter(
            bagData?.lineItems,
            (e) =>
              childType?.toLowerCase() === e.productType?.toLowerCase() &&
              e?.parentProductId === item.productId &&
              !e.hasPricing
          );
          // console.log(foundChildLines);
          each(foundChildLines, (childLine) => {
            trimmedLineItems.push(
              getRepriceLine({ item: childLine, _quantity: childLine.quantity, _startDate: childLine.startDate })
            );
          });
        }
        trimmedLineItems.push(getRepriceLine({ item, _quantity, _startDate }));
      });
    } else {
      trimmedLineItems = lineItems.map((item) =>
        getRepriceLine({ item, _quantity: item.quantity, _startDate: item.startDate })
      );
    }

    const repriceQueryRes: any = await repriceBag({
      lineItems: uniqBy(trimmedLineItems, 'id'),
      currencyIsoCode,
      parentConfigurationId: bagData?.configuration.id,
      upSell: isUpsellBag
    });

    // console.log({ repriceQueryRes });
    refetchBagData();
    setFetching(false);
    if (repriceQueryRes?.error)
      dispatchResponseMessage({
        response: '',
        entity: 'Bag',
        messageType: 'error',
        name: '',
        errorMessage: <>{repriceQueryRes.error}</>
      });
    else
      dispatchResponseMessage({
        response: '',
        entity: 'Bag',
        messageType: 'info',
        name: '',
        infoMessage: <>Products has been repriced successfully</>
      });
  };

  const deleteBagItems = async (items: ILineItem[], locationDimensionName?: string) => {
    setDeleting(true);

    const deletedItems: ILineItem[] = [...items];
    const flattedTlItems = flatMapDeep(bagData?.tlLineItems, (locations, timePeriodName) => {
      return map(locations, (tlItems, locationName) =>
        map(tlItems, (item) => ({ ...item, timePeriodName, locationName }))
      );
    });

    // delete child line Item for product type bundle/customerBundle/featureX
    each(items, (item) => {
      if (
        [
          ProductType.Bundle.toLowerCase(),
          ProductType.CustomerBundle.toLowerCase(),
          ProductType.FeatureX.toLowerCase()
        ].includes(item?.productType?.toLowerCase())
      ) {
        const childItems = filter(
          [...(bagData?.lineItems || []), ...flattedTlItems],
          (_item) => _item.parentProductId == item.productId || _item.productId === item.productId
        );
        if (locationDimensionName) {
          const filtered = filter(childItems, (e) => e?.locationDimensionName === locationDimensionName);
          console.log({ filtered });
          deletedItems.push(...filtered);
        } else {
          deletedItems.push(...childItems);
        }
      }
    });

    // console.log('items', items);
    // console.log('deletedItems', deletedItems);
    // console.log('flattedTlItems', flattedTlItems);
    // console.log('diff', differenceBy(flattedTlItems, deletedItems, 'id'));

    const lineItemIds = deletedItems.map((item) => item.id);
    await deleteLineItems({ lineItemIds });
    // reprice payload
    const repriceLIs: any[] = filter(bagData?.lineItems, (item) => !includes(lineItemIds, item.id));
    // console.log('repriceLIs', repriceLIs);

    repriceLineItems({
      lineItems: repriceLIs,
      currencyIsoCode: bagData?.lineItems?.[0]?.currencyIsoCode,
      includeNonPriced: false
    });
    // refetchBagData();
    setDeleting(false);
  };

  return (
    <CatalogContext.Provider
      value={{
        bagData,
        setBagData,
        fetching,
        deleting,
        isUpsellBag,
        addingToBag,
        configedFeatureX,
        configedLineItem,
        isFetchingBagData: bagDataQuery?.isFetching,
        revenueEntitlePlan,
        addProdsToBag,
        refetchBagData,
        deleteBagItems,
        repriceLineItems,
        setConfigedFeatureX,
        setConfigedLineItem,
        setQuote,
        getQuoteId,
        getQuote,
        setRevenueEntitlementPlan,
        getTotalNetPrice,
        setContractId,
        catalogProducts,
        setCatalogProducts,
        configedProduct,
        setConfigedProduct,
        refetchInitialBag,
        resetCatalogState
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export { CatalogContext, CatalogProvider };
