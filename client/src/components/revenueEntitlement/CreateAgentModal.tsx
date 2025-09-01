import React from 'react';

import { CellValueChangedEvent } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { Col, Divider, Flex, GlobalToken, Row } from 'antd';
import { find, groupBy, isEmpty, map, omit } from 'lodash';

import { ATTRIBUTE_OBJ } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import useBag from '@/contexts/bag/BagContext';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useGetAllAttributeValuesQuery,
  useGetMetabenchApiQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostPricingEngineApiMutation,
  useUpsertQSmartObjectMutation
} from '@/redux/actions';
import setupAPI, {
  useDeleteSetupObjectByIdsMutation,
  useGetAllSetupObjectsQuery,
  usePostSetupObjectMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions/setupAPI';
import {
  ICostComponent,
  IPriceDimension,
  IPriceListItem,
  IPriceMatrix,
  IPriceProfile,
  ProductModelType,
  ProductType
} from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { formatCurrency } from '@/utils/currency';

import { Bag, BagRef } from '../bag2/Bag';
import { Button, ButtonRef, Form, Table } from '../common2';
import { AgentTypeRadio } from './AgentTypeRadio';
import CostComponentTable, { CostComponentTableRef } from './CostComponentTable';
import { mapPricingModelEntriesForPayload } from './helper';
import PricingModelMatrixEntryTable, { PricingModelMatrixEntryTableRef } from './PricingModelMatrixEntryTable';
import { FormItemType } from '../common2/form/type/form.type';
import { Text } from '../custom/Typography';
import { MinimalProductModal, MinimalProductModalProps } from '../setup/productv2';
import { MATRICES } from '../setup/productv2/constants';
import { getCostProfilePricePointTableMetadata } from '../setup/productv2/costProfile/metadata';
import { Product } from '../setup/productv2/type/product.type';
// eslint-disable-next-line
import fakeData from './temp.json';

// prevent re-render child comps (tables)
const emptyArr: any[] = [];

type ICostComponentWithProductFamily = ICostComponent & { productFamily: string };

export type CreateAgentModalProps = MinimalProductModalProps & {};

const CreateAgentModal: React.FC<CreateAgentModalProps> = ({ ...minimalProps }) => {
  const dispatch = useAppDispatch();

  const { bagData, productConfiguration, addProductsToBag } = useBag();

  const bagRef = React.useRef<BagRef>(null);
  const ppTableRef = React.useRef<AgGridReact>(null);
  const ccTableRef = React.useRef<CostComponentTableRef>(null);
  const saveCCBtnRef = React.useRef<ButtonRef>(null);
  const savePricingModelBtnRef = React.useRef<ButtonRef>(null);
  const matrixEntriesTableRef = React.useRef<PricingModelMatrixEntryTableRef>(null);
  // const costCompsRef = React.useRef<ICostComponentWithProductFamily[]>([]);

  const [pricingModelForm] = Form.useForm();

  // STATES
  const [data, setData] = React.useState<{
    matrix?: IPriceMatrix;
    product?: Product;
    dimension?: IPriceDimension;
    priceListItem?: IPriceListItem;
    attributeGroup?: IGroupTemplate;
    matrixEntries: any[];
    costComponents: ICostComponent[];
  }>({
    // ...JSON.parse(JSON.stringify(fakeData)),
    matrixEntries: [],
    costComponents: []
  });
  const [agentType, setAgentType] = React.useState<string>('flatFee');
  const [addingToBag, setAddingToBag] = React.useState(false);
  const [estimatedCost, setEstimatedCost] = React.useState<Record<string, number>>({});
  const [pricingModelValues, setPricingModelValues] = React.useState<{ attributes: string[]; dimensionType: string }>({
    attributes: [],
    dimensionType: ''
  });

  // QUERIES
  const attributesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.attribute });
  const currenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const costProfilesQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.priceProfiles_by_type}?type=cost&isActive=true` },
    { skip: !data?.product || !data.priceListItem, refetchOnMountOrArgChange: true }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const attributeValuesQuery = useGetAllAttributeValuesQuery({});

  // eslint-disable-next-line no-unused-vars
  const [upsertQSmart] = useUpsertQSmartObjectMutation();
  const [saveSetupObject, { isLoading: savingCostComps }] = useUpsertSetupObjectMutation();
  const [postSetupObject] = usePostSetupObjectMutation();
  const [deleteSetupObject] = useDeleteSetupObjectByIdsMutation();
  const [postPricingEngine] = usePostPricingEngineApiMutation();

  const estimateCost = async (costComponent: ICostComponentWithProductFamily[]) => {
    const response: any = await postSetupObject({
      pathName: 'estimated-cost/calculate',
      payload: {
        priceListItemId: data!.priceListItem!.id,
        costComponents: groupBy(
          costComponent.map(({ id, usage, productFamily }) => ({
            costComponentId: id,
            usage: usage ?? 0,
            productFamily
          })),
          'productFamily'
        )
      }
    });
    setEstimatedCost(response.data);
  };

  const getProdutsByFamilies = async (families: string[]) => {
    const promises = families.map(async (productFamilyId) => {
      const res: any = await dispatch(
        setupAPI.endpoints.getSetupObject.initiate({
          pathName: `${ApiPathNames.Setup.products_by_familyId}/${productFamilyId}`
        })
      );
      return { productFamilyId, products: res.data };
    });
    const response = await Promise.all(promises);
    return response;
  };

  const setPricePointTable = async (standardProfile: IPriceProfile) => {
    const productFamiliesId: string[] = map(standardProfile?.steps, (step) => step.scopeValue);
    const response = await getProdutsByFamilies(productFamiliesId);
    ppTableRef.current?.api?.setRowData(
      standardProfile.steps.map((step) => {
        const productOptions = find(response, (item) => item.productFamilyId === step.scopeValue)?.products;
        return { ...step, products: [], productOptions };
      })
    );
  };

  // EFFECTS
  React.useEffect(() => {
    if (!costProfilesQuery.data) return;
    const standardProfile: IPriceProfile | undefined = find(
      costProfilesQuery.data,
      (profile: IPriceProfile) => profile.isStandard
    );
    if (standardProfile) {
      setPricePointTable(standardProfile);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [costProfilesQuery]);

  // METHODS
  const setDataValue = (value: Partial<typeof data>) => {
    setData((prev) => ({ ...prev, ...value }));
  };

  const saveCostComponent = async () => {
    if (!ccTableRef.current || !saveCCBtnRef.current) return;
    saveCCBtnRef.current.setLoading(true);
    const ccs: ICostComponentWithProductFamily[] = await ccTableRef.current!.save();
    setDataValue({ costComponents: ccs });
    saveCCBtnRef.current.setLoading(false);
    estimateCost(ccs);
  };

  const onProductsChange = (e: CellValueChangedEvent) => {
    if (!ccTableRef.current) return;
    ccTableRef.current.setProducts((prev) => {
      const newArr = prev.filter((prod) => !e.oldValue.includes(prod.id));
      newArr.push(...e.newValue.map((id: string) => find(e.data.productOptions, { id })));
      return newArr;
    });
  };

  const onSavePricingModel = async () => {
    if (!data) return;
    savePricingModelBtnRef.current!.setLoading(true);
    if (!isEmpty(data.matrixEntries)) {
      await deleteSetupObject({ payload: map(data.matrixEntries, 'id'), pathName: ApiPathNames.Setup.rateMatrixEntry });
    }

    let { product, priceListItem, matrix, dimension, attributeGroup } = data;
    const attributeIds = pricingModelValues.attributes;

    if (isEmpty(attributeIds)) {
      savePricingModelBtnRef.current!.setLoading(false);
      return;
    }

    if (!attributeGroup) {
      const templateResponse: any = await postSetupObject({
        pathName: ApiPathNames.Setup.groupTemplate,
        payload: [{ type: 'AttributeGroup', name: `${product?.name}_AG` }]
      });
      attributeGroup = templateResponse?.data?.[0];
      await saveSetupObject({
        pathName: ApiPathNames.Setup.attributeGroup,
        payload: { attributeIds, groupTemplateId: attributeGroup!.id }
      }).unwrap();
      const associationResp: any = await postSetupObject({
        pathName: ApiPathNames.Setup.groupAssociation,
        payload: [
          {
            parentId: product?.id,
            childId: attributeGroup!.id,
            parentObject: 'Product',
            childObject: 'AttributeGroup'
          }
        ]
      });
      dispatchResponseMessage({ response: associationResp, entity: 'Product-Attribute-Groups', type: 'save' });
    }

    if (!dimension) {
      const dimensionResponse: any = await postSetupObject({
        pathName: ApiPathNames.Setup.dimension,
        payload: [
          {
            name: `${priceListItem?.name}_M1_D1`,
            productId: priceListItem?.productId,
            productName: priceListItem?.productName,
            dimensionObject: ATTRIBUTE_OBJ,
            priceListItemId: priceListItem?.id,
            priceListItemName: priceListItem?.name,
            attributeGroupDimensions: [{ attributeIds, groupTemplateId: attributeGroup!.id }]
          }
        ]
      });
      dimension = dimensionResponse.data[0];
    }

    if (!matrix) {
      const matrixRes: any = await saveSetupObject({
        pathName: ApiPathNames.Setup.rateMatrix,
        payload: [
          {
            name: `${priceListItem?.name}_M1`,
            isActive: true,
            dimensionIds: [dimension!.id],
            dimensionType: pricingModelValues.dimensionType,
            productId: priceListItem?.productId,
            priceListItemId: priceListItem?.id,
            priceListItemName: priceListItem?.name
          }
        ]
      });

      matrix = matrixRes.data.data[0];
    }

    const entries = matrixEntriesTableRef.current?.getRowData();
    const entriesPayload = entries?.map((entry) => {
      const mapped = mapPricingModelEntriesForPayload({
        entry,
        attrGrp: attributeGroup!,
        dimension: dimension!,
        attributes: map(attributeIds, (attrId: string) => find(attributesQuery.data, { id: attrId })),
        attrValues: attributeValuesQuery.data
      });
      return {
        isActive: true,
        agMatrixEntries: mapped.agMatrixEntries,
        entries: mapped.entries,
        priceListItemId: data.priceListItem?.id,
        rateMatrixId: matrix!.id,
        priceUOM: mapped.priceUOM,
        ...(pricingModelValues.dimensionType === 'discrete' && {
          price: entry?.price
        })
      };
    });

    const entriesResponse: any = await saveSetupObject({
      pathName: ApiPathNames.Setup.rateMatrixEntry,
      payload: entriesPayload
    });

    setDataValue({ matrix, dimension, attributeGroup, matrixEntries: entriesResponse.data.data });
    dispatchResponseMessage({ response: entriesResponse, entity: 'Matrix Entries', type: 'save' });
    savePricingModelBtnRef.current!.setLoading(false);
  };

  const onAddToBag = async () => {
    if (!data) return;
    setAddingToBag(true);
    const lineItems = await addProductsToBag([{ product: data.product!, priceListItem: data.priceListItem! }]);
    if (lineItems && !isEmpty(lineItems)) {
      const addedItem = lineItems[0];
      await postPricingEngine({
        pathName: ApiPathNames.Setup.Cost.lineItem_components,
        payload: data.costComponents.map((cc) => ({ ...cc, agentId: addedItem.productId, lineItemId: addedItem.id }))
      });
    }

    setAddingToBag(false);
  };

  const onFinalize = async () => {
    if (!bagRef.current) return;
    bagRef.current.table!.api.showLoadingOverlay();
    const response = await upsertQSmart({
      pathName: `revenue-entitlements/${productConfiguration?.revenueEntitlementId}/renewal/process`,
      payload: { productConfigurationId: productConfiguration?.id, lineItems: [addedLineItem?.id] }
    });
    dispatchResponseMessage({ response, successMessage: 'Finalizing successfully!', errorMessage: 'Finalize failed!' });
    bagRef.current.table!.api.hideOverlay();
  };

  ////
  const addedLineItem = React.useMemo(
    () => bagData?.lineItems.find((item) => item.productId === data?.product?.id),
    [bagData, data]
  );

  const getSections = (): string[] => {
    const sections: string[] = ['agentType'];
    if (data.product && data.priceListItem) {
      sections.push('costProfile', 'agentComponents');
      if (agentType !== 'flatFee') sections.push('pricingModel');

      sections.push('pricingSummary');

      if (addedLineItem) sections.push('bag');
    }

    return sections;
  };

  const selectedAttributes = React.useMemo(() => {
    return map(pricingModelValues.attributes, (attrId: string) => find(attributesQuery.data, { id: attrId }));
  }, [pricingModelValues.attributes, attributesQuery.data]);

  const agentTypeMapModel: Record<string, string> = {
    flatFee: ProductModelType.Subscription,
    activityBased: ProductModelType.Consumption
  };

  const sectionMapContent: Record<string, Exclude<MinimalProductModalProps['additionalSections'], undefined>[number]> =
    {
      agentType: {
        order: 0,
        title: 'Agent Type',
        tokenColorKey: 'lime-8',
        children: (
          <Row gutter={[12, 12]}>
            {['flatFee', 'activityBased', 'tiered'].map((type) => (
              <Col span={12} key={type}>
                <AgentTypeRadio type={type} checked={type === agentType} onCheck={setAgentType} />
              </Col>
            ))}
          </Row>
        )
      },
      costProfile: {
        title: 'Cost Profile',
        description: 'Standard Cost Profile',
        tokenColorKey: 'orange7' as keyof GlobalToken,
        children: (
          <React.Fragment>
            <div className="h-[250px]">
              <Table
                ref={ppTableRef}
                rowData={emptyArr}
                metadata={{ metadata: getCostProfilePricePointTableMetadata() }}
                onCellValueChanged={onProductsChange}
                suppressAutoSizeOnFirstRender
              />
            </div>
          </React.Fragment>
        )
      },
      pricingModel: {
        order: 3,
        title: 'Pricing Model',
        description: 'Make sure cost components are saved with the changes of usage',
        tokenColorKey: 'cyan8' as keyof GlobalToken,
        children: (
          <div>
            <Form
              form={pricingModelForm}
              className="mb-4"
              metadata={[
                {
                  name: 'attributes',
                  label: 'What parameters do you want to add?',
                  type: FormItemType.PICK_LIST_MULTIPLE,
                  formItemProps: {
                    options: map(attributesQuery.data, (att) => ({ value: att.id, label: att.name }))
                  }
                },
                {
                  name: 'dimensionType',
                  type: FormItemType.PICK_LIST,
                  formItemProps: {
                    options: selectOptionsQuery.data?.[SelectionNames.Matrix.rate_matrix_entry_dimension_type],
                    optionsKeyField: 'selectValue',
                    optionsNameField: 'displayName'
                  }
                }
              ]}
              onValuesChange={(_, vals) => setPricingModelValues(vals)}
            />

            <PricingModelMatrixEntryTable
              ref={matrixEntriesTableRef}
              model={agentTypeMapModel[agentType] ?? ProductModelType.Subscription}
              attributes={selectedAttributes}
              priceListItem={data.priceListItem!}
              dimensionType={pricingModelValues.dimensionType}
            />
            <Flex className="w-full pt-3 justify-end">
              <Button ref={savePricingModelBtnRef} type="primary" onClick={onSavePricingModel}>
                Save
              </Button>
            </Flex>
          </div>
        )
      },
      agentComponents: {
        title: 'Agent Components',
        description: 'Select Products in Cost Profile section to get Cost Components',
        tokenColorKey: 'gold7' as keyof GlobalToken,
        children: (
          <React.Fragment>
            {/* <div className="flex flex-col gap-4">
            {selectedProducts.map((prod) => (
              <ProductCostComponentsSection
                key={prod.id}
                product={prod}
                onCostComponentsQuerySuccess={(ccs) => {
                  costCompsRef.current = uniqBy([...costCompsRef.current, ...ccs], 'id');
                }}
              />
            ))}
          </div> */}

            <CostComponentTable ref={ccTableRef} product={data.product!} priceListItem={data.priceListItem!} />

            <Flex className="w-full pt-3 justify-end">
              <Button ref={saveCCBtnRef} type="primary" onClick={saveCostComponent}>
                Save
              </Button>
            </Flex>
          </React.Fragment>
        )
      },
      pricingSummary: {
        title: 'Pricing Summary',
        description: 'Summary Estimated cost',
        tokenColorKey: 'purple7' as keyof GlobalToken,
        children: (
          <div className="mt-5 p-3 bg-neutral-50 border-neutral-200 shadow" style={{ border: '1px solid' }}>
            <Row className="mt-3">
              {map(omit(estimatedCost, ['rateMatrixCost', 'estimatedCost']), (price, field) => (
                <React.Fragment key={field + price}>
                  <Col span={12}>
                    <Text>{field}</Text>
                  </Col>
                  <Col span={12}>
                    <Text strong>{formatCurrency(Number(price.toFixed(2)), data?.priceListItem?.currencyIsoCode)}</Text>
                  </Col>
                </React.Fragment>
              ))}
              <Divider className="border-neutral-300 my-2" />
              <Col span={12}>
                <Text>Total Cost</Text>
              </Col>
              <Col span={12}>
                <Text strong>
                  {formatCurrency(
                    Number(estimatedCost?.estimatedCost?.toFixed(2) ?? 0),
                    data?.priceListItem?.currencyIsoCode
                  )}
                </Text>
              </Col>
            </Row>
          </div>
        )
      },
      bag: {
        title: 'Bag',
        tokenColorKey: 'gold6' as keyof GlobalToken,
        children: (
          <div className="h-[200px]">
            {addedLineItem && (
              <Bag
                ref={bagRef}
                type="product"
                lineItems={[{ ...addedLineItem!, tree: [addedLineItem!.id] }]}
                actions={{ items: [{ key: 'finalize' }], onClick: onFinalize }}
              />
            )}
          </div>
        )
      }
    };

  return (
    <MinimalProductModal
      {...minimalProps}
      width="75vw"
      hideFooter={!data.product || !data.priceListItem || !!addedLineItem}
      footer={{
        right: (common) => [
          common.button({
            type: 'primary',
            loading: addingToBag,
            children: 'Add To Bag',
            disabled: !data?.product || !data.priceListItem,
            onClick: onAddToBag
          })
        ]
      }}
      savingCostComps={savingCostComps}
      productTypes={[{ selectValue: ProductType.AgentX, displayName: ProductType.AgentX }]}
      initialValues={{
        productType: ProductType.AgentX,
        currencyId: find(currenciesQuery.data, { currencyIsoCode: 'USD' })?.id,
        model: agentTypeMapModel[agentType] ?? ProductModelType.Subscription,
        sellingFrequency: agentTypeMapModel[agentType] === ProductModelType.Consumption ? 'monthly' : undefined,
        hasPricing: true
      }}
      additionalMetadata={
        agentType === 'flatFee' ? [{ name: 'listPrice', type: FormItemType.NUMBER, formItemProps: { span: 5 } }] : []
      }
      onDataChange={setDataValue}
      hiddenSections={[MATRICES]}
      additionalSections={getSections().map((section) => sectionMapContent[section])}
    />
  );
};

export default CreateAgentModal;
