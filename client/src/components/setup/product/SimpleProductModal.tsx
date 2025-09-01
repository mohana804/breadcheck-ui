/* eslint-disable no-unused-vars */
import React from 'react';

import { Form, ModalProps } from 'antd';
import { find, isEmpty, pick } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import Modal from '@/components/custom/Modal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllMetabenchObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { ICatalog } from '@/types/catalog';
import { IPriceProduct, ProductModelType, ProductType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

import { isProductType } from '../productv2/helper';
import { getSimpleProductMetadata } from './metadata/simpleProduct.metadata';

export type SimpleProductModalProps = ModalProps & {
  data?: IPriceProduct;
  productTypes?: { selectValue: string; displayName: string }[];
  initialValues?: Record<string, any>;
  onSaveSuccess?: (params: IPriceProduct & { groupTemplate?: IGroupTemplate }) => void; // eslint-disable-line
};
export const SimpleProductModal: React.FC<SimpleProductModalProps> = ({
  data,
  productTypes,
  initialValues,
  onSaveSuccess,
  ...modalProps
}) => {
  const [productForm] = Form.useForm();
  // STATES
  const model = Form.useWatch('model', productForm);
  const productCode = Form.useWatch('productCode', productForm);
  const [orgCatalog, setOrgCatalog] = React.useState<ICatalog>();

  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const currenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const productCodesQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.productCode },
    { refetchOnMountOrArgChange: true }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${data?.product.id}` },
    { skip: !data }
  );
  const [saveSetupObject, { isLoading: saving }] = useUpsertSetupObjectMutation();
  const [postSetupObject] = usePostSetupObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    (async () => {
      const orgPriceBookResponse: any = await postSetupObject({
        pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=1`,
        payload: { name: 'Organization' }
      });
      const orgCatalog = orgPriceBookResponse.data?.content?.[0];
      setOrgCatalog(orgCatalog);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (initialValues) {
      productForm.setFieldsValue(initialValues);
    }
  }, [productForm, initialValues]);

  React.useEffect(() => {
    if (data)
      productForm.setFieldsValue({
        ...data.priceListItem,
        ...data.product,
        productCode: [data.product.productCode]
      });
  }, [productForm, data]);

  React.useEffect(() => {
    productForm.setFieldValue('sellingFrequency', model === ProductModelType.Consumption ? 'oneTime' : null);
  }, [productForm, model]);

  // METHODS
  const onSave = async (e: React.MouseEvent<HTMLButtonElement>) => {
    await productForm.validateFields();
    const values = productForm.getFieldsValue();

    // Product
    const productFields = ['name', 'hasattributes', 'productCode'];
    const productValues = pick(values, productFields);
    const productRes = await saveSetupObject({
      pathName: ApiPathNames.Setup.products,
      payload: { ...data?.product, ...productValues, productCode: productValues.productCode[0] }
    }).unwrap();
    const saveProductSuccess = dispatchResponseMessage({ response: productRes, entity: 'Product' });
    if (!saveProductSuccess) return;
    const savedProduct = productRes.data;

    // PriceListItem
    const priceListItemFields = [
      'model',
      'listPrice',
      'hasPricing',
      'currencyId',
      'priceUOMId',
      'productType',
      'sellingFrequency',
      'rateMatrixEnabled'
    ];
    const priceListItemValues = pick(values, priceListItemFields);
    const foundPriceUOM = find(uomsQuery.data, (e) => e?.id === values.priceUOMId);
    const PLIRes = await saveSetupObject({
      pathName: ApiPathNames.Setup.priceListItem,
      payload: [
        {
          ...data?.priceListItem,
          ...priceListItemValues,
          productName: savedProduct.name,
          priceUOMName: foundPriceUOM?.name,
          defaultQuantity: 1
        }
      ]
    }).unwrap();
    const savePLISuccess = dispatchResponseMessage({ response: PLIRes, entity: 'Price List Item' });
    if (!savePLISuccess) return;
    const savedPLI = PLIRes.data[0];

    const isAgentX = isProductType(savedPLI.productType, ProductType.AgentX);
    const isFeatureX = isProductType(savedPLI.productType, ProductType.FeatureX);
    const isAgentOffering = isProductType(savedPLI.productType, ProductType.AgentOffering);
    const isFeatureOffering = isProductType(savedPLI.productType, ProductType.FeatureOffering);
    const isStandalone = isProductType(savedPLI.productType, ProductType.Standalone);

    if (
      (isFeatureX || isFeatureOffering || isStandalone || isAgentX || isAgentOffering) &&
      orgCatalog &&
      isEmpty(templatesByProductIdQuery.data)
    ) {
      // Upsert Catalog Product record
      const payload = [
        {
          name: savedProduct.name,
          catalogId: orgCatalog.id,
          catalogName: orgCatalog.name,
          priceListItemId: savedPLI.id
        }
      ];
      await postSetupObject({ pathName: ApiPathNames.Catalog.catalog_products, payload });
    }

    if (isFeatureX || isFeatureOffering || isAgentX || isAgentOffering) {
      // Upsert Product group-template record for current type
      const productTemplate = templatesByProductIdQuery.data?.[0];
      const productTemplateResp: any = await postSetupObject({
        pathName: ApiPathNames.Setup.groupTemplate,
        payload: [
          {
            ...productTemplate,
            name: savedProduct.name,
            type: savedPLI.productType,
            productId: savedPLI.productId
          }
        ]
      });

      await onSaveSuccess?.({
        product: savedProduct,
        priceListItem: savedPLI,
        groupTemplate: productTemplateResp.data[0]
      });
      modalProps.onCancel?.(e);
      return;
    }

    onSaveSuccess?.({ product: savedProduct, priceListItem: savedPLI });
    modalProps.onCancel?.(e);
  };

  return (
    <Modal
      open
      width={600}
      title="Product"
      okText="Save"
      okButtonProps={{ loading: saving, onClick: onSave }}
      {...modalProps}
    >
      <Form form={productForm}>
        <FormItemsRenderer
          // fields={getSimpleProductMetadata({
          //   uoms: uomsQuery.data ?? [],
          //   model,
          //   currencies: currenciesQuery.data ?? [],
          //   productCode,
          //   productTypes,
          //   productCodes: productCodesQuery.data ?? [],
          //   selectionOptions: selectOptionsQuery.data ?? {}
          // })}
          fields={[]}
        />
      </Form>
    </Modal>
  );
};
