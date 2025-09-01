'use client';
import React, { useContext, useEffect, useRef, useState } from 'react';

import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { GridApi } from 'ag-grid-community';
import { Button, Flex, Skeleton, Tag, theme } from 'antd';
import { each, filter, isEmpty } from 'lodash';
import { RawNodeDatum, TreeNodeEventCallback } from 'react-d3-tree';
import InfiniteScroll from 'react-infinite-scroll-component';
import styled from 'styled-components';

import Loading from '@/components/common/loading/Loading';
import { getCatalogListViewMetadata } from '@/components/common/metadata/catalog/catalog';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import Pagination from '@/components/custom/Pagination';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { ThemeContext } from '@/contexts/ThemeContext';
import useCatalog from '@/hooks/useCatalog';
import { usePostSetupObjectMutation } from '@/redux/actions';
import { THEME } from '@/theme';
import { CatalogLayoutType, IProductLine } from '@/types/catalog';
import { IPriceListItem } from '@/types/setup';
import { IProduct, ProductType } from '@/types/setup/product';
import { getRandomCurrencyCode } from '@/utils/currency';

import CatalogBoardCol from './CatalogBoardCol';
import { CatalogProdCard } from './CatalogProdCard';
import CatalogCategoryView from './category/CatalogCategoryView';
import FeatureXAgentXTable from './FeatureXAgentXTable';
import Graph from '../../common/graph/Graph';
import Segmented from '../../custom/Segmented';

export const LeftSideItem = styled('div')`
  padding: 8px;
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    background: ${(props) => props.theme.antd.colorPrimaryBg};
  }
`;

export const CollapsibleSidebar: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [expand, setExpand] = useState(true);
  const { token } = theme.useToken();

  return (
    <div
      className={`relative transition-all ${expand ? ' w-[220px]' : 'w-[30px]'}`}
      style={{ borderRight: '1px solid rgb(217, 217, 217)' }}
    >
      <Flex
        gap={4}
        vertical
        className={`h-full overflow-y-auto overflow-x-hidden ${expand ? 'w-full p-4 ' : 'w-0'}`}
        style={{ background: token.colorFillQuaternary }}
      >
        {children}
      </Flex>
      <div className={`absolute top-0 right-2`}>
        <Button
          type="text"
          icon={expand ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
          onClick={() => setExpand((prev) => !prev)}
        />
      </div>
    </div>
  );
};

const allCatalogProductTypes = [
  ProductType.Feature,
  ProductType.Standalone,
  ProductType.Bundle,
  ProductType.CustomerBundle,
  ProductType.FeatureX
];

type Props = {
  readOnly?: boolean;
  isModal: boolean;
  searchText?: string;
  layout: CatalogLayoutType;
  productsByType: {
    [key: string]: { product: IProduct; priceListItem: IPriceListItem }[];
  };
};

