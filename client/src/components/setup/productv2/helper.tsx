import { IProduct, ProductType } from '@/types/setup';

import { ATTRIBUTES, FEATURES, INFORMATION, PRICING } from './constants';

export const isProductType = (productType: string | undefined, type: ProductType) => {
  return productType?.toLowerCase() === type.toLowerCase();
};

export const getProductSections = (product: IProduct, productType: string, nonFeatureOfferings: boolean) => {
  const sections: string[] = [INFORMATION, PRICING];

  // Defines
  const hasAttributes = product.hasattributes;
  const isFeatureXType = isProductType(productType, ProductType.FeatureX);
  const isFeatureOfferingType = isProductType(productType, ProductType.FeatureOffering);

  if (hasAttributes) {
    sections.push(ATTRIBUTES);
  }
  if (isFeatureOfferingType || (isFeatureXType && nonFeatureOfferings)) {
    sections.push(FEATURES);
  }

  return sections;
};
