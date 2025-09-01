import { isEmpty } from 'lodash';

import { ProductType } from '@/types/setup';

import { BagData, LineItem, ProductAddToBag, ProductConfiguration } from './type';
import { isProductType } from './util';

type getAddToBagPayloadParams = {
  products: ProductAddToBag[];
  productConfiguration: ProductConfiguration;
};
export const getAddToBagPayload = ({ products, productConfiguration }: getAddToBagPayloadParams) => {
  const priceListItemDTOs: any[] = [];

  products.forEach(({ product, priceListItem, itemData, attributeGroupMaps }) => {
    const _itemData = itemData ?? { quantity: 1, addOn: false };
    priceListItemDTOs.push({
      // Currently we have one PLI for Product
      priceListItemData: {
        ..._itemData,
        ...priceListItem,
        priceListItemId: priceListItem.id,
        attributeGroupMaps,
        productRequestDTO: {
          hasattributes: product?.hasattributes,
          id: product.id,
          mainParentId: priceListItem.parentProductId ?? product.id,
          parentProductId: priceListItem.parentProductId,
          productCode: product.productCode,
          productFamily: product.productFamilyName,
          productName: product.name,
          priceGroup: product.priceGroup || [],
          type: priceListItem.productType
        }
      }
    });
  });

  if (isEmpty(priceListItemDTOs)) return;
  return {
    parentConfigurationId: productConfiguration.id,
    priceListItemDTOs
  };
};

export const mapRelationLineItems = (lineItems: LineItem[], includeNonPriced?: boolean) => {
  let result: BagData['relationPricedLineItems'] = [];

  const featureXItems: LineItem[] = [];
  const featureOfferingItems: LineItem[] = [];
  const featureItems: LineItem[] = [];

  const agentXItems: LineItem[] = [];
  const agentOfferingItems: LineItem[] = [];
  const agentActionItems: LineItem[] = [];

  const bundleItems: LineItem[] = [];
  const otherItems: LineItem[] = [];

  lineItems.forEach((item) => {
    const isFeatureXItem = isProductType(item, ProductType.FeatureX);
    const isFeatureOfferingItem = isProductType(item, ProductType.FeatureOffering);
    const isFeatureItem = isProductType(item, ProductType.Feature);
    const isBundleItem = isProductType(item, ProductType.Bundle);
    const isAgentXItem = isProductType(item, ProductType.AgentX);
    const isAgentOfferingItem = isProductType(item, ProductType.AgentOffering);
    const isAgentActionItem = isProductType(item, ProductType.AgentAction);

    const isKnownItem =
      isFeatureXItem ||
      isFeatureOfferingItem ||
      isFeatureItem ||
      isBundleItem ||
      isAgentXItem ||
      isAgentOfferingItem ||
      isAgentActionItem;

    const validItem = includeNonPriced || item.hasPricing;
    if (validItem) {
      if (isFeatureXItem) {
        featureXItems.push({ ...item });
      } else if (isFeatureOfferingItem) {
        featureOfferingItems.push({ ...item });
      } else if (isFeatureItem) {
        featureItems.push({ ...item });
      } else if (isBundleItem) {
        bundleItems.push({ ...item });
      } else if (isAgentXItem) {
        agentXItems.push({ ...item });
      } else if (isAgentOfferingItem) {
        agentOfferingItems.push({ ...item });
      } else if (isAgentActionItem) {
        agentActionItems.push({ ...item });
      } else if (!isKnownItem) {
        otherItems.push({ ...item });
      }
    }
  });

  featureXItems.forEach((lineItem) => {
    const children = featureItems
      .filter((f) => f.parentProductId === lineItem.productId)
      .map((lineItem) => ({ lineItem, children: [] }));
    result.push({ lineItem, children });
  });

  featureOfferingItems.forEach((lineItem) => {
    const children = featureItems
      .filter((f) => f.parentProductId === lineItem.productId)
      .map((lineItem) => ({ lineItem }));

    const FOItem = { lineItem, children };

    console.log({ FOItem, featureItems });

    const parentItem = result.find((item) => item.lineItem.productId === lineItem.parentProductId);
    if (parentItem) {
      result = result.map((item) =>
        item.lineItem.id === parentItem.lineItem.id
          ? {
              ...parentItem,
              children: [...(parentItem.children ?? []), FOItem]
            }
          : item
      );
    } else {
      result.push(FOItem);
    }
  });

  agentXItems.forEach((lineItem) => {
    const children = agentActionItems
      .filter((f) => f.parentProductId === lineItem.productId)
      .map((lineItem) => ({ lineItem, children: [] }));
    result.push({ lineItem, children });
  });

  agentOfferingItems.forEach((lineItem) => {
    const children = agentActionItems
      .filter((f) => f.parentProductId === lineItem.productId)
      .map((lineItem) => ({ lineItem }));

    const AOItem = { lineItem, children };

    const parentItem = result.find((item) => item.lineItem.productId === lineItem.parentProductId);
    if (parentItem) {
      result = result.map((item) =>
        item.lineItem.id === parentItem.lineItem.id
          ? {
              ...parentItem,
              children: [...(parentItem.children ?? []), AOItem]
            }
          : item
      );
    } else {
      result.push(AOItem);
    }
  });

  otherItems.forEach((lineItem) => {
    const parentItem = result.find((item) => item.lineItem.productId === lineItem.parentProductId);
    if (parentItem) {
      result = result.map((item) =>
        item.lineItem.id === parentItem.lineItem.id
          ? {
              ...parentItem,
              children: [...(parentItem.children || []), { lineItem, children: [] }]
            }
          : item
      );
    } else {
      result.push({ lineItem, children: [] });
    }
  });

  return result;
};
