'use client';

import React, { useEffect, useState } from 'react';

import { Form as AntForm, Steps } from 'antd';
import { each, filter, find, findIndex, includes, isEmpty, map, uniqBy } from 'lodash';

import Form from '@/components/common/form/Form';
import Loading from '@/components/common/loading/Loading';
import { getProductAdvancedMetadata, getProductMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import StepButtons from '@/components/common/StepButtons';
import Modal from '@/components/custom/Modal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
// import { mapCustomFieldFormItems } from '@/helpers/common/entity';
import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetAllTagsQuery,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetPriceListItemsByProductIdsQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import setupAPI, {
  useGetAllSetupObjectsQuery,
  useGetSetupObjectQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions/setupAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { ICostComponent, IPriceListItem } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct, ProductType, StepType } from '@/types/setup/product';
import { isKvTagsEmpty, mapFormTags, mapKvTags, mapToFormKvTags } from '@/utils/tag';

import { mapProductPayload } from './form/productFormHelper';
import AttributeStep from './stepper/AttributeStep';
import CostAnalysisStep from './stepper/CostAnalysisStep';
import FeatureStep from './stepper/FeatureStep';
import OptionStep from './stepper/OptionStep';
import PricingStep from './stepper/PricingStep';
import CostProductModal from '../productv2/agentX/CostProductModal';

type Props = {
  pli?: IPriceListItem;
  product: IProduct | null;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onRefetch?: () => any;
  onCallbacks?: (data: any) => any; // eslint-disable-line no-unused-vars
};
type StepMap = { index: number; type: StepType };

const ProductModalForm: React.FC<Props> = ({ ...props }) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const { open, pli, product, mode, onClose, onRefetch, onCallbacks } = props;
  const [title, setTitle] = useState(['Product', 'Creation']);
  const [productData, setProductData] = useState(product);
  const [currentStep, setCurrentStep] = useState(0);
  const [stepItems, setStepItems] = useState<any[]>([]);
  const [stepType, setStepType] = useState(StepType.Information);
  const [stepsCount, setStepsCount] = useState(0);
  const [stepsMap, setStepsMap] = useState<StepMap[]>([]);
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [advancedFormItems, setAdvancedFormItems] = useState<IMetadata[]>([]);
  const [optionGrpTemplate, setOptionGrpTemplate] = useState<IGroupTemplate>();
  const [featureOfferingTemplate, setFeatureOfferingTemplate] = useState<IGroupTemplate>();
  const [agentOfferingTemplate, setAgentOfferingTemplate] = useState<IGroupTemplate>();
  const [featureXTemplate, setFeatureXTemplate] = useState<IGroupTemplate>();
  const [agentXTemplate, setAgentXTemplate] = useState<IGroupTemplate>();
  const [costComponent, setCostComponent] = useState<ICostComponent>();
  const [costProfileSelectedProductsId, setCostProfileSelectedProductsId] = useState<string[]>([]);
  const [priceListItem, setPriceListItem] = useState<IPriceListItem>();

  const [infoForm] = AntForm.useForm();
  // const currentKVTags = AntForm.useWatch('kvTags', infoForm);

  const costCompsByAgentQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.Cost.agent_components_by_agentId}/${productData?.id}` },
    { refetchOnMountOrArgChange: true, skip: !productData }
  );
  const allProductCodesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productCode });
  const allProductFamilyQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productFamily });
  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${productData?.id}` },
    { skip: !product?.id }
  );

  const costComponentsByProdIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.Cost.components_by_productId}/${productData?.id}` },
    { skip: !productData?.id }
  );
  const plisByProdIdQuery = useGetPriceListItemsByProductIdsQuery(
    { productIds: [productData?.id] },
    { skip: !productData }
  );
  // const allTagsQuery = useGetAllTagsQuery();
  // const [upsertGroupTemplate, { isLoading: upsertingGroupTemplate }] = usePostSetupObjectMutation();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.product,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [upsertProduct, { isLoading: upsertingProduct }] = useUpsertSetupObjectMutation();
  const allTagsQuery = useGetAllTagsQuery(true);
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=product`
  });
  const featureOfferingsByFeatureXIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureOffering_by_featureXId}/${product?.id}` },
    { skip: !product || templatesByProductIdQuery.data?.[0].type !== ProductType.FeatureX }
  );

  useEffect(() => {
    setProductData(product);
  }, [product]);

  useEffect(() => {
    setPriceListItem(plisByProdIdQuery.data?.[0]);
  }, [plisByProdIdQuery]);

  useEffect(() => {
    if (templatesByProductIdQuery.isSuccess && product) {
      const _product = { ...product, templates: templatesByProductIdQuery.data };
      // console.log({ template: templatesByProductIdQuery.data });
      setProductData(_product);
      each(templatesByProductIdQuery.data, (e) => {
        const type = e?.type?.toLowerCase();
        // console.log({ type });
        if (type === ProductType.FeatureOffering.toLowerCase()) {
          setFeatureOfferingTemplate(e);
        }
        if (type === ProductType.AgentOffering.toLowerCase()) {
          setAgentOfferingTemplate(e);
        }
        if (type === ProductType.FeatureX.toLowerCase()) {
          setFeatureXTemplate(e);
        }
        if (type === ProductType.AgentX.toLowerCase()) {
          setAgentXTemplate(e);
        }
        if (type === ProductType.Bundle.toLowerCase()) {
          setOptionGrpTemplate(e);
        }
      });
    }
  }, [product, templatesByProductIdQuery]);

  useEffect(() => {
    const prodInfo = productData ?? product;
    const items: any[] = getItems(prodInfo);
    // If costComponent is not empty, rename the Pricing step to "Cost"
    if (!isEmpty(costComponent)) {
      items.forEach((item) => {
        if (item.title === StepType.Pricing) {
          item.title = StepType.Cost;
        }
      });
    }
    setStepItems(items);
    setStepsCount(items?.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productData, formItems, product, costComponent]);

  useEffect(() => {
    if (entityDefQuery.isSuccess && stepType === StepType.Information) {
      const codeOptions = map(allProductCodesQuery?.data, (each) => {
        return { key: each, value: each };
      });

      const familyOptions = uniqBy(allProductFamilyQuery?.data, 'name');
      const tagOptions = allTagsQuery.data;
      const kvTagOptions = allKvTagsQuery?.data?.content;
      const valuesOptions: any = {};
      each(kvTagOptions, (option) => {
        valuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });

      // if (currentKVTags?.customValues !== undefined) {
      //   const filteredCustomValues = currentKVTags?.customValues?.filter((value: any) =>
      //     valuesOptions?.some((option) => option.id === value)
      //   );
      //   infoForm.setFieldValue('kvTags', { ...currentKVTags, customValues: filteredCustomValues });
      // }
      // console.log({ productData });
      const prodInfo = productData ?? product;
      const tags = map(prodInfo?.tags, (e) => e?.name);
      const kvTags = !isKvTagsEmpty(infoForm.getFieldValue('kvTags'))
        ? infoForm.getFieldValue('kvTags')
        : mapToFormKvTags(prodInfo?.kvTags);

      infoForm.setFieldsValue({
        ...prodInfo,
        autoUpdateQuantity: prodInfo?.autoUpdateQuantity === 'true' ? true : false,
        isActive: prodInfo?.isActive !== undefined ? prodInfo?.isActive : true,
        kvTags, // Set kvTags not setting here: Don't remove this line
        // type: prodInfo?.type ?? prodInfo?.template?.type ?? SelectionNames.Setup.Product.type_x_value,
        tags
      });

      setTimeout(() => {
        // Set kvTags after form is initialized to avoid
        infoForm.setFieldValue('kvTags', kvTags);
      }, 0);

      const metadata = getProductMetadata({
        id: productData?.id,
        productCode: productData?.productCode,
        tagOptions,
        kvTagOptions,
        valuesOptions,
        codeOptions,
        familyOptions,
        entityDef: entityDefQuery?.data,
        ownerOptions: [],
        selectionMap: selectOptionsQuery?.data
      });
      const editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      // const customFlds = filter(entityDefQuery?.data?.fieldDefinitions, (item) => item.fieldType === FieldTypes.custom);
      // const _customFlds = mapCustomFieldFormItems(customFlds);
      // setFormItems([...editFields, ...(_customFlds ?? [])]);
      setFormItems(editFields);

      const metadataAdvanced = getProductAdvancedMetadata({
        entityDef: entityDefQuery?.data
      });
      setAdvancedFormItems([...metadataAdvanced]);
    }
    if (mode === Mode.Create) {
      infoForm.setFieldValue('kvTags', [{ customKey: [], customValues: [] }]);
      infoForm.setFieldValue('status', 'InPreparation');
    }
    // eslint-disable-next-line
  }, [
    productData,
    allTagsQuery,
    entityDefQuery,
    selectOptionsQuery,
    allProductCodesQuery,
    allProductFamilyQuery,
    allKvTagsQuery,
    mode,
    stepType
  ]);

  useEffect(() => {
    if (mode) {
      setTitle(['Product', mode === Mode.Create ? 'Create' : `Edit ${product?.name}`]);
    }
  }, [mode, product]);

  useEffect(() => {
    if (costComponentsByProdIdQuery.data) {
      const costComponent: ICostComponent = costComponentsByProdIdQuery.data[0];
      setCostComponent(costComponent);
    }
  }, [costComponentsByProdIdQuery]);

  const getItems = (product: any) => {
    const items = [];
    let index = 0;
    const steps: StepMap[] = [{ type: StepType.Information, index }];

    items.push({
      title: StepType.Information
    });

    const types = map(templatesByProductIdQuery.data, (e) => e?.type?.toLowerCase());
    const isFeatureOfferingType =
      includes(types, ProductType.FeatureOffering.toLocaleLowerCase()) ||
      product?.template?.type.toLocaleLowerCase() === ProductType.FeatureOffering.toLocaleLowerCase();
    const isAgentOfferingType =
      includes(types, ProductType.AgentOffering.toLocaleLowerCase()) ||
      product?.template?.type.toLocaleLowerCase() === ProductType.AgentOffering.toLocaleLowerCase();

    const isFeatureXType =
      includes([product?.template?.type, ...types], ProductType.FeatureX.toLowerCase()) ||
      product?.template?.type.toLocaleLowerCase() === ProductType.FeatureX.toLocaleLowerCase();
    const isAgentXType =
      includes([product?.template?.type, ...types], ProductType.AgentX.toLowerCase()) ||
      product?.template?.type.toLocaleLowerCase() === ProductType.AgentX.toLocaleLowerCase();

    items.push({ title: StepType.Pricing });
    index = index + 1;
    steps.push({ type: StepType.Pricing, index });

    if (!isEmpty(costProfileSelectedProductsId) || !isEmpty(costCompsByAgentQuery.data)) {
      items.push({ title: StepType.CostAnalysis });
      index = index + 1;
      steps.push({ type: StepType.CostAnalysis, index });
    }

    if (product?.hasattributes) {
      items.push({ title: StepType.Attributes });
      index = index + 1;
      steps.push({ type: StepType.Attributes, index });
    }
    if (
      includes(types, ProductType.Bundle?.toLowerCase()) ||
      includes(types, ProductType.CustomerBundle?.toLowerCase()) ||
      product?.template?.type.toLocaleLowerCase() === ProductType.Bundle.toLocaleLowerCase()
    ) {
      items.push({ title: StepType.Options });
      index = index + 1;
      steps.push({ type: StepType.Options, index });
    }
    if (includes(types, ProductType.Option?.toLowerCase())) {
      items.push({ title: StepType.Advanced });
      index = index + 1;
      steps.push({ type: StepType.Advanced, index });
    }
    if (
      isFeatureOfferingType ||
      isAgentOfferingType ||
      ((isFeatureXType || isAgentXType) && isEmpty(featureOfferingsByFeatureXIdQuery.data?.featureOffering))
    ) {
      items.push({ title: StepType.Features });
      index = index + 1;
      steps.push({ type: StepType.Features, index });
    }
    // console.log({ steps, items });
    setStepsMap(steps);
    return items;
  };

  const handleSubmit = async ({ disableSetStep }: { disableSetStep?: boolean }) => {
    const formValues = infoForm?.getFieldsValue();

    let payload = {
      ...product,
      ...productData,
      ...formValues,
      tags: mapFormTags(allTagsQuery?.data, formValues?.tags),
      kvTags: mapKvTags(allKvTagsQuery?.data?.content, formValues.kvTags)
    };
    if (stepType === StepType.Information || stepType === StepType.Advanced) {
      payload = mapProductPayload({ allProductFamilyItems: allProductFamilyQuery?.data || [], payload });
    }

    const response: any = await upsertProduct({
      model: payload.model,
      getByIdPathName: ApiPathNames.Setup.products,
      pathName: ApiPathNames.Setup.products,
      payload
    });
    const _productData = { ...productData, ...response?.data?.data };
    setProductData(_productData);
    dispatchResponseMessage({ entity: 'Product', name: formValues?.name, response });
    allKvTagsQuery.refetch();
    await dispatch(
      setupAPI.endpoints.getAllSetupObjects.initiate(
        { pathName: ApiPathNames.Setup.productCode },
        { forceRefetch: true }
      )
    );
    await dispatch(
      setupAPI.endpoints.getAllSetupObjects.initiate(
        { pathName: ApiPathNames.Setup.productFamily },
        { forceRefetch: true }
      )
    );

    const items = getItems(_productData);
    if (onCallbacks) {
      onCallbacks(response?.data?.data);
    }

    const isFeatureXType = includes([_productData.template?.type], ProductType.FeatureX?.toLowerCase());
    if (!disableSetStep) {
      if (isFeatureXType && !response?.data?.data?.hasattributes) {
        if (response?.data?.data?.hasattributes) {
          setCurrentStep((prev) => prev + 1);
          setStepType(StepType.Attributes);
        } else {
          handleClose();
          return;
        }
      } else {
        // Check if costComponent exists to determine next step
        if (costComponent && !isEmpty(costComponent)) {
          setStepType(StepType.Cost);
        } else {
          setStepType(StepType.Pricing);
        }
        setCurrentStep((prev) => prev + 1);
      }

      if (currentStep === items?.length - 1) {
        handleClose();
      }
    }
  };

  const handleStepChange = (action: string, type: string) => {
    const steps: StepMap[] = stepsMap;
    const activeTypeIndex = findIndex(steps, (e) => e?.type === type);

    // console.log({ activeTypeIndex, currentStep, steps, type });

    if ('back' === action) {
      if (type === StepType.Information) {
        const infoIdx = findIndex(steps, (e) => e?.type === StepType.Information);
        setStepType(StepType.Information);
        setCurrentStep(infoIdx >= 0 ? infoIdx : 0);
      } else {
        if (activeTypeIndex > 0) setStepType(steps[activeTypeIndex - 1]?.type);
        if (currentStep > 0) setCurrentStep(currentStep - 1);
      }
    } else if (currentStep === steps.length - 1) {
      handleClose();
      onRefetch?.();
      allTagsQuery.refetch();
      dispatchResponseMessage({
        response: '',
        entity: 'Product',
        messageType: 'info',
        name: '',
        infoMessage: <>Product has been saved successfully</>
      });
    } else {
      setStepType(steps[activeTypeIndex + 1]?.type);
      setCurrentStep(currentStep + 1);
    }
  };

  const handleClose = () => {
    setCurrentStep(0);
    setStepType(StepType.Information);
    setProductData(null);
    infoForm.resetFields();
    onClose();
    if (stepType !== StepType.Information) {
      onRefetch?.();
    }
  };

  const handleClickStep = async (value: number) => {
    const _currentStep = stepItems[currentStep].title;
    if (_currentStep == StepType.Information) {
      await handleSubmit({ disableSetStep: true });
    }

    // console.log(stepItems[value], _currentStep);
    setCurrentStep(value);
    setStepType(stepItems[value].title);
  };

  const handleUpsertTemplateSuccess = ({
    priceListItem,
    productTemplate,
    costProfileProductsId
  }: {
    productTemplate?: IGroupTemplate;
    priceListItem: IPriceListItem;
    costProfileProductsId: string[];
  }) => {
    console.log({ costProfileProductsId });
    setPriceListItem(priceListItem);
    setCostProfileSelectedProductsId(costProfileProductsId);
    setProductData((prev: any) => {
      const _product = { ...prev, template: productTemplate };
      getItems(_product);
      return _product;
    });
    if (productTemplate?.type.toLowerCase() === ProductType.FeatureX.toLowerCase()) {
      setFeatureXTemplate(productTemplate);
    }
    if (productTemplate?.type.toLowerCase() === ProductType.AgentX.toLowerCase()) {
      setAgentXTemplate(productTemplate);
    }
    if (productTemplate?.type.toLowerCase() === ProductType.FeatureOffering.toLowerCase()) {
      setFeatureOfferingTemplate(productTemplate);
    }
    if (productTemplate?.type.toLowerCase() === ProductType.AgentOffering.toLowerCase()) {
      setAgentOfferingTemplate(productTemplate);
    }
    if (productTemplate?.type.toLowerCase() === ProductType.Bundle.toLowerCase()) {
      setOptionGrpTemplate(productTemplate);
    }
  };

  return (
    <Modal
      maskClosable={false}
      width={1050}
      open={open}
      title={generateModalTitle(title)}
      onCancel={handleClose}
      footer={null}
    >
      {stepItems?.length > 1 && (
        <Steps
          className="pb-4 px-[20%]"
          size="small"
          current={currentStep}
          items={stepItems}
          onChange={handleClickStep}
        />
      )}
      {upsertingProduct && <Loading />}
      <div style={{ height: 'calc(100vh - 190px - 40px)', overflow: 'auto' }}>
        {stepType === StepType.Information && (
          <Form
            form={infoForm}
            fields={formItems}
            onCancel={handleClose}
            submitText={stepsCount > 1 ? 'Next' : 'Save'}
            submitting={upsertingProduct}
            onFinish={handleSubmit}
            objectSettings={
              find(objectSettingsQuery.data, (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'product')
                ?.createFields
            }
            // onValuesChange={handleInfoValuesChange}
            // initialValues={formValues.info}
          />
        )}
        {stepType === StepType.Pricing && productData && (
          <PricingStep
            currentStep={currentStep}
            product={productData}
            stepsCount={stepsCount}
            featureOfferingTemplate={featureOfferingTemplate}
            agentOfferingTemplate={agentOfferingTemplate}
            handleStepChange={handleStepChange}
            onCancel={handleClose}
            setTitle={setTitle}
            onSuccess={handleUpsertTemplateSuccess}
          />
        )}
        {stepType === StepType.CostAnalysis && priceListItem && productData && (
          <CostAnalysisStep
            product={productData}
            productsId={costProfileSelectedProductsId}
            priceListItem={priceListItem}
            currentStep={currentStep}
            stepsCount={stepsCount}
            onCancel={handleClose}
            handleStepChange={handleStepChange}
          />
        )}
        {stepType === StepType.Cost && productData && !isEmpty(costComponent) && (
          <CostProductModal
            productId={productData.id}
            onClose={handleClose}
            mode={Mode.Edit}
            currentStep={currentStep}
            stepsCount={stepsCount}
            handleStepChange={handleStepChange}
          />
        )}
        {stepType === StepType.Attributes && productData && (
          <AttributeStep
            currentStep={currentStep}
            pli={pli}
            product={productData}
            stepsCount={stepsCount}
            onCancel={handleClose}
            handleStepChange={handleStepChange}
            setTitle={setTitle}
          />
        )}
        {stepType === StepType.Options && productData && (
          <OptionStep
            currentStep={currentStep}
            product={productData}
            optionGrpTemplate={optionGrpTemplate}
            stepsCount={stepsCount}
            handleStepChange={handleStepChange}
            onCancel={handleClose}
            setTitle={setTitle}
          />
        )}
        {stepType === StepType.Features &&
          productData &&
          (featureOfferingTemplate || agentOfferingTemplate || featureXTemplate || agentXTemplate) && (
            <FeatureStep
              featureXTemplate={featureXTemplate}
              agentXTemplate={agentXTemplate}
              currentStep={currentStep}
              featureOfferingTemplate={featureOfferingTemplate}
              agentOfferingTemplate={agentOfferingTemplate}
              pli={pli}
              product={productData}
              stepsCount={stepsCount}
              handleStepChange={handleStepChange}
              onCancel={onClose}
              setTitle={setTitle}
            />
          )}
        {stepType === StepType.Advanced && (
          <>
            <Form
              form={infoForm}
              fields={advancedFormItems}
              hideBtns={true}
              onCancel={handleClose}
              submitText="Save"
              submitting={upsertingProduct}
              onFinish={() => {}}
              customBtnsHeight={40}
            />

            <StepButtons
              loading={upsertingProduct}
              nextText="Save"
              onBack={() => handleStepChange('back', StepType.Advanced)}
              onCancel={handleClose}
              onNext={() => handleSubmit({})}
            />
          </>
        )}
      </div>
    </Modal>
  );
};

export default ProductModalForm;
