import { each, filter, find, flatMapDeep, groupBy, includes, isEmpty, keyBy, map, uniq, values } from 'lodash';

import { dispatchResponseMessage } from '@/helpers/common/api';
import { IBagConfig, ILineItem } from '@/types/catalog';
import { IPriceListItem } from '@/types/setup';
import { IProduct, ProductType } from '@/types/setup/product';

import { getLocalStorage } from './localStorage';
import LineItem from '../services/lineItemModelService';

export const preparePayload = (config: IBagConfig, lineItems: ILineItem[], status: string) => {
  const productConfiguration = {
    accountId,
    configStatus: status || '',
    contractId: config?.id,
    id: config?.id,
    productConfigurationId: config?.id,
    quoteId: config?.id,
    status: status || 'New/Draft',
    currencyIsoCode: config?.currencyIsoCode
  };
  return { lineItems, productConfiguration };
};

export const getInitBagPayload = (quoteId: string) => {
  return { quoteId, userId: getLocalStorage('email') };
};

export const getFlatLineItems = ({ bagData, isMDQ }: { bagData: any; isMDQ: boolean }) => {
  if (isMDQ) {
    return flatMapDeep(bagData?.tlLineItems, (locations, timePeriodName) => {
      return map(locations, (tlItems, locationName) =>
        map(tlItems, (item) => ({ ...item, timePeriodName, locationName }))
      );
    });
  }
  return bagData?.lineItems;
};

export const getAddToBagPayload = ({
  bagConfig,
  products,
  attributes
}: {
  bagConfig?: IBagConfig;
  products: { product: IProduct; priceListItem: IPriceListItem; attributeGroupMaps?: any[] }[];
  attributes?: any[];
}) => {
  const priceListItemDTOs: any[] = [];
  const foundCBParent = find(
    products,
    (p) => p.priceListItem?.productType === ProductType.CustomerBundle && !p.product.parentProductId
  );
  let isPliMisMatch = false;

  each(products, (item) => {
    const product = item.product;
    let productPLI = item.priceListItem;
    if (foundCBParent && isEmpty(productPLI)) {
      isPliMisMatch = true;
    }

    if (!isEmpty(productPLI)) {
      priceListItemDTOs.push({
        // Currently we have one PLI for Product
        priceListItemData: {
          ...productPLI,
          productName: product?.name,
          priceListItemId: productPLI?.id,
          parentProductId: product?.parentProductId,
          productRequestDTO: {
            hasattributes: product?.hasattributes,
            id: product.id,
            mainParentId: product?.mainParentId ?? product.id,
            parentFeatureGroupId: product?.parentFeatureGroupId,
            parentProductId: product?.parentProductId,
            productCode: product?.productCode,
            productFamily: product?.productFamily,
            productName: product?.name,
            priceGroup: product?.priceGroup || [],
            // type: product?.type,
            type: productPLI?.productType,
            ...(product?.productOptionGroupId && { productOptionGroupId: product?.productOptionGroupId })
          },
          isAddOn: product?.addOn,
          addOn: product?.addOn,
          quantity: product?.quantity || getProductQuantity(product) || 1
        },
        ...(attributes && { attributeGroupMap: JSON.stringify(attributes) }),
        attributeGroupMaps: item.attributeGroupMaps
      });
    } else {
      dispatchResponseMessage({
        response: '',
        entity: 'Bag',
        messageType: 'info',
        name: '',
        infoMessage: `Pricing info not found for ${product?.data?.name}`
      });
    }
  });
  if (isEmpty(priceListItemDTOs)) return;
  return {
    parentConfigurationId: bagConfig?.id,
    ...{ priceListItemDTOs },
    isPliMisMatch
  };
};

export const mapBagRowsResponseForStore = function (rows: any) {
  return keyBy(rows, 'id');
};

const getParentLineItemByProductId = (lineItems: IProduct[], productId: string) => {
  const parentItem = find(lineItems, (lineItem) => lineItem.id === productId);
  if (parentItem?.parentProductId) {
    if (parentItem.parentProductId === productId) {
      return [parentItem.id];
    } else {
      const grandParentItem = find(lineItems, (lineItem) => lineItem.productId === parentItem.parentProductId);
      return [grandParentItem?.id, parentItem.id];
    }
  }
};

const getMainParentLineItemByProductId = (lineItems: IProduct[], productId: string) => {
  return find(
    lineItems,
    (lineItem) =>
      !lineItem.parentProductId && lineItem.mainParentId === productId && lineItem.mainParentId === lineItem.productId
  );
};

export const mapBagRowsResponseForGrid = function (rowsObject: any, isIgnoreChild = false) {
  const rows = values(rowsObject);
  const mainParentIdGroup = groupBy(rows, 'mainParentId');
  //filtering featrue type
  const renderRows = map(
    filter(rows, (row) => {
      if (isIgnoreChild) {
        return row?.parentProductId === null;
      } else {
        return row?.productType?.toLowerCase() !== ProductType.Feature.toLowerCase();
      }
    }),
    (row) => {
      const childItems =
        row.parentProductId === null
          ? filter(rows, (childRow) => childRow.parentProductId && childRow.mainParentId === row.productId)
          : [];
      return new LineItem(
        {
          ...row,
          lineItemId: row.id,
          tree:
            row?.productType?.toLowerCase() === 'featurex' || row.parentProductId === '' || !row.parentProductId
              ? // In case of standalone/parent items
                [row.id]
              : // In case of second level
                row.parentProductId === row.mainParentId
                ? [
                    getMainParentLineItemByProductId(mainParentIdGroup[row.mainParentId], row.parentProductId)?.id,
                    row.id
                  ]
                : // In case of third level
                  uniq(
                    [
                      getMainParentLineItemByProductId(mainParentIdGroup[row.mainParentId], row.mainParentId)?.id,
                      getParentLineItemByProductId(mainParentIdGroup[row.mainParentId], row.parentProductId),
                      row.id
                    ]?.flat()
                  )
        },
        childItems
      );
    }
  );
  return renderRows;
};

