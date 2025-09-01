import { ProductType } from '@/types/setup';

import { LineItem } from './type';

export const isProductType = (item: LineItem, type: ProductType) =>
  item.productType.toLowerCase() === type.toLowerCase();
