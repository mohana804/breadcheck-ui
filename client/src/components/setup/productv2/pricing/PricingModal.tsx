import React, { useState } from 'react';

import { Form, message } from 'antd';
import { find, has, isEmpty } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { Collapse, Modal, ModalProps } from '@/components/common2';
import { convertDatesToFormValues, convertDatesToPayloadValues } from '@/components/common2/form/util';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetAllCrmObjectsQuery,
  useGetCatalogObjectApiQuery,
  useGetMetabenchApiQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IPriceListItem, IPriceProfile, ProductType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

import PricingCostProfile, { PricingCostProfileRef } from '../costProfile/PricingCostProfile';
import { isProductType } from '../helper';
import { getPricingInformationMetadata, getPricingOtherMetadata, getPricingPriceMetadata } from '../metadata/pricing';
import { Product } from '../type/product.type';

export type PricingModalProps = ModalProps & {
  product: Product;
  initialValues?: Partial<IPriceListItem>;
  fixedProductType?: ProductType;
  fixedParentProductId?: string;
  onClose: () => void;
  // eslint-disable-next-line no-unused-vars
  onSavePriceListItemSuccess?: (params: {
    productTemplate?: IGroupTemplate;
    priceListItem: IPriceListItem;
    costProfileProductsId: string[];
  }) => void;
};

