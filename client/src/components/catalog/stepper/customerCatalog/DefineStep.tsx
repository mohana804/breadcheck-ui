import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Form as AntForm, Button, Flex } from 'antd';
import { filter, find, map } from 'lodash';
import { useRouter } from 'next/navigation';

import Form from '@/components/common/form/Form';
import { getCustomerCatalogMetadata } from '@/components/common/metadata/catalog/customerCatalog';
import { getCategoryMetadata } from '@/components/common/metadata/setup';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import CategoryModal from '@/components/setup/category/CategoryModal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useDeleteSetupObjectByIdMutation,
  useGetAllCrmObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetSelectOptionsQuery,
  useUpsertCustomerCatalogMutation,
  useUpsertPriceListItemMutation
} from '@/redux/actions';
import categoryAPI from '@/redux/actions/setup/categoryAPI';
import priceListItemAPI from '@/redux/actions/setup/priceListItemAPI';
import { crm_types } from '@/types/api';
import { IQuote } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';
import { ICategory, IProduct, ProductModelType, ProductType } from '@/types/setup';

type Props = {
  quote?: IQuote;
  onNext: () => any;
  onCancel: () => any;
};

// const testCateId = '91df12ec-a6e5-4ee0-bdbd-d88bb2711563';
// const testProdId = 'cebb0db9-c54d-4198-a333-f85e86d356b5';

