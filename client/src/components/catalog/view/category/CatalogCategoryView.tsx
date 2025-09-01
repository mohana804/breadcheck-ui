import React, { useEffect } from 'react';

import { Flex, theme } from 'antd';
import { each, find, flatMap, groupBy } from 'lodash';

import Graph from '@/components/common/graph/Graph';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import useCatalog from '@/hooks/useCatalog';
import { useGetSetupObjectQuery } from '@/redux/actions';
import { GraphNodeData } from '@/types/graph';
import { ICategory, IPriceListItem, IProduct } from '@/types/setup';

import { buildCatalogCategoryTreeData } from './helper';
import { CollapsibleSidebar, LeftSideItem } from '../CatalogProductsList';

type CategoryFormatData = {
  category: ICategory;
  associatedProducts: { product: IProduct; priceListItem: IPriceListItem }[];
};

type Props = {
  productsByType: {
    [key: string]: { product: IProduct; priceListItem: IPriceListItem }[];
  };
};
const CatalogCategoryView: React.FC<Props> = ({ productsByType }) => {
  const { token } = theme.useToken();
  const { bagData, setConfigedLineItem, setConfigedProduct, addProdsToBag } = useCatalog();
  const [treeData, setTreeData] = React.useState<GraphNodeData>();
  const [categories, setCategories] = React.useState<CategoryFormatData[]>([]);
  const [displayedCategory, setDisplayedCategory] = React.useState<CategoryFormatData>();

  const allCategoriesQuery = useGetSetupObjectQuery(
    { pathName: ApiPathNames.Setup.category },
    { refetchOnMountOrArgChange: true }
  );

  useEffect(() => {
    if (allCategoriesQuery.data) {
      const allProducts = flatMap(productsByType, (prods) => prods);
      const groupedByCategoryId = groupBy(allProducts, 'productLine.categoryId');
      const _categories: CategoryFormatData[] = [];
      console.log('groupedByCategoryId', groupedByCategoryId);
      each(groupedByCategoryId, (products, categoryId) => {
        const category: ICategory | undefined = find(allCategoriesQuery.data, (cate) => cate.id === categoryId);
        if (category) {
          const associatedProducts = products.map((p) => ({
            ...p,
            ...(p as any).productLine
          }));
          console.log({ associatedProducts });
          if (!category.rootOffering) {
            const rootOffering = find(allCategoriesQuery.data, (cate) => cate.id === category.rootId);
            if (rootOffering) {
              _categories.push({
                category: rootOffering,
                associatedProducts
              });
            }
          } else {
            _categories.push({
              category: category,
              associatedProducts
            });
          }
        }
      });
      setCategories(_categories);
      setDisplayedCategory(_categories[0]);
    }
  }, [productsByType, allCategoriesQuery]);

  useEffect(() => {
    if (displayedCategory) {
      const _treeData = buildCatalogCategoryTreeData({
        category: displayedCategory.category,
        allCategories: allCategoriesQuery.data,
        associatedProducts: displayedCategory.associatedProducts,
        bagItems: bagData?.bagItems || [],
        addProdsToBag,
        setConfigedProduct,
        setConfigedLineItem
      });

      setTreeData(_treeData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayedCategory, allCategoriesQuery, bagData]);

  return (
    <Flex gap={32} className="size-full overflow-hidden">
      <CollapsibleSidebar key="catalog-layout-featureX">
        {categories.map((cate) => (
          <LeftSideItem
            key={cate.category.id}
            onClick={() => setDisplayedCategory(cate)}
            style={{
              backgroundColor: displayedCategory?.category.id === cate.category.id ? token.colorPrimaryBg : undefined
            }}
          >
            <Text level={2}>{cate.category.name}</Text>
          </LeftSideItem>
        ))}
      </CollapsibleSidebar>
      <div className="h-full flex-1">
        <Graph
          treeData={treeData}
          nodeSize={{ x: 250, y: 230 }}
          // separation={{ siblings: 2, nonSiblings: 2 }}
        />
      </div>
    </Flex>
  );
};

export default CatalogCategoryView;
