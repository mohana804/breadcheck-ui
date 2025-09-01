'use client';

import React, { useEffect, useRef, useState } from 'react';

import { Form as AntForm, Flex, message } from 'antd';
import { map } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import Loading from '@/components/common/loading/Loading';
import { getPriceListItemSubsMetadata, getProductMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IPriceListItem } from '@/types/setup';
import { IProduct, ProductModelType } from '@/types/setup/product';

// Extend IPriceListItem for UI purposes
interface IPriceListItemExtended extends IPriceListItem {
  hasPricing?: boolean;
}

type Props = {
  pli?: IPriceListItemExtended;
  product: IProduct | null;
  mode?: Mode;
  onClose: () => any;
  parent?: IProduct;
  quoteId?: string; // Added for initializeBag
  contractId?: string; // Added for initializeBag
  revenueEntitlementId?: string; // Added for initializeBag
};

const FeatureXModalForm: React.FC<Props> = ({ pli, product, parent, mode, onClose }) => {
  const [title, setTitle] = useState(['Product', 'Creation']);
  const [metadata, setMetadata] = useState<{ product: IMetadata[]; priceListItem: IMetadata[] }>({
    product: [],
    priceListItem: []
  });
  const [form] = AntForm.useForm();
  const currentHasPricing = AntForm.useWatch('hasPricing', form) as boolean | undefined;
  const currentPriceMethod = AntForm.useWatch('priceMethod', form) as string | undefined;
  const initialLoadRef = useRef(true);
  const { addProdsToBag } = useCatalog();

  // Fetch data for picklists
  const allCurrenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const pricingEntityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.priceListItem,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const productEntityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.product,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const allProductCodesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.productCode });

  // Use mutations for /products, /price-list-items, and /add-to-bag
  const [saveSetupObject, { isLoading: saving }] = useUpsertSetupObjectMutation();

  useEffect(() => {
    if (mode && product) {
      setTitle(['Product', mode === Mode.Create ? 'Create' : `Edit ${product.name}`]);
    }
  }, [mode, product]);

  useEffect(() => {
    if (initialLoadRef.current) {
      form.setFieldsValue({
        ...product,
        ...pli,
        model: pli?.model ?? ProductModelType.Subscription,
        productType: 'Feature',
        hasPricing: true,
        listPrice: pli?.listPrice,
        priceMethod: pli?.priceMethod ?? 'oneTime',
        priceType: pli?.priceType,
        sellingFrequency: pli?.sellingFrequency ?? 'oneTime',
        priceUOMId: pli?.priceUOMId,
        currencyId: pli?.currencyId,
        productCode: product?.productCode ? [product.productCode] : undefined // Ensure productCode is an array
      });
      initialLoadRef.current = false;

      updateFormMetadata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, pli, mode, form]);

  useEffect(() => {
    updateFormMetadata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentHasPricing,
    currentPriceMethod,
    allCurrenciesQuery.data,
    allUoMsQuery.data,
    selectOptionsQuery.data,
    pricingEntityDefQuery.data,
    productEntityDefQuery.data,
    allProductCodesQuery.data
  ]);

  const updateFormMetadata = () => {
    if (
      !pricingEntityDefQuery.isSuccess ||
      !selectOptionsQuery.isSuccess ||
      !productEntityDefQuery.isSuccess ||
      !allProductCodesQuery.isSuccess
    )
      return;

    // Get metadata from getPriceListItemSubsMetadata
    let PLIMetadata = getPriceListItemSubsMetadata({
      productType: 'Feature',
      entityDef: pricingEntityDefQuery.data,
      currencyOptions: allCurrenciesQuery.data || [],
      currentHasPricing,
      currentPriceMethod,
      onPriceMethodChange: undefined,
      priceUoMOptions: allUoMsQuery.data || [],
      selectionMap: selectOptionsQuery.data
    });

    // Get metadata for name and productCode from getProductMetadata
    const codeOptions = map(allProductCodesQuery?.data, (each) => ({
      key: each,
      value: each
    }));
    const productMetadata = getProductMetadata({
      id: product?.id,
      productCode: product?.productCode,
      codeOptions,
      entityDef: productEntityDefQuery.data,
      onFamilyChange: undefined,
      showCheckbox: false
    });

    // Combine metadata, ensuring name, productCode, and productType are included
    const allowedFields = [
      'name',
      'productCode',
      'model',
      'productType',
      'currencyId',
      'hasPricing',
      'listPrice',
      'priceMethod',
      'priceType',
      'sellingFrequency',
      'priceUOMId'
    ];

    setMetadata({
      product: productMetadata.filter((item) => allowedFields.includes(item.name as string)),
      priceListItem: PLIMetadata.filter((item) => allowedFields.includes(item.name as string))
    });
  };

  const handleValuesChange = (changedValues: any) => {
    if ('productType' in changedValues) {
      form.setFieldsValue({ productType: 'Feature' });
    }
    if ('priceMethod' in changedValues) {
      const priceMethod = changedValues.priceMethod;
      const priceTypeVal = priceMethod === 'oneTime' ? 'oneTime' : null;
      const sellingFrqVal = priceMethod === 'oneTime' ? 'oneTime' : null;
      form.setFieldsValue({
        priceType: priceTypeVal,
        sellingFrequency: sellingFrqVal
      });
    }
  };

  const handleSubmit = async () => {
    try {
      await form.validateFields();
      const formValues = form.getFieldsValue();

      // Prepare payload for /products endpoint
      const productCodeValue = Array.isArray(formValues.productCode)
        ? formValues.productCode[0]
        : formValues.productCode;
      const productPayload = {
        pathName: ApiPathNames.Setup.products,
        payload: {
          ...(product?.id && { id: product.id }),
          name: formValues.name,
          productCode: productCodeValue,
          productType: 'Feature',
          model: formValues.model || ProductModelType.Subscription,
          currencyId: formValues.currencyId,
          hasPricing: formValues.hasPricing,
          listPrice: formValues.hasPricing ? formValues.listPrice : undefined,
          priceMethod: formValues.hasPricing ? formValues.priceMethod : undefined,
          priceType: formValues.hasPricing ? formValues.priceType : undefined,
          sellingFrequency: formValues.hasPricing ? formValues.sellingFrequency : undefined,
          priceUOMId: formValues.hasPricing ? formValues.priceUOMId : undefined
        }
      };

      // Call /products endpoint
      const productResponse: any = await saveSetupObject({
        payload: productPayload,
        pathName: ApiPathNames.Setup.products
      });
      //   console.log('Product response:', JSON.stringify(productResponse, null, 2));
      // console.log('Product saved successfully:', productResponse);
      const saveProductSuccess = dispatchResponseMessage({ response: productResponse, entity: 'Product' });
      if (!saveProductSuccess) return;
      const savedProduct: IProduct = productResponse?.data.data;

      // Validate priceUOMId
      const uom = allUoMsQuery.data?.find((uom: any) => uom.id === formValues.priceUOMId);

      // Derive priceUOMName
      const priceUOMName = uom?.name || 'Day';

      // Map priceMethod and priceType
      const priceMethod = formValues.priceMethod === 'evergreen' ? 'recurring' : formValues.priceMethod;
      const priceType = formValues.priceMethod === 'evergreen' ? 'recurring' : formValues.priceType || priceMethod;

      // Prepare payload for /price-list-items endpoint
      const priceListItemPayload = {
        ...pli,
        productId: savedProduct.id,
        model: formValues.model || ProductModelType.Subscription,
        productType: 'feature',
        currencyId: formValues.currencyId,
        hasPricing: formValues.hasPricing,
        listPrice: Number(formValues.listPrice),
        priceMethod,
        priceType,
        sellingFrequency: formValues.sellingFrequency || 'monthly',
        priceUOMId: formValues.priceUOMId,
        defaultQuantity: 1,
        priceUOMName,
        productName: formValues.name,
        parentProductId: null,
        tags: [],
        kvTags: []
      };

      // Call /price-list-items endpoint
      //   console.log('Price list item payload:', JSON.stringify(priceListItemPayload, null, 2));
      const response: any = await saveSetupObject({
        pathName: ApiPathNames.Setup.priceListItem,
        payload: [priceListItemPayload]
      });

      const savePLISuccess = dispatchResponseMessage({ response, entity: 'Price List Item' });
      if (!savePLISuccess) return;
      const savedPriceListItem: IPriceListItem = response.data.data[0];
      //   console.log('Price list item response:', JSON.stringify(response, null, 2));
      // console.log('Price list item saved successfully:', response);

      // Prepare payload for /add-to-bag endpoint

      // Call /add-to-bag endpoint
      //   console.log('Add to bag payload:', JSON.stringify(addToBagPayload, null, 2));
      await addProdsToBag([
        {
          product: { ...savedProduct, mainParentId: parent?.id, parentProductId: parent?.id },
          priceListItem: savedPriceListItem
        }
      ]);

      handleClose();
    } catch (error: any) {
      console.error('Form submission failed:', JSON.stringify(error, null, 2));
      const errorMessage =
        error?.data?.message || error?.message || 'Failed to save product, price list item, or add to bag';
      message.error(errorMessage);
    }
  };

  const handleClose = () => {
    form.resetFields();
    initialLoadRef.current = true;
    onClose();
  };

  return (
    <Modal
      open
      maskClosable={false}
      width={1050}
      title={generateModalTitle(title)}
      onCancel={handleClose}
      okText="Save"
      okButtonProps={{ onClick: form.submit, loading: saving }}
    >
      <div style={{ height: 'calc(100vh - 190px - 40px)', overflow: 'auto' }}>
        {allCurrenciesQuery.isFetching ||
        allUoMsQuery.isFetching ||
        selectOptionsQuery.isFetching ||
        pricingEntityDefQuery.isFetching ||
        productEntityDefQuery.isFetching ? (
          <Loading />
        ) : (
          <AntForm form={form} layout="vertical" onValuesChange={handleValuesChange} onFinish={handleSubmit}>
            <Flex vertical gap={12}>
              <CollapseBox title="Product" titleLevel={5}>
                <FormItemsRenderer fields={metadata.product} />
              </CollapseBox>
              <CollapseBox title="Pricing" titleLevel={5}>
                <FormItemsRenderer fields={metadata.priceListItem} />
              </CollapseBox>
            </Flex>
          </AntForm>
        )}
      </div>
    </Modal>
  );
};

export default FeatureXModalForm;