const DefineStep: React.FC<Props> = ({ quote, onNext, onCancel }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [form] = AntForm.useForm();

  const [categoryModalState, setCategoryModalState] = useState<{ mode: Mode; data?: ICategory }>();
  const [associatedCategories, setAssociatedCategories] = useState<ICategory[]>([]);

  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allCategoriesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.category });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const [deleteCategory, { isLoading: deletingCate }] = useDeleteSetupObjectByIdMutation();

  const [upsertPLI, { isLoading: upsertingPLI }] = useUpsertPriceListItemMutation();
  const [upsertCustomerCatalog, { isLoading: upserting }] = useUpsertCustomerCatalogMutation();

  useEffect(() => {
    form.setFieldValue('isActive', true);
    if (quote) form.setFieldValue('accountId', quote.accountId);
  }, [quote, form]);

  const handleOpenCategoryModal = (mode: Mode, id?: string) => {
    const data = allCategoriesQuery.data?.find((item: ICategory) => item.id === id);
    setCategoryModalState({ mode, data });
  };

  const handleCloseCategoryModal = () => setCategoryModalState(undefined);

  const handleConfirmDelete = async () => {
    if (categoryModalState) {
      const response = await deleteCategory({
        id: categoryModalState.data?.id,
        pathName: ApiPathNames.Setup.category,
        getAllPathName: ApiPathNames.Setup.category
      });
      dispatchResponseMessage({ response, entity: 'Category', name: categoryModalState.data?.name, type: 'delete' });
      setAssociatedCategories((prev) => filter(prev, (cate) => cate.id !== categoryModalState.data?.id));
      handleCloseCategoryModal();
    }
  };

  const handleUpsertCategorySuccess = (cate: ICategory) => {
    const found = associatedCategories.find((_cate) => _cate.id == cate.id);
    if (found) {
      setAssociatedCategories((prev) => prev.map((_cate) => (cate.id == found.id ? { ...cate } : _cate)));
      // } else if (cate.isRootOffering) {
    } else {
      setAssociatedCategories((prev) => [cate, ...prev]);
    }
  };

  const handleSubmit = async (values: any) => {
    const allCategoryAssociatedProductsPromises = map(associatedCategories, async (cate) => {
      const { data: associatedProducts } = await dispatch(
        categoryAPI.endpoints.getProductsByCategoryId.initiate(cate.id, { forceRefetch: true })
      );
      return { associatedProducts, category: cate };
    });

    const allCategoryAssociatedProducts = await Promise.all(allCategoryAssociatedProductsPromises);
    // console.log({ allCategoryAssociatedProducts });

    //
    const productTypeMap: Record<string, string> = {
      [ProductType.Standalone.toLowerCase()]: ProductType.CustomerStandalone,
      [ProductType.Bundle.toLowerCase()]: ProductType.CustomerBundle,
      [ProductType.Option.toLowerCase()]: ProductType.CustomerOption,
      [ProductType.CustomerBundle.toLowerCase()]: ProductType.CustomerBundle
    };
    const customerProductCategories: { priceListItem: any; categoryId: string }[] = [];
    for (const { associatedProducts, category } of allCategoryAssociatedProducts) {
      const pliPayload: any[] = [];
      for (const associatedProd of associatedProducts) {
        const prodData: IProduct | undefined = find(
          allProductsQuery.data,
          (prod) => prod.id == associatedProd.productId
        );
        if (prodData) {
          const { data: PLIsByProductId } = await dispatch(
            priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate(
              { model: prodData.model, productIds: [prodData.id] },
              { forceRefetch: true }
            )
          );
          const pli = { ...PLIsByProductId[0] };
          delete pli.id;
          pliPayload.push({
            ...pli,
            model: ProductModelType.Subscription,
            parentId: prodData.id,
            productName: prodData.name,
            productType: productTypeMap[prodData.type.toLowerCase()]
          });
        }
      }
      const pliResponse: any = await upsertPLI({ model: ProductModelType.Subscription, payload: pliPayload });
      const updatedPLIs = pliResponse.data?.data;
      customerProductCategories.push(
        ...map(updatedPLIs, (PLI) => ({ priceListItem: { ...PLI }, categoryId: category.id }))
      );
    }

    const payload = {
      customerBundleRequest: null,
      customerProductCategories,
      ...values
    };
    console.log({ payload });
    const response = await upsertCustomerCatalog(payload);
    dispatchResponseMessage({ response, type: 'save', entity: 'Customer Catalog' });
    onNext();
  };

  return (
    <>
      <div>
        <Form
          formTitle="Details"
          form={form}
          fields={getCustomerCatalogMetadata({ accountOptions: allAccountsQuery.data?.data, disableAccount: !!quote })}
          hideBtns
          onFinish={handleSubmit}
        />
      </div>
      <div style={{ height: 'calc(100% - 220px)', paddingBottom: 12 }}>
        <Flex align="center" justify="space-between" className="mb-2">
          <Title className="mb-2">Associated Categories</Title>
          <Button icon={<PlusCircleOutlined />} onClick={() => handleOpenCategoryModal(Mode.Create)}>
            Add
          </Button>
        </Flex>

        <div style={{ height: 'calc(100% - 38px)' }}>
          <Table
            table={{
              columnDefs: mapTableColumns({
                fields: getCategoryMetadata({}),
                selectionMap: selectOptionsQuery?.data,
                onView: (id: string) => router.push(`category/${id}`),
                onEdit: (id: string) => handleOpenCategoryModal(Mode.Edit, id),
                onDelete: (id: string) => handleOpenCategoryModal(Mode.Delete, id)
              }),
              // rowData: allCategoriesQuery.data?.filter((cate: ICategory) => cate.isRootOffering)
              rowData: associatedCategories
            }}
          />
        </div>
      </div>
      <StepButtons nextText="Next" onNext={form.submit} onCancel={onCancel} loading={upserting || upsertingPLI} />

      <CategoryModal
        mode={categoryModalState?.mode}
        open={!!categoryModalState && categoryModalState.mode !== Mode.Delete}
        onClose={handleCloseCategoryModal}
        editedData={categoryModalState?.data}
        onSubmitSuccess={handleUpsertCategorySuccess}
        includeCustomerBundle
      />

      <ModalConfirm
        type="Delete"
        open={!!categoryModalState && categoryModalState.mode === Mode.Delete}
        name={categoryModalState?.data?.name}
        loading={deletingCate}
        entity={'Category'}
        onCancel={handleCloseCategoryModal}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default DefineStep;
