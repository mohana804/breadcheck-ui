import { each, filter, find, flatMap, isEmpty, map, some } from 'lodash';

import { ILineItem } from '@/types/catalog';
import { GraphNodeData } from '@/types/graph';
import { ICategory, IProduct, ProductType } from '@/types/setup';

import { mapCatalogBundleOptionsTable } from '../../helper';

export const extractProductsFromCategoryTree = (tree: GraphNodeData, productTypes?: ProductType[]) => {
  let result: { category: ICategory; products: IProduct[] }[] = [];

  const categoryAssociatedProducts: { category: ICategory; products: IProduct[] } = {
    category: tree.data?.data,
    products: []
  };
  each(tree.children, (child) => {
    if (child.data.type == 'Product') {
      categoryAssociatedProducts.products.push(child.data);
    } else {
      result.push(...extractProductsFromCategoryTree(child));
    }
  });

  if (!isEmpty(categoryAssociatedProducts.products)) {
    let products = categoryAssociatedProducts.products;
    if (productTypes)
      products = filter(categoryAssociatedProducts.products, (prod) =>
        some(productTypes, (type) => type.toLowerCase() === prod.data?.type.toLowerCase())
      );
    result.push({ ...categoryAssociatedProducts, products });
  }
  return result;
};

export const mapRowDataFromCategoryTree = (
  trees: GraphNodeData[],
  allPLIs: any[],
  bundleDatas: any[],
  allProducts: IProduct[],
  bagItems: ILineItem[] | undefined
) => {
  let rowData: any[] = [];
  each(trees, (tree) => {
    // const category = tree.data?.data;
    // rowData.push({ ...category, tree: [category.id] });
    const allBundles = flatMap(
      extractProductsFromCategoryTree(tree, [ProductType.Bundle, ProductType.CustomerBundle]),
      (item) => item.products
    );

    const allBundleData = map(allBundles, (bundle) => {
      const found = find(bundleDatas, (prod) => prod.id === bundle.id);
      const bundleData = find(allProducts, (prod) => prod.id === found?.id);
      return {
        ...bundleData,
        allNestedOptions: flatMap(found?.optionGroups, (og) =>
          map(og.options, (option) => ({
            ...option,
            priceListItems: filter(allPLIs, (pli) => pli.productId == option.id).sort(
              (a, b) => b.lastModifiedDate - a.lastModifiedDate
            )
          }))
        ),
        bundleProductData: {
          ...bundleData,
          priceListItems: filter(allPLIs, (pli) => pli.productId == bundleData?.id).sort(
            (a, b) => b.lastModifiedDate - a.lastModifiedDate
          )
        }
      };
    });

    const bundleOptionsRowData = mapCatalogBundleOptionsTable(allBundleData, bagItems);

    rowData.push(
      // ...map(
      //   bundleOptionsRowData,
      //   (product: any) => ({ ...product, tree: [category.id, ...product.tree] }) as IProduct
      // ).filter((row) => row.id)
      ...bundleOptionsRowData.filter((row) => row.id)
    );
  });

  // console.log({ rowData });
  return rowData;
};
