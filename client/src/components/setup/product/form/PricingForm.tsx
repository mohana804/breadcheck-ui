'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm, Flex, notification } from 'antd';
import dayjs from 'dayjs';
import { each, filter, find, has, includes, isEmpty, map, omit, orderBy } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import Loading from '@/components/common/loading/Loading';
import { getPriceListItemSubsMetadata } from '@/components/common/metadata/setup';
import StepButtons from '@/components/common/StepButtons';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetAllCrmObjectsQuery,
  useGetCatalogObjectApiQuery,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import priceListItemAPI from '@/redux/actions/setup/priceListItemAPI';
import setupAPI from '@/redux/actions/setupAPI';
import { crm_types } from '@/types/api';
import { ICatalog } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { IFieldDefinition } from '@/types/metabench/metabench';
import { Mode } from '@/types/modal';
import { IPriceListItem } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct, ProductModelType, ProductType } from '@/types/setup/product';
import { mapFormTags, mapKvTags, mapToFormKvTags } from '@/utils/tag';

type Props = {
  mode: Mode;
  featureGroup?: any;
  productTemplate?: IGroupTemplate;
  pli?: IPriceListItem;
  hideBtns?: boolean;
  product?: IProduct;
  onBack?: () => any;
  onCancel: () => any;
  onSubmitSuccess?: (values: any) => any; // eslint-disable-line
  onUpsertTemplateSuccess?: (template: IGroupTemplate) => any; // eslint-disable-line
};

const dateFields: string[] = ['startDate', 'endDate'];

