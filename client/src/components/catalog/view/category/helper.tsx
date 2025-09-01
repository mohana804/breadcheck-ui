/* eslint-disable no-unused-vars */
import { SettingOutlined, ShoppingOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';
import { filter, find, isEmpty, uniqBy } from 'lodash';

import Button from '@/components/custom/Button';
import { AddToBagFunc } from '@/contexts/CatalogContext';
import { ILineItem } from '@/types/catalog';
import { GraphNodeData } from '@/types/graph';
import { ICategory, ProductType } from '@/types/setup';

export const buildProductNode = (params: {
  productData: any;
  bagItems: ILineItem[];
  addProdsToBag: AddToBagFunc;
  setConfigedProduct: (p: any) => void;
  setConfigedLineItem: (item: ILineItem) => void;
}) => {
  const { bagItems, productData, addProdsToBag, setConfigedProduct, setConfigedLineItem } = params;
  const productType = productData.priceListItem.productType.toLowerCase();
  const isAddBagType =
    productType === ProductType.Feature.toLowerCase() ||
    (productType === ProductType.Standalone.toLowerCase() && !productData.product.hasattributes);

  const existingLineItem = find(bagItems, (item) => item.productId === productData.product.id);
  const handleClickAction = async () => {
    if (!existingLineItem) {
      if (isAddBagType) {
        const lineItems = await addProdsToBag([
          { product: productData.product, priceListItem: productData.priceListItem }
        ]);
        if (lineItems) {
          setConfigedLineItem(lineItems[0]);
        }
      } else {
        if (
          productType === ProductType.Bundle.toLowerCase() ||
          productType === ProductType.CustomerBundle.toLowerCase() ||
          productType === ProductType.Standalone.toLowerCase()
        ) {
          setConfigedProduct(productData);
        }
        if (productType === ProductType.CustomerBundle.toLowerCase()) setConfigedProduct(productData);
      }
    }
  };
  return {
    name: productData.product.name,
    data: productData,
    attributes: {
      level: 3,
      entity: 'product',
      id: productData.product.id
    },
    content: (
      <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2">
        {existingLineItem?.quantity ? (
          <Tooltip title={`Product already in bag`}>
            <Button type="text" className="size-[26px] rounded-full p-[2px] bg-orange-600 text-white">
              {existingLineItem?.quantity}
            </Button>
          </Tooltip>
        ) : (
          <Tooltip color="black" title={isAddBagType ? 'Add to bag' : 'Config'}>
            <Button
              type="primary"
              shape="circle"
              icon={
                isAddBagType ? (
                  <ShoppingOutlined style={{ fontSize: 16 }} />
                ) : (
                  <SettingOutlined style={{ fontSize: 16 }} />
                )
              }
              onClick={handleClickAction}
            />
          </Tooltip>
        )}
      </div>
    )
  };
};

export const buildCatalogCategoryTreeData = (params: {
  category: ICategory;
  allCategories: ICategory[];
  associatedProducts: any[];
  bagItems: ILineItem[];
  addProdsToBag: AddToBagFunc;
  setConfigedProduct: (p: any) => void;
  setConfigedLineItem: (item: ILineItem) => void;
}) => {
  const {
    category,
    allCategories,
    associatedProducts,
    bagItems,
    addProdsToBag,
    setConfigedProduct,
    setConfigedLineItem
  } = params;
  const _buildTree = (category: ICategory, level: number): GraphNodeData => {
    const children = filter(
      allCategories,
      (c) =>
        c.id !== category.id &&
        ((category.rootOffering && c.rootId == category.id && c.primordial) ||
          (category.primordial && category.id == c.primordialId && c.ancestor))
    );

    const productChildren: GraphNodeData[] = [];
    if (isEmpty(children)) {
      let allproducts = filter(associatedProducts, (pc) => pc.categoryId == category.id);
      allproducts = uniqBy(allproducts, 'productId');
      productChildren.push(
        ...allproducts.map((p) =>
          buildProductNode({
            productData: p,
            bagItems: bagItems,
            addProdsToBag,
            setConfigedProduct,
            setConfigedLineItem
          })
        )
      );
    }

    return {
      name: category.name,
      data: category,
      attributes: { level, entity: 'category', id: category.id },
      children: isEmpty(children) ? productChildren : children.map((child) => _buildTree(child, level + 1))
    };
  };

  return _buildTree(category, 1);
};
