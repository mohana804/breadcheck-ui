import { each, find } from 'lodash';

import { ILineItem } from '@/types/catalog';
import {
  isAgentAction,
  isAgentOffering,
  isAgentX,
  isBundle,
  isFeature,
  isFeatureOffering,
  isFeatureX
} from '@/utils/bagUtils';

export const mapBagItems = (lineItems: ILineItem[]) => {
  const featureXItems: ILineItem[] = [];
  const featureOfferingItems: ILineItem[] = [];
  const featureItems: ILineItem[] = [];

  const agentXItems: ILineItem[] = [];
  const agentOfferingItems: ILineItem[] = [];
  const agentActionItems: ILineItem[] = [];

  const bundleItems: ILineItem[] = [];
  const otherItems: ILineItem[] = [];

  lineItems.forEach((item) => {
    const isFeatureXItem = isFeatureX(item);
    const isFeatureOfferingItem = isFeatureOffering(item);
    const isFeatureItem = isFeature(item);
    const isBundleItem = isBundle(item);
    const isAgentXItem = isAgentX(item);
    const isAgentOfferingItem = isAgentOffering(item);
    const isAgentActionItem = isAgentAction(item);

    const isKnownItem =
      isFeatureXItem ||
      isFeatureOfferingItem ||
      isFeatureItem ||
      isBundleItem ||
      isAgentXItem ||
      isAgentOfferingItem ||
      isAgentActionItem;

    if (isFeatureXItem && item.hasPricing) {
      featureXItems.push({ ...item });
    } else if (isFeatureOfferingItem && item.hasPricing) {
      featureOfferingItems.push({ ...item });
    } else if (isFeatureItem && item.hasPricing) {
      featureItems.push({ ...item });
    } else if (isBundleItem) {
      bundleItems.push({ ...item });
    } else if (isAgentXItem && item.hasPricing) {
      agentXItems.push({ ...item });
    } else if (isAgentOfferingItem && item.hasPricing) {
      agentOfferingItems.push({ ...item });
    } else if (isAgentActionItem && item.hasPricing) {
      agentActionItems.push({ ...item });
    } else if (!isKnownItem) {
      otherItems.push({ ...item });
    }
  });

  const result: { lineItem: ILineItem; children: { lineItem: ILineItem; children: ILineItem[] }[] }[] = bundleItems.map(
    (item) => ({ lineItem: item, children: [] })
  );

  let count = result.length;

  featureXItems.forEach((item) => {
    const children = featureItems.filter((f) => f.parentProductId === item.productId);
    result.push({
      lineItem: item,
      children: children.map((f) => ({ lineItem: f, children: [] }))
    });
  });

  agentXItems.forEach((item) => {
    const children = agentActionItems.filter((f) => f.parentProductId === item.productId);
    result.push({
      lineItem: item,
      children: children.map((f) => ({ lineItem: f, children: [] }))
    });
  });

  each(featureOfferingItems, (item) => {
    // find featureX - parent of feature offering
    const parent = find(result, (r) => r.lineItem.productId === item.parentProductId);
    const children = featureItems.filter((f) => f.parentProductId === item.productId);
    count += children.length + 1;
    if (parent) {
      parent.children.push({ lineItem: item, children });
    } else {
      result.push({
        lineItem: item,
        children: children.map((f) => ({ lineItem: f, children: [] }))
      });
    }
  });

  each(agentOfferingItems, (item) => {
    // find agentX - parent of agent offering
    const parent = find(result, (r) => r.lineItem.productId === item.parentProductId);
    const children = agentActionItems.filter((f) => f.parentProductId === item.productId);
    count += children.length + 1;
    if (parent) {
      parent.children.push({ lineItem: item, children });
    } else {
      result.push({ lineItem: item, children: children.map((f) => ({ lineItem: f, children: [] })) });
    }
  });

  each(otherItems, (item) => {
    const parent = find(result, (r) => r.lineItem.productId === item.parentProductId);
    count += 1;
    if (parent) {
      parent.children.push({ lineItem: item, children: [] });
    } else {
      result.push({ lineItem: item, children: [] });
    }
  });

  return { bagItems: result, count };
};