const PricingForm: React.FC<Props> = ({
  featureGroup,
  pli,
  product,
  hideBtns,
  productTemplate,
  onBack,
  onCancel,
  onSubmitSuccess,
  onUpsertTemplateSuccess
}) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const [api, contextHolder] = notification.useNotification();

  const [pricingForm] = AntForm.useForm();
  const currentKVTags = AntForm.useWatch('kvTags', pricingForm);
  const currentPriceMethod = AntForm.useWatch('priceMethod', pricingForm);
  const currentPriceUOM = AntForm.useWatch('priceUOM', pricingForm);
  const currentProductType = AntForm.useWatch('productType', pricingForm);
  const currentFXTemplateId = AntForm.useWatch('featureXId', pricingForm);
  const currentAgentXTemplateId = AntForm.useWatch('agentXId', pricingForm);
  const currentCategoryId = AntForm.useWatch('categoryId', pricingForm);
  const currentAccountId = AntForm.useWatch('accountId', pricingForm);
  const currentHasPricing = AntForm.useWatch('hasPricing', pricingForm);
  const currentModel = AntForm.useWatch('model', pricingForm);

  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=priceListItem`
  });

  // eslint-disable-next-line no-unused-vars
  const [openedModal, setOpenedModal] = useState<'rate-card'>();
  const [pricingFormItems, setPricingFormItems] = useState<IMetadata[]>([]);
  const [orgCatalog, setOrgCatalog] = useState<ICatalog>();

  const allCurrenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const pricingEntityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.priceListItem,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  // fetch all templates of type FeatureX
  const allFXTemplatesQuery = useGetSetupObjectQuery(
    { pathName: ApiPathNames.Setup.groupTemplate_by_type_fx },
    { refetchOnMountOrArgChange: true }
  );
  const allAgentXTemplatesQuery = useGetSetupObjectQuery(
    { pathName: ApiPathNames.Setup.groupTemplate_by_type_agentX },
    { refetchOnMountOrArgChange: true }
  );
  // fetch FX-FG group-assc by FX templatyeId
  const ftrGrpAssocsByFeatureXTemplateIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${currentFXTemplateId}` },
    { skip: !currentFXTemplateId }
  );
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  // const allPriceBooksQuery = useGetSetupObjectQuery(
  //   { pathName: ApiPathNames.Setup.priceBook}
  // );
  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${currentAccountId}` },
    { skip: !currentAccountId }
  );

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
  const allCostProfilesQuery = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.priceProfiles_by_type}?type=cost`
  });

  const [filterOrgCatalog, { isLoading: loadingOrgCatalog }] = usePostSetupObjectMutation();
  const allCategoriesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.category });
  const allTagsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.tag });
  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${product?.id}` },
    { skip: !product?.id }
  );
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const catalogProdByPliIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Catalog.catalog_products_by_pliId}/${pli?.id}` },
    { skip: !pli?.id }
  );

  const [upsertPLI, { isLoading: upsertingPli }] = useUpsertSetupObjectMutation();
  const [upsertGroupTemplate, { isLoading: upsertingGroupTemplate }] = usePostSetupObjectMutation();
  const [upsertCatalogProducts, { isLoading: upsertingCatalog }] = usePostSetupObjectMutation();
  const [postSetupObject] = usePostSetupObjectMutation();

  useEffect(() => {
    (async () => {
      const orgPriceBookResponse: any = await filterOrgCatalog({
        pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=1`,
        payload: { name: 'Organization' }
      });
      const orgCatalog = orgPriceBookResponse.data?.content?.[0];
      setOrgCatalog(orgCatalog);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (pricingEntityDefQuery.isSuccess) {
      const tagOptions = allTagsQuery.data;
      const kvKeyOptions = allKvTagsQuery.data?.content;
      const kvValuesOptions: any = {};
      each(kvKeyOptions, (option) => {
        kvValuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });
      const currencyOptions = allCurrenciesQuery?.data;
      const ftrXOptions = allFXTemplatesQuery.data;
      const categoryOptions = allCategoriesQuery.data;
      const catalogOptions = map(allCategoriesByAccountIdQuery.data, (each) => ({
        id: each.catalogId,
        name: each.catalogName
      }));
      const accountOptions = allAccountsQuery.data?.data;

      const metadata = getPriceListItemSubsMetadata({
        categoryOptions,
        currencyOptions,
        currentModel,
        currentHasPricing,
        currentPriceMethod,
        currentProductType,
        ftrXOptions,
        kvKeyOptions,
        kvValuesOptions,
        agentXOptions: allAgentXTemplatesQuery.data,
        entityDef: pricingEntityDefQuery?.data,
        pliId: pli?.id,
        productType: pli?.productType ?? templatesByProductIdQuery?.data?.[0]?.type,
        selectionMap: selectOptionsQuery?.data,
        priceUoMOptions: allUoMsQuery.data,
        tagOptions,
        accountOptions,
        catalogOptions,
        costProfileOptions: allCostProfilesQuery.data
      });
      let editFields: IMetadata[] = [];
      const objectSettings: IFieldDefinition[] = find(
        objectSettingsQuery.data,
        (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'priceListItem'
      )?.createFields;
      if (objectSettings) {
        each(metadata, (item) => {
          const objectSettingItem = objectSettings.find(
            (field) => (item.name as string).toLowerCase() === field.name?.toLowerCase()
          );
          if (objectSettingItem) {
            editFields.push({ ...item, label: objectSettingItem.label });
          } else if (!isEmpty(item.rules)) {
            editFields.push({ ...item, label: item.label });
          }
        });
        editFields = orderBy(editFields, 'sequenceNumber', 'asc');
        // console.log(editFields);
      } else {
        editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
        // console.log(editFields);
      }
      setPricingFormItems(editFields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    allAccountsQuery,
    allCategoriesByAccountIdQuery,
    allCategoriesQuery,
    allCurrenciesQuery,
    pli,
    product,
    currentHasPricing,
    currentProductType,
    currentPriceMethod,
    currentPriceUOM,
    currentKVTags,
    allKvTagsQuery,
    allUoMsQuery,
    selectOptionsQuery,
    pricingEntityDefQuery,
    templatesByProductIdQuery,
    allFXTemplatesQuery,
    allAgentXTemplatesQuery,
    allCostProfilesQuery,
    currentModel
  ]);

  const handleValuesChange = (changedValues: any) => {
    if (has(changedValues, 'productType')) {
      const productType = changedValues?.productType;
      const isFeatureType = includes(
        map([ProductType.FeatureX, ProductType.FeatureOffering, ProductType.Feature], (e) => e.toLowerCase()),
        productType?.toLowerCase()
      );

      const priceMethodVal = isFeatureType ? 'recurring' : 'oneTime';
      const priceTypeVal = isFeatureType ? 'recurring' : 'oneTime';
      const sellingFrqVal = isFeatureType ? 'monthly' : 'oneTime';

      pricingForm.setFieldsValue({
        priceMethod: priceMethodVal,
        priceType: priceTypeVal,
        sellingFrequency: sellingFrqVal
      });
    }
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

  useEffect(() => {
    if (pli) {
      const tags = map(pli?.tags, (e) => e?.name);
      const kvTags = mapToFormKvTags(pli?.kvTags);
      const featureXTemplates = filter(allFXTemplatesQuery.data, (e) => e?.productId === pli.parentProductId);
      const agentXTemplates = filter(allAgentXTemplatesQuery.data, (e) => e?.productId === pli.parentProductId);
      // console.log({pli});
      pricingForm.setFieldsValue({
        ...pli,
        priceBookId: catalogProdByPliIdQuery.data?.catalogId,
        featureXId: featureXTemplates?.[0]?.id,
        agentXId: agentXTemplates?.[0]?.id,
        priceMethod: pli?.priceMethod ? pli?.priceMethod : 'oneTime',
        tags,
        kvTags
      });
      each(dateFields, (field: string) => {
        if (has(pli, field)) {
          pricingForm.setFieldsValue({
            [field]: pli?.[field] ? dayjs(pli?.[field] as number) : dayjs()
          });
        }
      });
    } else {
      pricingForm.setFieldsValue({
        allowManualAdjustments: true,
        defaultQuantity: 1,
        isActive: true,
        minQuantity: 1,
        model: ProductModelType.Subscription,
        productId: product?.id,
        productName: product?.name,
        sellingFrequency: SelectionNames.Setup.Pli.Subs.selling_frequency_one_time
      });
    }
  }, [allFXTemplatesQuery, allAgentXTemplatesQuery, pli, pricingForm, product, catalogProdByPliIdQuery]);

  // const onMatrixChange = (value: any) => {
  //   pricingForm.setFieldValue('rampType', null);
  //   setCurrentMatrix(value.target.checked);
  // };

  const handleSubmit = async () => {
    await pricingForm.validateFields();

    const formValues = pricingForm.getFieldsValue();
    // console.log('formValues: ', formValues);
    const featureXTemplate = find(allFXTemplatesQuery.data, (e) => e?.id === currentFXTemplateId);
    const agentXTemplate = find(allAgentXTemplatesQuery.data, (e) => e?.id === currentAgentXTemplateId);
    const foundPriceUOM = find(allUoMsQuery.data, (e) => e?.id === formValues?.priceUOMId);
    const costProfileName = find(allCostProfilesQuery.data, (e) => e?.id === formValues?.costProfileId)?.name;

    let payload = {
      ...pli,
      ...formValues,
      costProfileName,
      priceUOMName: foundPriceUOM?.name,
      productId: product?.id,
      productName: product?.name,
      parentProductId:
        currentProductType === ProductType.FeatureOffering
          ? featureXTemplate?.productId
          : currentProductType === ProductType.AgentOffering
            ? agentXTemplate?.productId
            : null,
      tags: mapFormTags(allTagsQuery?.data, formValues?.tags),
      kvTags: mapKvTags(allKvTagsQuery?.data?.content, formValues.kvTags)
    };
    // payload.rateMatrixEnabled = formValues?.pricingMode?.length === 1;
    // payload.rampType = formValues?.pricingMode?.length === 2 ? formValues?.pricingMode?.[1] : null;
    payload = omit(payload, ['pricingMode']);

    if (featureGroup) {
      payload.featureGroupId = featureGroup?.id;
      payload.featureGroupName = featureGroup?.name;
      payload.productType = ProductType.FeatureGroup;
    }

    // if (pli?.model === ProductModelType.Subscription) {
    if (
      formValues?.defaultQuantity < formValues?.minQuantity ||
      (formValues?.maxQuantity && formValues?.defaultQuantity > formValues?.maxQuantity)
    ) {
      let description = '';
      if (formValues?.defaultQuantity < formValues?.minQuantity) {
        description = 'Default Quantity cannot be less than minimum Quantity';
      }
      if (formValues?.defaultQuantity > formValues?.maxQuantity) {
        description = 'Default Quantity cannot be more than maximum Quantity';
      }
      api.warning({
        message: 'Quantity error!',
        description,
        placement: 'bottomRight'
      });
      return;
    }
    each(dateFields, (field) => {
      if (payload[field]) {
        payload[field] = Math.floor(new Date(payload[field])?.getTime());
      }
    });
    // console.log('payload: ', payload);

    const response: any = await upsertPLI({
      model: formValues?.model,
      pathName: ApiPathNames.Setup.priceListItem,
      payload: [payload]
    });
    // console.log('response:: ', response);
    const pliRes = response?.data?.data?.[0];
    const upsertPLIsuccess = dispatchResponseMessage({
      entity: 'Price List Item',
      name: pliRes?.name || 'Price List Item',
      response
    });
    if (upsertPLIsuccess) {
      await dispatch(
        priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate(
          { model: formValues?.model, productIds: [product?.id] },
          { forceRefetch: true }
        )
      );

      if (pliRes) {
        const isBundle = pliRes.productType?.toLowerCase() === ProductType.Bundle.toLowerCase();
        const isFeatureX = pliRes.productType?.toLowerCase() === ProductType.FeatureX.toLowerCase();
        const isFeatureOffering = pliRes.productType?.toLowerCase() === ProductType.FeatureOffering.toLowerCase();
        const isAgentX = pliRes.productType?.toLowerCase() === ProductType.AgentX.toLowerCase();
        const isAgentOffering = pliRes.productType?.toLowerCase() === ProductType.AgentOffering.toLowerCase();
        const isStandalone = pliRes.productType?.toLowerCase() === ProductType.Standalone.toLowerCase();
        if (isBundle || isFeatureX || isFeatureOffering || isAgentX || isAgentOffering) {
          // Upsert Product group-template record for current type
          const productTemplate = find(templatesByProductIdQuery.data, (temp) => temp.type === pliRes.productType);
          const productTemplateResp: any = await upsertGroupTemplate({
            pathName: ApiPathNames.Setup.groupTemplate,
            payload: [
              {
                ...productTemplate,
                name: product?.name,
                type: pliRes.productType,
                productId: pliRes.productId
              }
            ]
          });

          // upsert FO-FX association if productType is FO
          if (
            (isFeatureOffering && isEmpty(groupAssocByParentAndChildTemplateId.data)) ||
            (isAgentOffering && isEmpty(groupAssocByParentAndChildAgentOfferingTemplateId.data))
          ) {
            const fxfoAssocResp: any = await postSetupObject({
              pathName: ApiPathNames.Setup.groupAssociation,
              payload: [
                {
                  ...(isFeatureOffering
                    ? groupAssocByParentAndChildTemplateId.data
                    : groupAssocByParentAndChildAgentOfferingTemplateId.data),
                  parentId: isFeatureOffering ? currentFXTemplateId : currentAgentXTemplateId,
                  childId: productTemplateResp.data?.[0].id,
                  parentObject: isFeatureOffering ? 'FeatureX' : 'AgentX',
                  childObject: isFeatureOffering ? 'FeatureOffering' : 'AgentOffering'
                }
              ]
            });
            const fxfoAssocRespSuccess = dispatchResponseMessage({
              entity: isFeatureOffering ? 'FeatureX-Feature Offering' : 'AgentX-Agent Offering',
              response: fxfoAssocResp
            });
            if (fxfoAssocRespSuccess) {
              ftrGrpAssocsByFeatureXTemplateIdQuery.refetch();
            }
          }
          // refetch templates by productId
          await dispatch(
            setupAPI.endpoints.getSetupObject.initiate(
              {
                pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${product?.id}`
              },
              { forceRefetch: true }
            )
          );
          onUpsertTemplateSuccess?.(productTemplateResp.data?.[0]);
        }

        if (isFeatureX || isFeatureOffering || isBundle || isStandalone || isAgentX || isAgentOffering) {
          const catalog: any = formValues.priceBookId
            ? find(allCategoriesByAccountIdQuery.data, (e) => e.catalogId == formValues.priceBookId)
            : orgCatalog;
          // Upsert Catalog Product record
          if (catalog) {
            const payload = [
              {
                ...catalogProdByPliIdQuery.data,
                catalogId: formValues.priceBookId ? catalog?.catalogId : orgCatalog?.id,
                catalogName: formValues.priceBookId ? catalog?.catalogName : orgCatalog?.name,
                categoryId: currentCategoryId,
                priceListItemId: pliRes.id,
                name: product?.name
              }
            ];
            await upsertCatalogProducts({ pathName: ApiPathNames.Catalog.catalog_products, payload });
            await catalogProdByPliIdQuery.refetch();
          }
        }
      }
      onSubmitSuccess?.({ pliData: response?.data });
      onCancel();
    }
  };

  const getFieldsByName = (names: string[]) => filter(pricingFormItems, (item) => includes(names, item.name));
  return (
    <>
      {contextHolder}
      {(allCurrenciesQuery.isFetching ||
        selectOptionsQuery.isFetching ||
        pricingEntityDefQuery.isFetching ||
        allAgentXTemplatesQuery.isFetching ||
        allFXTemplatesQuery.isFetching ||
        allUoMsQuery.isFetching ||
        allKvTagsQuery.isFetching ||
        allTagsQuery.isFetching ||
        templatesByProductIdQuery.isFetching ||
        catalogProdByPliIdQuery.isFetching ||
        groupAssocByParentAndChildTemplateId.isFetching ||
        groupAssocByParentAndChildAgentOfferingTemplateId.isFetching ||
        ftrGrpAssocsByFeatureXTemplateIdQuery.isFetching ||
        upsertingPli ||
        upsertingGroupTemplate ||
        upsertingCatalog) && <Loading />}

      <div style={{ height: `calc(100% - ${hideBtns ? 0 : 48}px)`, overflow: 'hidden auto' }}>
        <AntForm form={pricingForm} layout="vertical" onValuesChange={handleValuesChange}>
          <Flex vertical gap={12} id="pricing-flex-id">
            <CollapseBox title="Info" titleLevel={5} id="info">
              <FormItemsRenderer
                fields={getFieldsByName([
                  'productName',
                  'currencyId',
                  'startDate',
                  'endDate',
                  'model',
                  'productType',
                  'accountId',
                  'priceBookId',
                  'costProfileId',
                  ...(currentProductType === ProductType.FeatureOffering
                    ? ['featureXId']
                    : currentProductType === ProductType.AgentOffering
                      ? ['agentXId']
                      : ['categoryId'])
                ])}
              />
            </CollapseBox>

            <CollapseBox title="Pricing" titleLevel={5} id="pricing">
              <FormItemsRenderer
                fields={getFieldsByName([
                  'hasPricing',
                  'rateMatrixEnabled',
                  'clp',
                  'referencePrice',
                  'metric',
                  'metricFactor',
                  'priceMethod',
                  'priceType',
                  'sellingFrequency',
                  'priceUOMId',
                  'listPrice'
                ])}
              />
            </CollapseBox>

            <CollapseBox title="Cost" titleLevel={5} id="cost">
              <FormItemsRenderer
                fields={getFieldsByName([
                  'cost',
                  'productCosts',
                  'serviceCosts',
                  'reserveForSale',
                  'reserveForCosts',
                  'tradeAndFinanceCosts',
                  'customDutiesAndTax'
                ])}
              />
            </CollapseBox>

            <CollapseBox title="Quantity" titleLevel={5} id="quantity">
              <FormItemsRenderer fields={getFieldsByName(['minQuantity', 'defaultQuantity', 'maxQuantity'])} />
            </CollapseBox>

            <CollapseBox title="Adjustment" titleLevel={5} id="adjustment">
              <FormItemsRenderer
                fields={getFieldsByName([
                  'adjustmentType',
                  'adjustmentValue',
                  'allowManualAdjustments',
                  'bundleRollUp',
                  'priceIncludedInTheBundle',
                  'pricingMode'
                ])}
              />
            </CollapseBox>

            <CollapseBox title="Tags" titleLevel={5} id="tags">
              <FormItemsRenderer fields={getFieldsByName(['tags', 'kvTags'])} />
            </CollapseBox>
          </Flex>
        </AntForm>
      </div>

      {!hideBtns && (
        <div className="mt-3">
          <StepButtons
            onBack={onBack}
            onCancel={onCancel}
            onNext={handleSubmit}
            loading={upsertingPli || upsertingGroupTemplate || loadingOrgCatalog}
            nextText="Save"
          />
        </div>
      )}
    </>
  );
};

export default PricingForm;
