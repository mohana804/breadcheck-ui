import { each, filter, find, flatMap, map, uniqBy } from 'lodash';

import { ProductType } from '@/types/setup';
import { filterProductByType } from '@/utils/bagUtils';

export const processCatalogProducts = (catalogView: any, categoryId: string, allPLIs: any[]) => {
  const allCatalogProducts: any[] = [];
  let categoryName = '';
  each(catalogView, (mappedValue) => {
    if (mappedValue?.categoryTree) {
      allCatalogProducts.push(
        ...map(
          filter(
            mappedValue.allProducts,
            (iFilter) =>
              iFilter?.data?.type?.toLowerCase() !== ProductType.Option.toLowerCase() &&
              (mappedValue.categoryTree?.[0]?.id == categoryId || categoryId == 'org')
          ),
          (iMap) => {
            const pli = filter(allPLIs, (pli) => pli.productId == iMap.data.id).sort(
              (a, b) => b.lastModifiedDate - a.lastModifiedDate
            )[0];
            // console.log(pli);
            categoryName = iMap.parent?.data.name;
            return {
              ...iMap,
              data: { ...iMap.data, category: iMap.parent?.data.name, categoryId: iMap.parent?.data.id },
              category: iMap.parent?.data.name,
              categoryId: iMap.parent?.data.id,
              accountId: pli?.accountId,
              accountName: pli?.accountName,
              name: iMap?.data?.name,
              type: iMap?.data?.type,
              listPrice: pli?.listPrice,
              model: iMap?.data?.model,
              quantity: pli?.defaultQuantity,
              pli
            };
          }
        )
      );
    }
  });
  // const uniqProducts = uniqBy(
  //   allCatalogProducts.filter((p) => p.accountId === accountId),
  //   'id'
  // );
  const uniqProducts = uniqBy(allCatalogProducts, 'id');
  const productsByType = {
    [ProductType.Feature]: filterProductByType(uniqProducts, ProductType.Feature),
    [ProductType.FeatureX]: filterProductByType(uniqProducts, ProductType.FeatureX),
    [ProductType.Standalone]: filterProductByType(uniqProducts, ProductType.Standalone),
    [ProductType.Bundle]: filterProductByType(uniqProducts, ProductType.Bundle),
    [ProductType.CustomerBundle]: filterProductByType(uniqProducts, ProductType.CustomerBundle)
  };
  return { categoryName, uniqProducts, productsByType };
};

export const processBundleData = (
  allBundleProductLines: any[], // productLine data -- productLine id is priceListItemId
  allProducts: any[],
  allProductBundles: any[],
  allPLIs: any[],
  pAGAndValues: any[]
) => {
  const allBundleData = map(allBundleProductLines, (productLine) => {
    const found = find(allProductBundles, (prod) => prod.id === productLine.productId);
    const bundleData = find(allProducts, (prod) => prod.id === found?.id);
    const bundlePli = find(allPLIs, (pli) => pli.id == productLine?.id);
    return {
      ...productLine,
      ...bundleData,
      allNestedOptions: flatMap(found?.optionGroups, (og) =>
        map(og.options, (option) => {
          const priceListItem = filter(
            allPLIs,
            (pli) =>
              pli.productId == option.id &&
              pli.productType === ProductType.CustomerBundleOption &&
              pli.parentProductId === bundleData?.id
          )?.[0];
          return {
            ...option,
            priceListItem
          };
        })
      ),
      attributeGroups: pAGAndValues,
      bundleProductData: {
        ...productLine,
        ...bundleData,
        priceListItem: bundlePli
      }
    };
  });
  // console.log({ allBundleData });

  return allBundleData;
};
