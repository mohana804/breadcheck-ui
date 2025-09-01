import React, { useEffect, useState } from 'react';

import { AppstoreOutlined, DeleteOutlined, GatewayOutlined, PlusOutlined } from '@ant-design/icons';
import { Form as AntForm, Button, Col, Flex, Row, theme } from 'antd';
import { uniqBy } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import Form from '@/components/common/form/Form';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { generateModalTitle } from '@/components/common/modal/helper';
import StepButtons from '@/components/common/StepButtons';
import Modal from '@/components/custom/Modal';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteCostComponentByIdMutation,
  useGetMetabenchApiQuery,
  useGetSetupObjectQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { ICostComponent, ICostProduct, StepType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

import { mapProductPayload } from '../../product/form/productFormHelper';
import { agentXPlaceHolder, COST, INFORMATION, PLACEHOLDER } from '../constants';
import {
  getCostComponentMetadata,
  getCostProductMetadta,
  getCostProductRangeMetadata
} from '../metadata/costProduct.metadata';
import { Product } from '../type/product.type';

type CostProductModalProps = {
  currentStep?: number;
  stepsCount?: number;
  productId?: string;
  onClose: () => void;
  mode?: 'create' | 'edit';
  handleStepChange?: (action: string, type: string) => any; // eslint-disable-line
};

// eslint-disable-next-line
const CostProductModal: React.FC<CostProductModalProps> = ({
  currentStep,
  stepsCount,
  mode = 'create',
  productId,
  onClose,
  handleStepChange
}) => {
  const { token } = theme.useToken();
  const [productForm] = AntForm.useForm();
  const [costForm] = AntForm.useForm();

  // STATES
  const [productFields, setProductFields] = useState<IMetadata[]>([]);
  const [state, setState] = useState<{
    product?: Product;
    template?: IGroupTemplate;
  }>({});
  const [agentX, setAgentX] = useState<ICostProduct>(agentXPlaceHolder as any);
  const [savingProduct, setSavingProduct] = useState<boolean>(false);
  const [savingCost, setSavingCost] = useState(false);
  const [initialCostComponentIds, setInitialCostComponentIds] = useState<string[]>([]);

  // QUERIES
  const productCodesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.productCode });
  const allProductFamilyQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.productFamily });

  const productByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.products}/${productId}` },
    { skip: !productId || productId === PLACEHOLDER, refetchOnMountOrArgChange: true }
  );
  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const allCurrenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const costComponentsByProdIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.Cost.components_by_productId}/${productByIdQuery.data?.id}` },
    { skip: !productByIdQuery.data }
  );
  const [deleteCostComponent] = useDeleteCostComponentByIdMutation();

  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${state.product?.id}` },
    { skip: !state.product, refetchOnMountOrArgChange: true }
  );

  const [upsertSetupObject] = useUpsertSetupObjectMutation();

  // Watch costs outside of Form.List render
  const watchedCosts = AntForm.useWatch('costs', costForm) || [];

  useEffect(() => {
    if (allProductFamilyQuery.isSuccess || productCodesQuery.isSuccess) {
      const familyOptions = uniqBy(allProductFamilyQuery?.data, 'name');
      const fields: IMetadata[] = getCostProductMetadta({
        familyOptions,
        id: state.product?.id,
        productCodes: productCodesQuery.data ?? [],
        productCode: state.product?.productCode
      });
      setProductFields(fields);
    }
  }, [allProductFamilyQuery, productCodesQuery, state.product]);

  // EFFECTS
  useEffect(() => {
    if (productByIdQuery.data && costComponentsByProdIdQuery.data) {
      const product: Product = productByIdQuery.data;
      const costComponent: ICostComponent = costComponentsByProdIdQuery.data[0];
      setAgentX({ product, costComponent });
      if (mode === 'edit') {
        // Prepare cost components data for the form
        if (Array.isArray(costComponentsByProdIdQuery.data)) {
          setInitialCostComponentIds(costComponentsByProdIdQuery.data.map((c: any) => c.id).filter(Boolean));
          const costFormValues = {
            costs: costComponentsByProdIdQuery.data.map((component: any) => ({
              ...component,
              id: component.id,
              name: component.name,
              uomId: component.uomId,
              priceType: component.priceType,
              rate: component.priceType === 'discrete' ? component.price : undefined,
              currencyId: component.currencyId,
              rangeType: component.rangeType,
              ranges: Array.isArray(component.priceRecipeRangeTier)
                ? component.priceRecipeRangeTier.map((range: any) => ({
                    start: range.startTier,
                    end: range.endTier,
                    price: range.applicationValue
                  }))
                : [
                    { start: undefined, end: undefined, rate: undefined },
                    { start: undefined, end: undefined, rate: undefined }
                  ]
            }))
          };
          // console.log(costFormValues, costComponentsByProdIdQuery.data);
          costForm.setFieldsValue(costFormValues);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productByIdQuery, costComponentsByProdIdQuery]);

  useEffect(() => {
    if (productByIdQuery.data) {
      setStateValue({ product: productByIdQuery.data });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productByIdQuery]);

  useEffect(() => {
    if (templatesByProductIdQuery.data) {
      const template = templatesByProductIdQuery.data[0];
      setStateValue({ template });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templatesByProductIdQuery]);

  useEffect(() => {
    const productData = productCodesQuery.isSuccess && state.product ? state.product : agentX.product;

    productForm.setFieldsValue({
      ...productData,
      productCode: productData.productCode ? [productData.productCode] : []
    });
  }, [state, productForm, productCodesQuery, agentX]);

  // METHODS
  const setStateValue = (vals: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...vals }));
  };

  const onSaveProduct = async (formValues: any) => {
    setSavingProduct(true);
    const mappedPayload = mapProductPayload({
      payload: formValues,
      allProductFamilyItems: allProductFamilyQuery.data
    });
    const payload = {
      isActive: true,
      isCost: true,
      ...state.product,
      ...mappedPayload
    };

    const response: any = await upsertSetupObject({
      payload,
      pathName: ApiPathNames.Setup.products
    });
    const savedProduct = response?.data?.data;
    const isSuccess = dispatchResponseMessage({ entity: 'Product', name: savedProduct?.name, response });

    if (isSuccess) {
      setStateValue({ product: savedProduct });
      productCodesQuery.refetch();
    }
    setSavingProduct(false);
  };

  const onSaveCost = async () => {
    try {
      setSavingCost(true);
      const values = await costForm.validateFields();
      const costs = values.costs || [];
      const currentIds = costs.map((c: any) => c.id).filter(Boolean);

      const removedIds = initialCostComponentIds.filter((id) => !currentIds.includes(id));

      let deleteResults: any[] = [];
      if (removedIds.length > 0) {
        deleteResults = await Promise.allSettled(
          removedIds.map((id) =>
            deleteCostComponent({ costComponentId: id, pathName: ApiPathNames.Setup.Cost.components })
          )
        );
        const failedDeletes = deleteResults.filter((r) => r.status === 'rejected');
        const succeededDeletes = deleteResults.filter((r) => r.status === 'fulfilled');
        if (failedDeletes.length > 0) {
          failedDeletes.forEach((failResult) => {
            dispatchResponseMessage({ entity: 'Cost', type: 'delete', response: failResult.reason });
          });
        } else if (succeededDeletes.length > 0) {
          dispatchResponseMessage({ entity: 'Cost', type: 'delete', response: succeededDeletes[0].value });
        }
      }
      const payload = costs.map((cost: any) => {
        const _payload: any = {
          ...cost,
          productId: state.product?.id,
          priceRecipeRangeTier: []
        };
        if (cost.priceType === 'range' && Array.isArray(cost.ranges)) {
          _payload.price = 0;
          _payload.priceRecipeRangeTier = cost.ranges.map((range: any) => ({
            id: '',
            isActive: true,
            startTier: range.start,
            endTier: range.end,
            applicationValue: range.price
          }));
        }

        return _payload;
      });
      const response = await upsertSetupObject({
        payload,
        pathName: ApiPathNames.Setup.Cost.components
      });
      dispatchResponseMessage({ entity: 'Cost', response });
      costComponentsByProdIdQuery.refetch();
      onClose();
    } finally {
      setSavingCost(false);
    }
  };

  const costSection = (
    <div className="mb-4" style={{ overflow: 'auto' }}>
      {/* Cost Section */}
      <CollapseBox
        title={COST}
        color="red7"
        titleIcon={<GatewayOutlined className="text-[16px]" />}
        description="Configure Cost for Product"
        borderPosition="borderTop"
      >
        {state.product ? (
          <AntForm form={costForm} name="costForm" layout="vertical">
            <AntForm.List name="costs">
              {(fields, { add, remove }) => {
                const costs = watchedCosts;
                return (
                  <>
                    <Flex justify="end" className="mb-4 w-full">
                      <Button
                        icon={<PlusOutlined />}
                        type="dashed"
                        size="small"
                        onClick={() => add({ priceType: 'discrete', factor: 1 })}
                      >
                        Add Cost
                      </Button>
                    </Flex>
                    <Flex vertical gap={16}>
                      {fields.map((field, idx) => {
                        const cost = costs[idx] || { priceType: 'discrete' };
                        const metadata = getCostComponentMetadata({
                          currencyOptions: allCurrenciesQuery?.data,
                          priceUoMOptions: allUoMsQuery.data,
                          cost
                        });
                        return (
                          <CollapseBox
                            key={field.key}
                            title={cost.name ? cost.name : `Cost #${idx + 1}`}
                            color="red7"
                            titleIcon={<GatewayOutlined className="text-[16px]" />}
                            description="Cost Detail"
                            borderPosition="borderTop"
                            id={`cost-collapse-${idx}`}
                          >
                            <Flex align="center" justify="flex-end" style={{ marginBottom: 8 }}>
                              <Button danger size="small" onClick={() => remove(field.name)}>
                                Remove
                              </Button>
                            </Flex>
                            <Row gutter={[16, 16]} className="mb-4">
                              {metadata
                                .filter((f) => f.isViewable)
                                .map((meta) => (
                                  <Col key={meta.name} span={meta.span || 8}>
                                    <GenericFormItem
                                      key={`Cost_${field.key}_${meta.name}`}
                                      field={{
                                        ...meta,
                                        name: [field.name, meta.name]
                                      }}
                                      form={costForm}
                                      index={field.name}
                                    />
                                  </Col>
                                ))}
                            </Row>
                            {/* Nested range section if priceType is range */}
                            {cost.priceType === 'range' && (
                              <AntForm.List name={[field.name, 'ranges']}>
                                {(rangeFields, { add: addRange, remove: removeRange }) => (
                                  <div style={{ width: '100%' }}>
                                    <Flex justify="end" className="mb-4 w-full">
                                      <Button size="small" type="dashed" onClick={() => addRange({})}>
                                        Add Range
                                      </Button>
                                    </Flex>
                                    <Flex vertical gap={8}>
                                      {rangeFields.map((rangeField, rIdx: number) => (
                                        <div
                                          key={rangeField.key}
                                          // title={
                                          //   costs[idx]?.ranges?.[rIdx]?.name
                                          //     ? costs[idx].ranges[rIdx].name
                                          //     : `Range #${rIdx + 1}`
                                          // }
                                          // color="green7"
                                          // titleIcon={<GatewayOutlined className="text-[16px]" />}
                                          // description="Range Detail"
                                          // borderPosition="borderTop"
                                          id={`range-collapse-${idx}-${rIdx}`}
                                        >
                                          {/* <Flex align="center" justify="flex-end" style={{ marginBottom: 8 }}>
                                              
                                            </Flex> */}
                                          <Row gutter={[16, 16]} className="mb-4">
                                            {getCostProductRangeMetadata().map((meta: any) => (
                                              <Col key={meta.name} span={meta.span || 7}>
                                                <GenericFormItem
                                                  key={`Range_${field.key}_${rangeField.key}_${meta.name}`}
                                                  field={{
                                                    ...meta,
                                                    name: [rangeField.name, meta.name]
                                                  }}
                                                  form={costForm}
                                                />
                                              </Col>
                                            ))}
                                            <Col>
                                              <Button
                                                className="mt-8"
                                                icon={<DeleteOutlined />}
                                                danger
                                                size="small"
                                                onClick={() => removeRange(rangeField.name)}
                                              />
                                            </Col>
                                          </Row>
                                        </div>
                                      ))}
                                    </Flex>
                                  </div>
                                )}
                              </AntForm.List>
                            )}
                          </CollapseBox>
                        );
                      })}
                    </Flex>
                    <Button className="w-full mt-4" type="primary" onClick={onSaveCost} loading={savingCost}>
                      Save Cost
                    </Button>
                  </>
                );
              }}
            </AntForm.List>
          </AntForm>
        ) : (
          <Flex vertical className="items-center">
            <Text>
              Please click <strong style={{ color: token.colorPrimary }}>Save</strong> button in Information first to
              configure cost for Product
            </Text>
          </Flex>
        )}
      </CollapseBox>

      <div className="mt-3">
        <StepButtons
          nextText={currentStep === (stepsCount ? stepsCount - 1 : 1) ? 'Save' : 'Next'}
          onBack={() => handleStepChange?.('back', StepType.Information)}
        />
      </div>
    </div>
  );

  return (
    <>
      {mode === 'create' && (
        <Modal open title={generateModalTitle(['Cost Product'])} okText="Save" onOk={onClose} onCancel={onClose}>
          <div className="[&>*]:mb-4">
            {/* Product Section */}
            <CollapseBox
              title={INFORMATION}
              color="colorPrimary"
              skeleton={productCodesQuery.isFetching}
              titleIcon={<AppstoreOutlined className="text-[16px]" />}
              description="Let's fill out the basic information of the Product"
              borderPosition="borderTop"
            >
              <Form form={productForm} fields={productFields} hideBtns onFinish={onSaveProduct} />
              <div className="flex justify-center items-center">
                <Button className="w-[30%] mt-2" type="primary" onClick={productForm.submit} loading={savingProduct}>
                  Save
                </Button>
              </div>
            </CollapseBox>
            {/* Cost Section */}
            {costSection}
          </div>
        </Modal>
      )}
      {mode === 'edit' && <>{costSection}</>}
    </>
  );
};

export default CostProductModal;
