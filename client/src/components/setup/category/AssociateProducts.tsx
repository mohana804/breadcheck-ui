'use client';

import React, { useEffect, useState } from 'react';

import { GoldOutlined } from '@ant-design/icons';
import { ICellRendererParams } from 'ag-grid-community';
import { Button, Flex, theme } from 'antd';
import { differenceBy, filter, find, isEmpty, map, uniqBy } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import Loading from '@/components/common/loading/Loading';
import { getColumn } from '@/components/common/table/tableHelper';
import CustomerBundleModal from '@/components/cpq/quote/modal/CustomerBundleModal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { mapEntityIcon } from '@/helpers/common/icon';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useDeleteProductCategoryAsscByIdMutation,
  useGetProductsByCategoryIdQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation,
  useUpsertProductCategoryAsscMutation
} from '@/redux/actions';
import setupAPI from '@/redux/actions/setupAPI';
import { IQuote } from '@/types/cpq/quote';
import { IPriceListItem } from '@/types/setup';
import { ProductModelType } from '@/types/setup/product';

type Props = {
  catalog?: any;
  quote?: IQuote;
  onCancel: () => any;
  onRefetch: () => any;
  category: any;
  accountId?: string;
  currencyId?: string;
  includeCustomerBundle?: boolean;
};

