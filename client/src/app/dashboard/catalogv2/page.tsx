'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { Flex, Tabs } from 'antd';
import { debounce, find, isEmpty, map } from 'lodash';
import { useRouter } from 'next/navigation';

import { splitCatalogProducts } from '@/components/catalog/helper';
import Minibag from '@/components/catalog/minibag/Minibag';
import CatalogProductsList from '@/components/catalog/view/CatalogProductsList';
import ErrorResult from '@/components/common/ErrorResult';
import Loading from '@/components/common/loading/Loading';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import TableActions from '@/components/common/page/TableActions';
import Empty from '@/components/custom/Empty';
import ProductFilterSidebar from '@/components/setup/product/ProductFilterSidebar';
import { ApiPathNames } from '@/constants/entity';
import useAppSelector from '@/hooks/useAppSelector';
import useCatalog from '@/hooks/useCatalog';
import { useChatMutation, useGetCatalogObjectApiQuery, useGetPriceListItemsByProductIdsQuery } from '@/redux/actions';
import { CatalogLayoutType } from '@/types/catalog';
import { ProductModelType } from '@/types/setup';

import { catalogLayoutIcons } from './helper';

const Catalog: React.FC = () => {
  const router = useRouter();
  const [chat] = useChatMutation();
  const { refetchBagData } = useCatalog();
  const allProductsRef = useRef<any[]>([]);

  const user = useAppSelector((state) => state.auth.loggedInUser);

  const [showFilter, setShowFilter] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [layoutType, setLayoutType] = useState<CatalogLayoutType>(CatalogLayoutType.Grid);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [options, setOptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const allProductsByCatalogIdQuery = useGetCatalogObjectApiQuery({
    pathName: `${ApiPathNames.Catalog.catalog_products_org}?page=${0}&size=${999}`
  });
  const allPLIsQuery = useGetPriceListItemsByProductIdsQuery(
    {
      model: ProductModelType.Subscription,
      productIds: map(allProductsByCatalogIdQuery.data?.content, (p) => p.productId)
    },
    { skip: isEmpty(allProductsByCatalogIdQuery.data?.content) }
  );

  useEffect(() => {
    if (allProductsByCatalogIdQuery.isSuccess && allPLIsQuery.isSuccess) {
      const _allProducts = map(allProductsByCatalogIdQuery?.data?.content, (productLine) => {
        const priceListItem = find(allPLIsQuery.data, (pli) => pli.id === productLine.id);

        return {
          ...productLine,
          product: { ...productLine, id: productLine.productId, name: productLine.productName },
          priceListItem: priceListItem
        };
      });
      // console.log({ _allProducts });
      allProductsRef.current = _allProducts;
      setAllProducts(_allProducts.filter((p) => p && p.product.name?.toLowerCase().includes(searchText.toLowerCase())));
    }
  }, [searchText, allPLIsQuery, allProductsByCatalogIdQuery]);

  /* eslint-disable */
  const debouncedChatCall = useCallback(
    debounce(async (value: string) => {
      setLoading(true);
      try {
        const response = await chat({
          agentType: { key: 'nlpSearch' },
          payload: {
            user_id: user?.id?.toString(),
            user_input: `Show me all products in \"${value}\" catalog`
          }
        }).unwrap();

        if (response.data) {
          const productsArray = JSON.parse(response.data);

          const formattedOptions = productsArray.map((product: any) => ({
            key: product.productId,
            label: product.productName,
            originalData: product
          }));

          setOptions(formattedOptions);
        }
      } catch (error) {
        console.error('Error parsing response:', error);
      } finally {
        setLoading(false);
      }
    }, 2000),
    [chat, user?.id]
  );

  const handleSearchText = async (value: string) => {
    setSearchText(value);

    if (value.length >= 3) {
      debouncedChatCall(value);
    }
  };
  /* eslint-enable */

  return (
    <>
      <CommonPageLayout
        // error={isError ? 'Catalog data error' : undefined}
        headingProps={{
          title: 'Catalog',
          buttons: []
        }}
      >
        <Flex vertical className="h-full relative">
          <TableActions
            leftActions={
              <Tabs
                className="w-[436px] [&_.ant-tabs-nav]:m-0"
                size="small"
                onChange={(key) => setLayoutType(key as CatalogLayoutType)}
                items={Object.keys(CatalogLayoutType)
                  .filter((item) => !['List', 'Category'].includes(item))
                  .map((layout) => ({
                    id: layout,
                    key: layout,
                    label: layout,
                    icon: catalogLayoutIcons[layout]
                  }))}
              />
            }
            hiddenDropdown={true}
            objectName="catalog"
            onClickFilter={() => setShowFilter(!showFilter)}
            onReload={() => {
              refetchBagData();
              allPLIsQuery.refetch();
              allProductsByCatalogIdQuery.refetch();
            }}
            onSearchValueChange={
              [CatalogLayoutType.Grid, CatalogLayoutType.List].includes(layoutType) ? handleSearchText : undefined
            }
            isNLPSearch
            options={options}
            loading={loading}
          />
          <div style={{ height: 'calc(100% - 58px)' }}>
            {!isEmpty(allProducts) ? (
              <Flex className="h-full gap-2">
                <ProductFilterSidebar
                  show={showFilter}
                  onHide={() => setShowFilter(false)}
                  allProducts={allProductsRef.current}
                  setFilteredProducts={setAllProducts}
                />
                {allProductsByCatalogIdQuery.isFetching || allPLIsQuery.isFetching ? (
                  <Flex className="flex-1 items-center justify-center">
                    <Loading />
                  </Flex>
                ) : allProductsByCatalogIdQuery.isError || allPLIsQuery.isError ? (
                  <Flex className="flex-1 items-center justify-center">
                    <ErrorResult error="Catalog data error" errorMessage="Error while fetching data!" />
                  </Flex>
                ) : (
                  <div className="flex-1">
                    <CatalogProductsList
                      readOnly
                      isModal={true}
                      layout={layoutType}
                      productsByType={splitCatalogProducts(allProducts)}
                    />
                  </div>
                )}
              </Flex>
            ) : (
              <Flex className="size-full items-center justify-center">
                <Empty type="colorful" />
              </Flex>
            )}
          </div>

          <div className="fixed right-12 bottom-9">
            <Minibag onGotoBag={() => router.push('/dashboard/catalogv2/bag')} />
          </div>
        </Flex>
      </CommonPageLayout>
    </>
  );
};

export default Catalog;