export const getProductsByRuleInfo = (productWrappers: any) => {
  const inclusions: { productIds: string[]; productNames: string[] } = {
    productIds: [],
    productNames: []
  };
  const exclusions: { productIds: string[]; productNames: string[] } = {
    productIds: [],
    productNames: []
  };

  //Inclusuions
  if (!isEmpty(productWrappers?.inclusions?.productFamilies)) {
    inclusions.productIds.push(
      ...getFlattenProductsByEntity(productWrappers.inclusions.productFamilies).map((product) => product.id)
    );
    inclusions.productNames.push(
      ...getFlattenProductsByEntity(productWrappers.inclusions.productFamilies).map((product) => product.name)
    );
  }
  if (!isEmpty(productWrappers?.inclusions?.productGroups)) {
    inclusions.productIds.push(
      ...getFlattenProductsByEntity(productWrappers.inclusions.productGroups).map((product) => product.id)
    );
    inclusions.productNames.push(
      ...getFlattenProductsByEntity(productWrappers.inclusions.productGroups).map((product) => product.name)
    );
  }
  if (!isEmpty(productWrappers?.inclusions?.products)) {
    inclusions.productIds.push(...productWrappers.inclusions.products.map((product: IProduct) => product.id));
    inclusions.productNames.push(...productWrappers.inclusions.products.map((product: IProduct) => product.name));
  }

  //Exclusions
  if (!isEmpty(productWrappers?.exclusions?.productFamilies)) {
    exclusions.productIds.push(
      ...getFlattenProductsByEntity(productWrappers.exclusions.productFamilies).map((product) => product.id)
    );
    exclusions.productNames.push(
      ...getFlattenProductsByEntity(productWrappers.exclusions.productFamilies).map((product) => product.name)
    );
  }
  if (!isEmpty(productWrappers?.exclusions?.productGroups)) {
    exclusions.productIds.push(
      ...getFlattenProductsByEntity(productWrappers.exclusions.productGroups).map((product) => product.id)
    );
    exclusions.productNames.push(
      ...getFlattenProductsByEntity(productWrappers.exclusions.productGroups).map((product) => product.name)
    );
  }
  if (!isEmpty(productWrappers?.exclusions?.products)) {
    exclusions.productIds.push(...productWrappers.exclusions.products.map((product: IProduct) => product.id));
    exclusions.productNames.push(...productWrappers.exclusions.products.map((product: IProduct) => product.name));
  }

  return { exclusions, inclusions };
};

const getFlattenProductsByEntity = (entityProducts: any[]) => entityProducts.map((entity) => entity?.products)?.flat();
//?.map(product => product.id);

const getProductQuantity = (product: IProduct) => {
  let quantity = 1;
  if (!isEmpty(product?.child)) {
    quantity =
      product?.child?.[0]?.data?.quantity ??
      product?.child?.[0]?.data?.defaultQuantity ??
      product?.child?.[0]?.quantity ??
      product?.child?.[0]?.defaultQuantity;
  }
  if (!isEmpty(product?.priceListItems)) {
    quantity = product?.priceListItems?.[0]?.defaultQuantity;
  }
  if (!isEmpty(product?.priceListItem) && product?.priceListItem?.defaultQuantity) {
    quantity = product.priceListItem.defaultQuantity;
  }
  return quantity;
};

export const filterProductByType = (products: any[], type: ProductType) =>
  filter(
    products,
    (prod) => (prod.productType?.toLowerCase() ?? prod.priceListItem?.productType.toLowerCase()) === type.toLowerCase()
  );

export const getProductNamesByIds = (products: IProduct[], ids: string[]) => {
  return map(
    filter(products, (product) => includes(ids, product.id)),
    (product) => product?.data?.productName
  );
};

export const isStandalone = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.Standalone.toLowerCase();
};

export const isBundle = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.Bundle.toLowerCase();
};

export const isCustomerBundle = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.CustomerBundle.toLowerCase();
};

export const isCustomerBundleOption = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.CustomerBundleOption.toLowerCase();
};

export const isFeatureX = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.FeatureX.toLowerCase();
};

export const isFeatureOffering = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.FeatureOffering.toLowerCase();
};

export const isFeature = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.Feature.toLowerCase();
};

export const isDynamicBundle = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.CustomerBundle.toLowerCase();
};

export const isAgentX = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.AgentX.toLowerCase();
};

export const isAgentOffering = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.AgentOffering.toLowerCase();
};

export const isAgentAction = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.productType?.toLowerCase() === ProductType.AgentAction.toLowerCase();
};

export const hasChild = (lineItem?: ILineItem): boolean => {
  return !!lineItem && (isBundle(lineItem) || lineItem.productType?.toLowerCase() === ProductType.FeatureGroup);
};

export const hasAttrs = (lineItem?: ILineItem): boolean => {
  return !!lineItem && lineItem.hasattributes;
};

export const accountId = 'a530ecad-56e6-4c68-ac39-b13e6c180e9a';