const AssociateProducts: React.FC<Props> = ({ ...props }) => {
  const { catalog, quote, onCancel, onRefetch, accountId, category, currencyId, includeCustomerBundle } = props;

  const dispatch = useAppDispatch();
  const { token }: any = theme.useToken();
  // eslint-disable-next-line no-unused-vars
  const [showFilter, setShowFilter] = useState(false);
  const [dragDropData, setDragDropData] = useState<IPriceListItem[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<IPriceListItem[]>([]);
  const [openCustomerBundleModal, setOpenCustomerBundleModal] = useState(false);
  const [triggerRefetchPLIs, setTriggerRefetchPLIs] = useState(0);

  const associatedProductsQuery = useGetProductsByCategoryIdQuery(category.id, { refetchOnMountOrArgChange: true });
  const priceListProductsQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.products_by_currencyId}/${currencyId}`,
      model: ProductModelType.Subscription
    },
    {
      skip: currencyId === undefined,
      refetchOnMountOrArgChange: true
    }
  );
  const [postSetupObject, { isLoading: postingSetupObject }] = usePostSetupObjectMutation();
  const [deleteProductById, { isLoading: deletingProds }] = useDeleteProductCategoryAsscByIdMutation();
  const [upsertProductCategoryAssc, { isLoading: upsertingProds }] = useUpsertProductCategoryAsscMutation();

  console.log(associatedProductsQuery.data);
  useEffect(() => {
    (async () => {
      if (associatedProductsQuery.data) {
        const types = includeCustomerBundle
          ? ['option', 'standalone', 'bundle', 'customerBundle']
          : ['option', 'standalone', 'bundle'];
        const response: any = await postSetupObject({
          pathName: ApiPathNames.Setup.priceListItem_filter_by_product_types + `?page=0&size=999`,
          payload: types
        });
        if (response.data) {
          setDragDropData(uniqBy(response.data?.content as IPriceListItem[], 'productId'));
          const associatedIds = map(associatedProductsQuery.data, (each) => each.productId);
          const matchingProds = filter(response.data?.content, (each) => associatedIds.includes(each.productId));
          setSelectedProducts(matchingProds);
        }
      }
    })();
  }, [triggerRefetchPLIs, associatedProductsQuery, includeCustomerBundle, postSetupObject]);

  const handleSubmit = async () => {
    const categoryProducts = selectedProducts.map(
      (pli: IPriceListItem) =>
        find(associatedProductsQuery.data, (originProd) => originProd.id == pli.productId) || {
          categoryId: category.id,
          categoryName: category.name,
          productId: pli.productId,
          productName: pli.productName
        }
    );

    const catalogProductsByPLIPromises = map(selectedProducts, async (pli: IPriceListItem) => {
      const res = await dispatch(
        setupAPI.endpoints.getSetupObject.initiate({
          pathName: `${ApiPathNames.Catalog.catalog_products_by_pliId}/${pli.id}`
        })
      );
      return res.data;
    });
    const catalogProductsByPLI = await Promise.all(catalogProductsByPLIPromises);

    console.log({ catalogProductsByPLI });
    if (!isEmpty(catalogProductsByPLI)) {
      await postSetupObject({
        pathName: ApiPathNames.Catalog.catalog_products,
        payload: map(catalogProductsByPLI, (each) => ({ ...each, categoryId: category.id }))
      });
    }

    // Only delete associated Prods in edit
    const mappedSelectedProds = map(selectedProducts, (each: any) => ({
      ...each,
      productId: each?.id
    }));
    const deletedProducts = differenceBy(associatedProductsQuery.data, mappedSelectedProds, 'productId');
    const deletedIds = deletedProducts?.map((each: any) => each?.productId);

    if (!isEmpty(deletedIds)) {
      await deleteProductById(deletedIds);
    }

    if (!isEmpty(categoryProducts)) {
      const response = await upsertProductCategoryAssc(categoryProducts);
      const isSuccess = dispatchResponseMessage({
        response,
        successMessage: `Updated Associated Products for Category ${category.name} successfully`,
        errorMessage: `Updated Associated Products for Category ${category.name} failed`
      });

      if (isSuccess) {
        onCancel();
        associatedProductsQuery.refetch();
        onRefetch();
      }
    }
  };

  const cellRenderer = (params: ICellRendererParams) => {
    const { productType, productName } = params.data;
    const IconComponent = mapEntityIcon({
      entity: productType,
      token
    });
    return (
      <Flex gap={8}>
        {IconComponent}
        {productName}
      </Flex>
    );
  };

  return (
    <div className="h-full">
      {(associatedProductsQuery.isLoading ||
        priceListProductsQuery.isLoading ||
        deletingProds ||
        upsertingProds ||
        postingSetupObject) && <Loading />}

      {includeCustomerBundle && (
        <CustomerBundleModal
          catalog={catalog}
          quote={quote}
          open={openCustomerBundleModal}
          accountId={accountId}
          onCancel={() => {
            setTriggerRefetchPLIs((prev) => prev + 1);
            setOpenCustomerBundleModal(false);
          }}
        />
      )}
      <Flex gap={8} style={{ height: 'calc(100% - 44px)', marginBottom: 12 }}>
        {/* <ProductFilterSidebar
          show={showFilter}
          width={150}
          onHide={() => setShowFilter(false)}
          allProducts={allNonOptionProducts}
          setFilteredProducts={setFilteredData}
        /> */}
        <div className="h-full flex-1">
          <CommonDragDropGrids
            entityName="product"
            dragDropData={dragDropData}
            dropGridColumns={[getColumn('productName', 'Product Name', 150, cellRenderer)]}
            sourceGridColumns={[getColumn('productName', 'Product Name', 150, cellRenderer)]}
            selectedRows={selectedProducts || []}
            setSelectedRows={setSelectedProducts}
            uniqueFieldName="id"
            onClickFilter={() => setShowFilter(true)}
            customBtn={
              includeCustomerBundle
                ? {
                    side: 'left',
                    icon: <GoldOutlined />,
                    onClick: () => setOpenCustomerBundleModal(true),
                    label: 'Add CFE'
                  }
                : undefined
            }
          />
        </div>
      </Flex>

      <Flex className="justify-end gap-2">
        <Button onClick={onCancel}> Cancel</Button>
        <Button type="primary" onClick={handleSubmit} loading={deletingProds || upsertingProds || postingSetupObject}>
          Save
        </Button>
      </Flex>
    </div>
  );
};

export default AssociateProducts;