const PricingModal: React.FC<PricingModalProps> = ({
  product,
  initialValues,
  fixedProductType,
  fixedParentProductId,
  onClose,
  onSavePriceListItemSuccess,
  ...modalProps
}) => {
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const costProfileRef = React.useRef<PricingCostProfileRef>(null);
  const [pricingForm] = Form.useForm();
  // console.log('PricingModal initialValues', initialValues);

  // STATES
  const accountId = Form.useWatch('accountId', pricingForm);
  const hasPricing = Form.useWatch('hasPricing', pricingForm);
  const productType = Form.useWatch('productType', pricingForm);
  const priceMethod = Form.useWatch('priceMethod', pricingForm);
  const transactionUnit = Form.useWatch('transactionUnit', pricingForm);
  const [savingPriceListItem, setSavingPriceListItem] = React.useState(false);
  const [catalogOptions, setCatalogOptions] = useState<{ id: string; name: string }[]>([]);

  // QUERIES - MUTATIONs
  const allCurrenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=priceListItem`
  });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${accountId}` },
    { skip: !accountId }
  );
  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const allFXTemplatesQuery = useGetSetupObjectQuery(
    { pathName: ApiPathNames.Setup.groupTemplate_by_type_fx },
    { refetchOnMountOrArgChange: true }
  );
  const allAgentXTemplatesQuery = useGetSetupObjectQuery(
    { pathName: ApiPathNames.Setup.groupTemplate_by_type_agentX },
    { refetchOnMountOrArgChange: true }
  );
  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${initialValues?.productId}` },
    { skip: !initialValues?.productId }
  );
  const productTemplate = templatesByProductIdQuery.data?.[0];

  const groupAssocByFOTemplateId = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_childId}/${productTemplate?.id}` },
    { skip: !productTemplate || productTemplate.type === ProductType.FeatureOffering }
  );
  const groupAssocByParentAndChildTemplateId = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupAssociation_associations_by_parent_and_child_template_id}/${groupAssocByFOTemplateId.data?.[0]?.parentId}?childId=${groupAssocByFOTemplateId.data?.[0]?.childId}`
    },
    { skip: !groupAssocByFOTemplateId.data, refetchOnMountOrArgChange: true }
  );
  const groupAssocByAgentOfferingTemplateId = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_childId}/${productTemplate?.id}` },
    { skip: !productTemplate || productTemplate.type === ProductType.AgentOffering }
  );
  const groupAssocByParentAndChildAgentOfferingTemplateId = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupAssociation_associations_by_parent_and_child_template_id}/${groupAssocByAgentOfferingTemplateId.data?.[0]?.parentId}?childId=${groupAssocByAgentOfferingTemplateId.data?.[0]?.childId}`
    },
    { skip: !groupAssocByAgentOfferingTemplateId.data, refetchOnMountOrArgChange: true }
  );
  const catalogProdByPliIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Catalog.catalog_products_by_pliId}/${initialValues?.id}` },
    { skip: !initialValues?.id }
  );
  const [postSetupObject] = usePostSetupObjectMutation();
  const [upsertSetupObject] = useUpsertSetupObjectMutation();

  // Memoized metadata that only recalculates when transactionUnit changes
  const informationMetadata = React.useMemo(() => {
    return getPricingInformationMetadata({
      accounts: allAccountsQuery.data?.data ?? [],
      agentXs: allAgentXTemplatesQuery.data ?? [],
      catalogs: catalogOptions,
      featureXs: allFXTemplatesQuery.data ?? [],
      currencies: allCurrenciesQuery.data ?? [],
      productType,
      selectionOptions: selectOptionsQuery.data ?? {},
      disableProductType: !!fixedProductType,
      disableParentProductTemplateId: !!fixedParentProductId,
      transactionUnit // Pass transactionUnit for conditional rendering
    });
  }, [
    allAccountsQuery.data?.data,
    allAgentXTemplatesQuery.data,
    catalogOptions,
    allFXTemplatesQuery.data,
    allCurrenciesQuery.data,
    productType,
    selectOptionsQuery.data,
    fixedProductType,
    fixedParentProductId,
    transactionUnit // Only depend on transactionUnit to prevent unnecessary re-renders
  ]);

  React.useEffect(() => {
    if (allCategoriesByAccountIdQuery.isSuccess && allCategoriesByAccountIdQuery.data) {
      const catalogs = allCategoriesByAccountIdQuery.data.map((each: any) => ({
        id: each.catalogId,
        name: each.catalogName
      }));
      setCatalogOptions(catalogs);
    }
  }, [allCategoriesByAccountIdQuery]);

  // EFFECTS
  React.useEffect(() => {
    if (initialValues && selectOptionsQuery.isSuccess && allCurrenciesQuery.isSuccess) {
      const formatInitialValues = convertDatesToFormValues(initialValues);
      pricingForm.setFieldsValue(formatInitialValues);
    }
  }, [initialValues, pricingForm, selectOptionsQuery, allCurrenciesQuery]);

  React.useEffect(() => {
    if (fixedProductType && selectOptionsQuery.isSuccess && allCurrenciesQuery.isSuccess) {
      pricingForm.setFieldValue('productType', fixedProductType);
    }
  }, [fixedProductType, pricingForm, selectOptionsQuery, allCurrenciesQuery]);

  React.useEffect(() => {
    if (
      fixedParentProductId &&
      selectOptionsQuery.isSuccess &&
      allCurrenciesQuery.isSuccess &&
      productType &&
      allFXTemplatesQuery.isSuccess &&
      allAgentXTemplatesQuery.isSuccess
    ) {
      const fixedTemplate = find(
        isProductType(productType, ProductType.FeatureOffering)
          ? allFXTemplatesQuery.data
          : allAgentXTemplatesQuery.data,
        (template) => template.productId === fixedParentProductId
      );
      pricingForm.setFieldValue('parentProductTemplateId', fixedTemplate?.id);
    }
  }, [
    pricingForm,
    productType,
    selectOptionsQuery,
    allCurrenciesQuery,
    allFXTemplatesQuery,
    fixedParentProductId,
    allAgentXTemplatesQuery
  ]);

  // METHODS
  const getOrgCatalog = async () => {
    const orgPriceBookResponse: any = await postSetupObject({
      pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=1`,
      payload: { name: 'Organization' }
    });
    return orgPriceBookResponse.data?.content?.[0];
  };

  const onSavePriceListItem = async (formValues: Record<string, any>) => {
    setSavingPriceListItem(true);
    const productType = formValues.productType;
    const isAgentX = isProductType(productType, ProductType.AgentX);
    const isBundle = isProductType(productType, ProductType.Bundle);
    const isFeatureX = isProductType(productType, ProductType.FeatureX);
    const isStandalone = isProductType(productType, ProductType.Standalone);
    const isAgentOffering = isProductType(productType, ProductType.AgentOffering);
    const isFeatureOffering = isProductType(productType, ProductType.FeatureOffering);
    try {
      const priceUoMName = find(allUoMsQuery.data, (uom) => uom.id === formValues.priceUoMId)?.name;
      const parentProductId = find(
        isFeatureOffering ? allFXTemplatesQuery.data : allAgentXTemplatesQuery.data,
        (template) => template.id === formValues.parentProductTemplateId
      )?.productId;

      let payload: Record<string, any> = {
        ...initialValues,
        ...formValues,
        priceUoMName,
        productId: product.id,
        productName: product.name,
        parentProductId,
        defaultQuantity: initialValues?.defaultQuantity ?? 1
      };

      payload = convertDatesToPayloadValues(payload);

      if (isAgentX && costProfileRef.current) {
        const costProfile: IPriceProfile = costProfileRef.current.getSelectedProfile();
        const costProfileSelectedProducts = costProfileRef.current.getSelectedProductsId();
        if (costProfile && !isEmpty(costProfileSelectedProducts)) {
          payload.costProfileId = costProfile.id;
          payload.costProfileName = costProfile.name;
        }
      }

      const pliResponse: any = await upsertSetupObject({
        model: formValues?.model,
        pathName: ApiPathNames.Setup.priceListItem,
        payload: [payload]
      });
      const upsertPLISuccess = dispatchResponseMessage({
        entity: 'Price List Item',
        response: pliResponse
      });
      if (!upsertPLISuccess) return;
      const savedPLI: IPriceListItem = pliResponse?.data?.data[0];

      // Create template for product
      const isTemplateProduct = isBundle || isFeatureX || isFeatureOffering || isAgentX || isAgentOffering;
      if (isTemplateProduct) {
        let template = find(templatesByProductIdQuery.data, (template) => template.type === productType);
        if (!template) {
          const productTemplateResp: any = await postSetupObject({
            pathName: ApiPathNames.Setup.groupTemplate,
            payload: [{ name: product.name, type: savedPLI.productType, productId: product.id }]
          });

          // FeatureOffering - AgentOffering group-association
          if (
            productTemplateResp.data &&
            ((isFeatureOffering && isEmpty(groupAssocByParentAndChildTemplateId.data)) ||
              (isAgentOffering && isEmpty(groupAssocByParentAndChildAgentOfferingTemplateId.data)))
          ) {
            await postSetupObject({
              pathName: ApiPathNames.Setup.groupAssociation,
              payload: [
                {
                  parentId: formValues.parentProductTemplateId,
                  childId: productTemplateResp.data[0].id,
                  parentObject: isFeatureOffering ? 'FeatureX' : 'AgentX',
                  childObject: isFeatureOffering ? 'FeatureOffering' : 'AgentOffering'
                }
              ]
            });
          }
          template = productTemplateResp.data[0];
        }

        onSavePriceListItemSuccess?.({
          productTemplate: template,
          priceListItem: savedPLI,
          costProfileProductsId: costProfileRef.current!.getSelectedProductsId()
        });
      } else {
        onSavePriceListItemSuccess?.({
          priceListItem: savedPLI,
          costProfileProductsId: costProfileRef.current!.getSelectedProductsId()
        });
      }

      // add Product into Catalog
      const isCatalogProduct =
        isFeatureX || isFeatureOffering || isBundle || isStandalone || isAgentX || isAgentOffering;
      if (isCatalogProduct) {
        let _catalog = null;
        const foundCatalog: any =
          formValues.priceBookId &&
          find(allCategoriesByAccountIdQuery.data, (e) => e.catalogId == formValues.priceBookId);
        if (foundCatalog) {
          _catalog = { id: foundCatalog.catalogId, name: foundCatalog.catalogName };
        } else {
          _catalog = await getOrgCatalog();
        }
        const payload = [
          {
            ...catalogProdByPliIdQuery.data,
            name: savedPLI.productName,
            catalogId: _catalog?.id,
            categoryId: formValues.categoryId,
            catalogName: _catalog?.name,
            priceListItemId: savedPLI.id
          }
        ];
        await postSetupObject({ pathName: ApiPathNames.Catalog.catalog_products, payload });
      }
      onClose();
    } catch (error) {
      message.error(`System error: check log`);
      console.log({ error });
    }
    setSavingPriceListItem(false);
  };

  const onValuesChange = (changedValues: Record<string, any>) => {
    if (has(changedValues, 'priceMethod')) {
      const priceMethod = changedValues?.priceMethod;
      const priceTypeVal = priceMethod === 'oneTime' ? 'oneTime' : null;
      const sellingFrqVal = priceMethod === 'oneTime' ? 'oneTime' : null;

      pricingForm.setFieldsValue({
        priceType: priceTypeVal,
        sellingFrequency: sellingFrqVal
      });
    }
  };

  const modalTitle =
    initialValues && initialValues.id ? ['Pricing', `Edit ${initialValues.name}`] : ['Pricing Creation'];
  const objectSettings = find(
    objectSettingsQuery.data,
    (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'priceListItem'
  )?.createFields;
  return (
    <Modal
      open
      title={modalTitle}
      onCancel={onClose}
      okButtonProps={{
        children: 'Save',
        onClick: pricingForm.submit,
        loading: savingPriceListItem
      }}
      {...modalProps}
    >
      <Form
        form={pricingForm}
        layout="vertical"
        className="[&>*]:mb-4"
        onFinish={onSavePriceListItem}
        {...{ onValuesChange }}
      >
        {/* INFORMATION */}
        <Collapse title="Information" tokenColorKey="blue-7">
          <FormItemsRenderer fields={informationMetadata} {...{ objectSettings }} />
        </Collapse>

        {/* PRICING */}
        <Collapse title="Pricing" tokenColorKey="gold7">
          <FormItemsRenderer
            fields={getPricingPriceMetadata({
              priceUoMs: allUoMsQuery.data ?? [],
              hasPricing,
              priceMethod,
              selectionOptions: selectOptionsQuery.data ?? {}
            })}
            {...{ objectSettings }}
          />
        </Collapse>

        {/* COST PROFILE */}
        <Collapse title="Cost Profile" tokenColorKey="cyan8">
          <PricingCostProfile ref={costProfileRef} product={product} />
        </Collapse>

        {/* OTHERs */}
        <Collapse title="Others" tokenColorKey="green7">
          <FormItemsRenderer
            fields={getPricingOtherMetadata({ selectionOptions: selectOptionsQuery.data ?? {} })}
            {...{ objectSettings }}
          />
        </Collapse>
      </Form>
    </Modal>
  );
};

export default PricingModal;
