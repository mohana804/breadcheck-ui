import { Product } from '@/components/setup/productv2/type/product.type';

import { ICostComponent, IPriceListItem } from './priceListItem';

/* eslint-disable */
export enum SetupRenderType {
  Approval = 'Approval',
  Product = 'Product',
  Pricing = 'Pricing',
  Matrix = 'Matrix',
  Attribute = 'Attribute',
  AttributeGroup = 'AttributeGroup',
  FeatureGroup = 'FeatureGroup',
  FeatureOffering = 'FeatureOffering',
  OptionGroup = 'OptionGroup',
  Category = 'Category',
  PriceDimension = 'PriceDimension',
  PriceGroup = 'PriceGroup',
  ProductRule = 'ProductRule',
  PriceProfile = 'PriceProfile',
  PriceRecipe = 'PriceRecipe',
  RecordType = 'RecordType',
  UnitOfMeasure = 'UnitOfMeasure',
  UnitOfMeasureConversion = 'UnitOfMeasureConversion'
}

/* eslint-enable */

export type IPriceProduct = {
  product: Product;
  priceListItem: IPriceListItem;
};

export type ICostProduct = {
  product: Product;
  costComponent: ICostComponent;
};
