import { each, flatMap, uniqBy } from 'lodash';

import { IProduct, ProductType } from '@/types/setup';

const getProductsFromCategory: any = (data: any, parent?: any) => {
  const type = data.type as string;
  if (type == 'Product') {
    return { ...data, parent };
  } else {
    const children = [
      ...(data?.children || []),
      ...(data?.child?.filter((item: any) => !data?.children?.some((c: any) => c.id === item.id)) || [])
    ];

    return flatMap(children, (child) => getProductsFromCategory(child, data));
  }
};

export const getCustomerProductCategoriesFromCatalogView = (catalogView: any) => {
  const result: any = [];
  each(catalogView, (view) => {
    if (view.categoryTree[0]) {
      const products = getProductsFromCategory(view.categoryTree[0]);
      result.push(...products);
    }
  });

  return result;
};

const getCustomerBundleProductsFromCategory: any = (data: any, parent?: any) => {
  const type = data.type as string;
  if (type == 'Product' && data.data.type == ProductType.CustomerBundle) {
    return { ...data, parentCategory: parent };
  } else {
    const children = [
      ...(data?.children || []),
      ...(data?.child?.filter((item: any) => !data?.children?.some((c: any) => c.id === item.id)) || [])
    ];

    return flatMap(children, (child) => getCustomerBundleProductsFromCategory(child, data));
  }
};

export const getCustomerBundleProductsFromCatalogView = (catalogView: any) => {
  const result: any = [];
  each(catalogView, (view) => {
    if (view.categoryTree[0]) {
      const products = getCustomerBundleProductsFromCategory(view.categoryTree[0]);
      result.push(...products);
    }
  });

  return uniqBy(result, 'id') as any[];
};

export const mapOptionBundleTreeData = (allProducts: IProduct[], allBundleData: any[]) => {
  const result: any[] = [];

  allProducts.forEach((prod) => {
    result.push({ ...prod, tree: [prod.id], data: { ...prod } });
    // console.log(prod.type, { prod });
    if (
      [ProductType.Bundle.toLowerCase(), ProductType.CustomerBundle.toLowerCase()].includes(prod.type.toLowerCase())
    ) {
      const bundleData = allBundleData.find((data) => data.bundleProductData.id == prod.id);
      if (bundleData) {
        bundleData.allNestedOptions.forEach((option: any) => {
          result.push({
            ...option,
            data: { ...option },
            tree: [prod.id, `${prod.id}-${option.id}`],
            listPrice: option.priceListItem?.listPrice,
            defaultQuantity: option.priceListItem?.defaultQuantity || 1,
            minQuantity: option.priceListItem?.minQuantity || 1,
            maxQuantity: option.priceListItem?.maxQuantity,
            adjustmentType: option.priceListItem?.adjustmentType,
            adjustmentValue: option.priceListItem?.adjustmentValue,
            parentProductId: prod.id
          });
        });
      }
    }
  });

  return result;
};
