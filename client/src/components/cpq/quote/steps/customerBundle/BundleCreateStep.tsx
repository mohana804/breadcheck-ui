import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter, find, has, isEmpty, map, some, uniqBy } from 'lodash';

import PriceBookModal from '@/components/catalog/modal/PriceBookModal';
import Form from '@/components/common/form/Form';
import Loading from '@/components/common/loading/Loading';
import { getCustomerBundleMetadata } from '@/components/common/metadata/cpq/quote/customerBundleMetadata';
import StepButtons from '@/components/common/StepButtons';
import CategoryModal from '@/components/setup/category/CategoryModal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllCrmObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetCatalogObjectApiQuery,
  useGetMetabenchApiQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation,
  useUpsertPriceListItemMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { IQuote } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';
import { ICategory } from '@/types/setup';
import { IProduct, ProductModelType, ProductType } from '@/types/setup/product';

import { EditedBundle } from '../../modal/CustomerBundleModal';

type Props = {
  mode: Mode;
  quote?: IQuote;
  accountId?: string;
  editedBundle?: EditedBundle;
  onCancel: () => any;
  onNextStep: () => any;
  setEditedBundle: React.Dispatch<React.SetStateAction<EditedBundle | undefined>>;
};

const BundleCreateStep: React.FC<Props> = ({
  mode,
  quote,
  accountId,
  editedBundle,
  onNextStep,
  onCancel,
  setEditedBundle
}) => {
  const [basicForm] = AntForm.useForm();
  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any; entity: 'category' | 'catalog' }>();
  const [isSomeValueChange, setIsSomeValueChange] = useState(false);
  const [newCategories, setNewCategories] = useState<ICategory[]>([]);
  const [currentCategories, setCurrentCategories] = useState<any[]>([]);

  const currentPriceMethod = AntForm.useWatch('priceMethod', basicForm);
  const currentAccountId = AntForm.useWatch('accountId', basicForm);
  const currentCatalogId = AntForm.useWatch('catalogId', basicForm);
  const currentCategoryId = AntForm.useWatch('categoryId', basicForm);

  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allCurrenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allProductCodesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productCode });
  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${currentAccountId}` },
    { skip: !currentAccountId }
  );

  const catalogByIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.catalog}/${currentCatalogId}` },
    { skip: !currentCatalogId }
  );
  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${editedBundle?.product?.id}` },
    { skip: !editedBundle?.product?.id }
  );

  const [upsertPLI, { isLoading: upsertingPLI }] = useUpsertPriceListItemMutation();
  const [upsertProduct, { isLoading: upsertingProduct }] = useUpsertSetupObjectMutation();
  const [upsertTemplate, { isLoading: upsertingTemplate }] = useUpsertSetupObjectMutation();
  const [upsertCatalogProducts, { isLoading: upsertingCatalog }] = usePostSetupObjectMutation();

  useEffect(() => {
    if (allFields && basicForm) {
      basicForm.setFieldValue('accountId', currentAccountId || quote?.accountId || accountId);
      basicForm.setFieldValue('catalogId', currentCatalogId || editedBundle?.catalog?.id);
      basicForm.setFieldValue('isActive', true);
      basicForm.setFieldValue('priceMethod', 'oneTime');
      basicForm.setFieldValue('priceType', 'rollUp');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFields, basicForm, quote, accountId]);

  useEffect(() => {
    const codeOptions = map(allProductCodesQuery.data, (each) => ({ key: each, value: each }));
    const catalogOptions = map(allCategoriesByAccountIdQuery.data, (each) => ({
      catalogId: each.catalogId,
      catalogName: each.catalogName
    }));

    let categoriesByAccount: any[] = uniqBy(
      find(allCategoriesByAccountIdQuery.data, (each) => each.catalogId === currentCatalogId)?.categories ?? [],
      'categoryId'
    );
    const mapped = map(categoriesByAccount, (each) => ({ id: each.categoryId, name: each.categoryName }));
    const categoryOptions = [...newCategories, ...mapped];
    setCurrentCategories(categoryOptions);

    const currencyOptions = allCurrenciesQuery.data;

    setAllFields(
      filter(
        getCustomerBundleMetadata({
          id: editedBundle?.priceListItem?.productId,
          catalogOptions,
          currentPM: currentPriceMethod,
          productCode: editedBundle?.priceListItem?.productCode,
          codeOptions,
          selectionMap: selectOptionsQuery.data,
          accountOptions: allAccountsQuery.data?.data,
          categoryOptions,
          currencyOptions,
          currentCategoryId,
          onClickAddCategory: () => setModalState({ mode: Mode.Create, entity: 'category' }),
          onClickAddCatalog: () => setModalState({ mode: Mode.Create, entity: 'catalog' }),
          onEditCategory: () => {
            if (currentCategoryId) {
              const selectedCate = find(categoryOptions, (c) => c.id == currentCategoryId);
              // console.log(selectedCate);
              setModalState({ mode: Mode.Edit, data: selectedCate, entity: 'category' });
            }
          }
        }),
        (field) => field.isEditable && field.name !== 'contractId'
      ).map((f) => (mode == Mode.Create && f.name == 'status' ? { ...f, isDisabled: true } : { ...f }))
    );
    if (!isSomeValueChange && isEmpty(newCategories)) {
      if (editedBundle) {
        // console.log({ editedBundle });
        basicForm.setFieldsValue({
          ...editedBundle.priceListItem,
          ...editedBundle.product,
          categoryId: editedBundle.categoryId,
          catalogId: editedBundle.catalog?.id,
          status: editedBundle.product?.status || 'InPreparation',
          type: editedBundle?.priceListItem?.bundleRollDown ? 'rollDown' : 'rollUp'
        });
      } else {
        basicForm.setFieldsValue({ type: 'rollUp', isActive: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    basicForm,
    allAccountsQuery,
    allCategoriesByAccountIdQuery,
    allCurrenciesQuery,
    editedBundle,
    newCategories,
    currentCategoryId,
    allProductCodesQuery,
    currentPriceMethod,
    selectOptionsQuery,
    currentCatalogId
  ]);

  useEffect(() => {
    basicForm.setFieldValue('sellingFrequency', currentPriceMethod === 'oneTime' ? 'oneTime' : null);
  }, [currentPriceMethod, basicForm]);

  const handleSubmit = async (values: any) => {
    if (isSomeValueChange) {
      const { clp, isActive, priceMethod, productCode, productName, sellingFrequency, type, contractId } = values;
      // console.log(values);

      const productType = ProductType.CustomerBundle;
      const productModel = ProductModelType.Subscription;
      const productPayload = {
        ...(editedBundle?.product
          ? { ...editedBundle?.product }
          : { ...editedBundle?.priceListItem, id: editedBundle?.priceListItem?.productId }),
        name: productName,
        productCode: productCode[0],
        productName,
        isActive,
        status: values.status,
        model: productModel,
        type: productType,
        contractId,
        validityDate: editedBundle?.catalog?.validityDate
      };
      const accountName = find(allAccountsQuery.data?.data, (e) => e?.id === values?.accountId)?.name;
      const prodResponse: any = await upsertProduct({
        model: productModel,
        getByIdPathName: ApiPathNames.Setup.products,
        getAllPathName: ApiPathNames.Setup.products,
        pathName: ApiPathNames.Setup.products,
        payload: productPayload
      });

      const upsertProductSuccess = dispatchResponseMessage({
        response: prodResponse,
        type: 'save',
        name: productName,
        entity: 'Product'
      });

      if (upsertProductSuccess) {
        const templateResponse: any = await upsertTemplate({
          pathName: ApiPathNames.Setup.groupTemplate,
          payload: [
            {
              ...templatesByProductIdQuery.data?.[0],
              type: ProductType.CustomerBundle,
              name: prodResponse?.data?.data?.name,
              productId: prodResponse?.data?.data?.id
            }
          ]
        });

        const upsertTemplateSuccess = dispatchResponseMessage({
          response: templateResponse,
          type: 'save',
          name: productName,
          entity: 'Template'
        });
        if (upsertTemplateSuccess) {
          const parentProduct: IProduct = { ...prodResponse?.data?.data, templates: templateResponse.data.data };
          const pliPayload = {
            ...editedBundle?.priceListItem,
            clp,
            currencyId: values?.currencyId,
            defaultQuantity: 1,
            minQuantity: 1,
            maxQuantity: null,
            listPrice: 0,
            model: productModel,
            priceMethod,
            accountId: values?.accountId,
            accountName,
            sellingFrequency,
            bundleRollUp: type !== 'rollDown',
            bundleRollDown: type == 'rollDown',
            productCode: productCode[0],
            productId: parentProduct.id,
            productName,
            productType: productType
          };
          const pliResponse: any = await upsertPLI({ model: productModel, payload: [pliPayload] });
          const upsertPLISuccess = dispatchResponseMessage({
            response: pliResponse,
            type: 'save',
            name: pliPayload.name,
            entity: 'Price List Item'
          });

          // console.log(pliResponse.data);
          if (upsertPLISuccess) {
            // console.log('set bundle');
            setEditedBundle((prev) => ({
              ...prev,
              product: parentProduct,
              catalog: prev?.catalog || catalogByIdQuery.data,
              priceListItem: pliResponse.data?.data?.[0],
              accountId: values.accountId,
              accountName,
              categoryId: values.categoryId
            }));

            // if (editedBundle?.catalog) {
            const payload = [
              {
                catalogId: editedBundle?.catalog?.id || catalogByIdQuery.data?.id,
                catalogName: editedBundle?.catalog?.name || catalogByIdQuery.data?.name,
                priceListItemId: pliResponse.data?.data?.[0].id,
                name: parentProduct?.name,
                categoryId: values.categoryId,
                categoryName: find(currentCategories, (op) => op.id === values.categoryId)?.name
              }
            ];
            await upsertCatalogProducts({ pathName: ApiPathNames.Catalog.catalog_products, payload });
            // }
            onNextStep();
          }
        }
      }
    } else {
      if (editedBundle?.product) {
        setEditedBundle({
          ...editedBundle,
          product: { ...editedBundle?.product, templates: templatesByProductIdQuery.data }
        });
      }
      onNextStep();
    }
  };

  const handleValueChange = (changedValue: any) => {
    if (!isSomeValueChange) setIsSomeValueChange(true);
    if (has(changedValue, 'accountId')) basicForm.setFieldValue('categoryId', null);
  };

  const handleSubmitCategorySuccess = (data: any, entity: 'catalog' | 'category') => {
    setIsSomeValueChange(true);
    if (entity == 'category') {
      setNewCategories((prev) => {
        const existed = some(prev, (c) => c.id === data.id);
        if (existed) return prev.map((c) => (c.id === data.id ? { ...data } : c));
        else if (modalState?.mode == Mode.Edit) {
          allCategoriesByAccountIdQuery.refetch();
          return [...prev];
        } else return [data, ...prev];
      });
    } else {
      allCategoriesByAccountIdQuery.refetch();
    }
    basicForm.setFieldValue(entity == 'category' ? 'categoryId' : 'catalogId', data.id);
  };

  return (
    <>
      {(upsertingPLI ||
        upsertingProduct ||
        upsertingCatalog ||
        allAccountsQuery.isFetching ||
        allCurrenciesQuery.isFetching ||
        allCategoriesByAccountIdQuery.isFetching ||
        upsertingTemplate) && <Loading />}

      {modalState && modalState.entity == 'category' && (
        <CategoryModal
          catalog={editedBundle?.catalog}
          quote={quote}
          mode={modalState?.mode}
          open={!!modalState}
          onClose={() => setModalState(undefined)}
          editedData={modalState?.data}
          onSubmitSuccess={(data) => handleSubmitCategorySuccess(data, 'category')}
          includeCustomerBundle
        />
      )}

      {modalState && modalState.entity == 'catalog' && (
        <PriceBookModal
          key="catalog-modal"
          ignoreNavigate
          modalState={{ ...modalState, data: { accountId: currentAccountId } }}
          onClose={() => setModalState(undefined)}
          onRefetch={() => {}}
          onSubmitSuccess={(data) => handleSubmitCategorySuccess(data, 'catalog')}
        />
      )}

      <Form
        form={basicForm}
        fields={allFields}
        formTitle="Details"
        onFinish={handleSubmit}
        hideBtns
        onValuesChange={handleValueChange}
      />
      <StepButtons onNext={basicForm.submit} onCancel={onCancel} loading={upsertingPLI || upsertingProduct} />
    </>
  );
};

export default BundleCreateStep;
