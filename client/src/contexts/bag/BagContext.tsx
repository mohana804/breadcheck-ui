/* eslint-disable no-unused-vars */
import React from 'react';

import { filter, flatMapDeep, isEmpty, map, pick } from 'lodash';

import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useAddToBagMutation,
  useDeleteBagItemsMutation,
  useGetBagByConfigIdQuery,
  useInitializeBagQuery,
  useRepriceBagMutation
} from '@/redux/actions';
import { ProductType } from '@/types/setup';

import { getAddToBagPayload, mapRelationLineItems } from './helper';
import {
  BagContextType,
  BagData,
  InitialBagPayload,
  LineItem,
  ProductAddToBag,
  ProductConfiguration,
  RepriceLineItemsParams
} from './type';

export const BagContext = React.createContext<BagContextType>({
  bagData: null,
  configuredItem: null,
  productConfiguration: null,
  resetBag: () => {},
  initialBag: () => {},
  fetchBagData: () => {},
  refetchBagData: () => {},
  deleteLineItems: async () => {},
  repriceLineItems: async () => [],
  addProductsToBag: async () => [],
  configureLineItem: () => {},
  refetchInitialBag: () => {}
});

export const BagProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // STATES
  const [bagData, setBagData] = React.useState<BagData | null>(null);
  const [configuredItem, configureLineItem] = React.useState<LineItem | null>(null);
  const [initialBagPayload, initialBag] = React.useState<InitialBagPayload>();
  const [productConfiguration, setProductConfiguration] = React.useState<ProductConfiguration | null>(null);
  const [productConfigurationId, fetchBagData] = React.useState<string>();

  // QUERIES
  const initialBagQuery = useInitializeBagQuery(initialBagPayload, {
    refetchOnMountOrArgChange: true,
    skip: !initialBagPayload
  });
  const bagDataQuery = useGetBagByConfigIdQuery(productConfigurationId, {
    skip: !productConfigurationId,
    refetchOnMountOrArgChange: true
  });

  const [_repriceBag] = useRepriceBagMutation();
  const [_addLineItems] = useAddToBagMutation();
  const [_deleteLineItems] = useDeleteBagItemsMutation();

  // EFFECTS
  React.useEffect(() => {
    if (!initialBagQuery.data) {
      setBagData(null);
      return;
    }
    fetchBagData(initialBagQuery.data.data.id);
  }, [initialBagQuery]);

  React.useEffect(() => {
    if (
      !bagDataQuery.data ||
      !productConfigurationId ||
      bagDataQuery.data.configuration.id !== productConfigurationId // prevent show bagData of other entity
    ) {
      resetBag();
      return;
    }

    const { lineItems, tlLineItems, configuration } = bagDataQuery.data;

    const isMultiDimensionBag = !isEmpty(tlLineItems);

    const flattedTlItems = flatMapDeep(tlLineItems, (locations, timePeriodName) => {
      return map(locations, (tlItems, locationName) =>
        map(tlItems, (item) => ({ ...item, timePeriodName, locationName }))
      );
    });

    const flattedLineItems: LineItem[] = isMultiDimensionBag ? flattedTlItems : lineItems;
    const totalNetPrice = flattedLineItems.reduce((acc, item) => {
      const addedPrice = item.parentProductId === null && item.netPrice ? item.netPrice : 0;
      return acc + addedPrice;
    }, 0);
    const _bagData: BagData = {
      lineItems,
      tlLineItems,
      totalNetPrice,
      totalNetAmount: flattedLineItems.reduce((acc, item) => {
        const addedPrice = item.parentProductId === null && item.netPrice ? item.netPrice : 0;
        return acc + addedPrice;
      }, 0),
      flattedLineItems,
      isMultiDimensionBag,
      relationPricedLineItems: mapRelationLineItems(flattedLineItems)
    };
    console.log({ _bagData });
    setBagData(_bagData);
    setProductConfiguration(configuration);

    // productConfiguration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bagDataQuery]);

  // METHODS
  const addProductsToBag = async (products: ProductAddToBag[], config?: boolean) => {
    if (!productConfiguration || isEmpty(products)) return [];
    const requestBody = getAddToBagPayload({ products, productConfiguration });
    const response: any = await _addLineItems({
      requestBody
    });
    const isSuccess = dispatchResponseMessage({
      response,
      errorMessage: 'There is some issue when add products to bag. Please try again',
      successMessage: 'Products has been added successfully'
    });

    if (!isSuccess) return [];
    const addedLineItems: LineItem[] = response.data.data || [];
    const addedProductIds = products.map((p) => p.product.id);
    const resLineItemsProductIds = addedLineItems.map((item) => item.productId);
    if (!addedProductIds.every((element) => resLineItemsProductIds.includes(element))) {
      throw new Error('Add to bag response is wrong');
    }
    bagDataQuery.refetch();

    // find parent item and config
    if (config) {
      const parentItems = addedLineItems.filter((item) => !item.parentProductId);
      configureLineItem(parentItems[0] ?? null);
    }

    return addedLineItems;
  };

  const repriceLineItems = async ({ lineItems, currencyIsoCode, includeNonPriced }: RepriceLineItemsParams) => {
    const fieldsInPayload = [
      'id',
      'model',
      'endDate',
      'quantity',
      'startDate',
      'priceUOMId',
      'sellingTerm',
      'priceUOMName',
      'attributeGroupMaps'
    ];

    const repricedLineItems = lineItems;
    const nonPricedLineItems = bagData!.flattedLineItems.filter((item) => !item.hasPricing);
    if (includeNonPriced) {
      lineItems.forEach(({ productType, parentProductId, productId }) => {
        // Lines with hasPricing: false are not displayed in Bag
        // we need to find those lines and send it reprice
        // applies for both FeatuerX/AgentX flows
        if (
          [ProductType.FeatureOffering.toLowerCase(), ProductType.AgentOffering.toLowerCase()].includes(
            productType.toLowerCase()
          )
        ) {
          const foundParentX = nonPricedLineItems.find((item) => item.productId === parentProductId);
          if (foundParentX) repricedLineItems.push(foundParentX);

          const childType = (
            productType.toLowerCase() === ProductType.FeatureOffering.toLowerCase()
              ? ProductType.Feature
              : ProductType.AgentAction
          ).toLowerCase();

          const childLines = nonPricedLineItems.filter(
            (item) => item.productType === childType && item.parentProductId === productId
          );
          if (!isEmpty(childLines)) repricedLineItems.push(...childLines);
        }
      });
    }
    const trimmedLineItems = repricedLineItems.map((item) => pick(item, fieldsInPayload));
    const response: any = await _repriceBag({
      lineItems: trimmedLineItems,
      currencyIsoCode: currencyIsoCode ?? repricedLineItems[0].currencyIsoCode,
      parentConfigurationId: productConfigurationId
      // upSell: isUpsellBag
    });

    const isSuccess = dispatchResponseMessage({
      response,
      errorMessage: 'Reprice Products failed!',
      successMessage: 'Products has been repriced successfully'
    });
    if (isSuccess) {
      refetchBagData();
      return response.data;
    }
    return [];
  };

  const deleteLineItems = async (lineItems?: LineItem[]) => {
    if (!bagData) return;
    let lineItemIds: string[] = map(bagData.flattedLineItems, 'id');

    if (lineItems) {
      // delete child line Item for product type bundle/customerBundle/featureX
      const childLineItems: LineItem[] = [];
      lineItems.forEach(({ productType, productId }) => {
        if (
          [
            ProductType.Bundle.toLowerCase(),
            ProductType.CustomerBundle.toLowerCase(),
            ProductType.FeatureX.toLowerCase()
          ].includes(productType?.toLowerCase())
        ) {
          const childItems = bagData.flattedLineItems.filter(({ parentProductId }) => parentProductId === productId);
          childLineItems.push(...childItems);
        }
      });

      lineItemIds = lineItems.concat(childLineItems).map((item) => item.id);
    }
    await _deleteLineItems({ lineItemIds });
    refetchBagData();
  };

  const refetchBagData = bagDataQuery.refetch;
  const refetchInitialBag = initialBagQuery.refetch;
  const resetBag = () => {
    initialBag(undefined);
    setBagData(null);
  };

  return (
    <BagContext.Provider
      value={{
        bagData,
        configuredItem,
        productConfiguration,
        resetBag,
        initialBag,
        fetchBagData,
        refetchBagData,
        deleteLineItems,
        repriceLineItems,
        addProductsToBag,
        configureLineItem,
        refetchInitialBag
      }}
    >
      {children}
    </BagContext.Provider>
  );
};

const useBag = () => React.useContext(BagContext);
export default useBag;