const CatalogProductsList: React.FC<Props> = ({
  isModal = false,
  readOnly = false,
  layout,
  productsByType,
  searchText
}) => {
  const { theme: currentTheme } = useContext(ThemeContext);
  const { token } = theme.useToken();
  const currencyCode = getRandomCurrencyCode();
  const { setConfigedProduct, addProdsToBag } = useCatalog();
  const gridApiRef = useRef<GridApi | null>(null);
  const allFeatureXsAgentXsRef = useRef<IProductLine[]>([]);

  const [tab, setTab] = useState<ProductType>(ProductType.Standalone);
  const [catalogProdTypes, setCatalogProdTypes] = useState(allCatalogProductTypes);
  const [products, setProducts] = useState<{ product: IProduct; priceListItem: IPriceListItem }[]>([]);
  const [productsGridView, setProductsGridView] = useState<{ product: IProduct; priceListItem: IPriceListItem }[]>([]);
  const [showItemsViewList, setShowItemsViewList] = useState(true);
  const [allFeatureXAgentXs, setAllFeatureXAgentXs] = useState<IProductLine[]>([]);
  const [selectedFeatureXAgentX, setSelectedFeatureXAgentX] = useState<IProductLine>();
  const [featureXPagination, setFeatureXPagination] = useState({ page: 0, size: 10 });
  const [filterCatalog, { isLoading: loadingCatalogFilters }] = usePostSetupObjectMutation();

  useEffect(() => {
    (async () => {
      if (layout == CatalogLayoutType.FeatureX || layout == CatalogLayoutType.AgentX) {
        const response: any = await filterCatalog({
          pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=1`,
          payload: { name: 'Organization' }
        });

        const orgCatalog = response.data?.content?.[0];
        const res: any = await filterCatalog({
          pathName: ApiPathNames.Catalog.catalog_products_filter + `?page=0&size=999`,
          payload: { catalogId: orgCatalog?.id }
        });

        const featureXs = res.data?.content?.filter((prod: any) => prod.productType === ProductType.FeatureX);
        const agentXs = res.data?.content?.filter((prod: any) => prod.productType === ProductType.AgentX);
        const _allFeatureXAgentXs = layout == CatalogLayoutType.FeatureX ? featureXs : agentXs;
        // console.log({ response, res, featureXs, agentXs, _allFeatureXAgentXs });
        setSelectedFeatureXAgentX(_allFeatureXAgentXs?.[0]);
        setAllFeatureXAgentXs(
          _allFeatureXAgentXs.slice(
            featureXPagination.page * featureXPagination.size,
            (featureXPagination.page + 1) * featureXPagination.size
          ) ?? []
        );
        allFeatureXsAgentXsRef.current = _allFeatureXAgentXs || [];
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCatalog, layout]);

  useEffect(() => {
    const featureXs = allFeatureXsAgentXsRef.current.slice(
      featureXPagination.page * featureXPagination.size,
      (featureXPagination.page + 1) * featureXPagination.size
    );
    setAllFeatureXAgentXs(featureXs);
  }, [featureXPagination]);

  useEffect(() => {
    if (gridApiRef.current) {
      gridApiRef.current.setQuickFilter(searchText || '');
    }
  }, [searchText]);

  useEffect(() => {
    setProducts([...(productsByType?.[tab] || [])]);
    setProductsGridView(
      [...(productsByType?.[tab] || [])].filter((prod) =>
        prod.product.name.toLowerCase().includes(searchText?.toLowerCase() || '')
      )
    );
  }, [productsByType, tab, searchText]);

  useEffect(() => {
    const typeHasProducts: string[] = [];
    each(productsByType, (prods, type) => {
      if (!isEmpty(prods)) typeHasProducts.push(type);
    });
    const allTypes = allCatalogProductTypes.filter((type) => typeHasProducts.includes(type));
    setCatalogProdTypes(allTypes);
    setTab(allTypes[0]);
  }, [productsByType]);

  const handleChangeTab = (tab: ProductType) => {
    setProducts([]);
    setTab(tab);
  };

  const loadMoreData = () => {
    setTimeout(() => {
      setProductsGridView((prev) => [...prev, ...products.slice(prev.length, prev.length + 20)]);
    }, 500);
  };

  const handleClickViewListNode: TreeNodeEventCallback = (e) => {
    // catalog is root node
    if (e.data.name !== 'Catalog') {
      setShowItemsViewList((prev) => (prev && e.data.name === tab ? false : true));
      if (e.data.name !== tab) handleChangeTab(e.data.name as ProductType);
    }
  };

  if (layout === CatalogLayoutType.Grid) {
    return (
      <>
        <Flex className="justify-center mb-4">
          <Segmented
            size="large"
            value={tab}
            options={filter(catalogProdTypes, (type) => ![ProductType.FeatureX, ProductType.AgentX].includes(type))}
            onChange={(val) => handleChangeTab(val as ProductType)}
          />
        </Flex>
        <div className="px-20 pb-2 overflow-auto" style={{ height: 'calc(100% - 58px)' }} id="scrollableDiv">
          {isEmpty(productsGridView) ? (
            <Flex className="size-full items-center justify-center">
              <Empty type="colorful" />
            </Flex>
          ) : (
            <InfiniteScroll
              dataLength={productsGridView.length}
              next={loadMoreData}
              hasMore={products.length > productsGridView.length}
              loader={<Skeleton active paragraph={{ rows: 2 }} className="px-20 pt-2" />}
              scrollableTarget="scrollableDiv"
            >
              <Flex gap={32} className="flex-wrap justify-center">
                {productsGridView.map((product) => (
                  <div key={product.product.id} className="w-[300px]">
                    <CatalogProdCard prod={product} currencyCode={currencyCode} readOnly={readOnly} />
                  </div>
                ))}
              </Flex>
            </InfiniteScroll>
          )}
        </div>
      </>
    );
  } else if (layout === CatalogLayoutType.Chart) {
    const treeData: RawNodeDatum = {
      name: 'Catalog',
      attributes: { level: 1, entity: 'lead' },
      children: catalogProdTypes.map((type) => ({
        name: type,
        attributes: {
          level: 2,
          count: productsByType[type].length,
          active: tab === type && showItemsViewList,
          entity: type.charAt(0).toLowerCase() + type.slice(1)
        }
      }))
    };

    return (
      <div className="size-full relative overflow-y-hidden">
        <Graph zoom={1} treeData={treeData} nodeSize={{ x: 220, y: 200 }} onNodeClick={handleClickViewListNode} />
        {showItemsViewList && (
          <div className="absolute right-[14px] top-1/2 -translate-y-1/2" style={{ height: 'calc(100% - 50px)' }}>
            <CatalogBoardCol numCols={isModal ? 2 : 3} type={tab} token={token} products={products} />
          </div>
        )}
      </div>
    );
  } else if (layout === CatalogLayoutType.Category) {
    return <CatalogCategoryView productsByType={productsByType} />;
  } else if (layout === CatalogLayoutType.FeatureX || layout === CatalogLayoutType.AgentX) {
    // console.log({ allFeatureXAgentXs });
    return isEmpty(allFeatureXAgentXs) ? (
      <></>
    ) : (
      <Flex gap={32} className="size-full">
        <CollapsibleSidebar>
          <div style={{ height: 'calc(100% - 42px)', overflowY: 'auto' }} key={JSON.stringify(allFeatureXAgentXs)}>
            {allFeatureXAgentXs.map((prod) => (
              <LeftSideItem
                key={prod.id}
                onClick={() => setSelectedFeatureXAgentX(prod)}
                style={{
                  backgroundColor: selectedFeatureXAgentX?.id === prod.id ? token.colorPrimaryBg : undefined,
                  color: currentTheme === THEME.DARK ? 'white' : 'inherit'
                }}
              >
                <Tag bordered={false} color="geekblue-inverse" className="text-l">
                  {prod.name}
                </Tag>
              </LeftSideItem>
            ))}
          </div>
          <Flex className="justify-center">
            <Pagination
              className="pt-4 text-right"
              simple
              onChange={(page, pageSize) => setFeatureXPagination({ page: page - 1, size: pageSize })}
              defaultPageSize={10}
              total={allFeatureXsAgentXsRef.current.length}
              showSizeChanger={false}
            />
          </Flex>
        </CollapsibleSidebar>
        {loadingCatalogFilters ? (
          <Loading />
        ) : (
          <div className="size-full flex-1">
            {selectedFeatureXAgentX && (
              <FeatureXAgentXTable
                type={layout}
                readOnly={readOnly}
                productId={selectedFeatureXAgentX?.productId}
                onViewProduct={(productId: string) => {
                  return window.open(`/dashboard/setup/product/${productId}`, '_blank');
                }}
              />
            )}
          </div>
        )}
      </Flex>
    );
  } else if (layout === CatalogLayoutType.List) {
    let rowData: any[] = productsByType.Bundle.concat(productsByType.Standalone, productsByType.Feature);
    rowData = rowData.map((prod) => ({
      name: prod.product.name,
      ...prod
    }));
    return (
      <Table
        table={{
          rowData,
          columnDefs: mapTableColumns({
            fields: getCatalogListViewMetadata({
              onAddProduct: (product) => addProdsToBag([product]),
              onConfigProduct: setConfigedProduct
            })
          }),
          onGridReady: (params) => {
            gridApiRef.current = params.api;
          }
        }}
      />
    );
  }

  return <div>CatalogProductsList</div>;
};

export default CatalogProductsList;
