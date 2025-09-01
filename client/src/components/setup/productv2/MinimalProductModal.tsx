import React from 'react';

import { Flex } from 'antd';
import { find, isEmpty, join, map, pick } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { Button, Form, Modal, ModalProps, ScrollSpy, ScrollSpyProps, ScrollSpyType } from '@/components/common2';
import { CollapseProps } from '@/components/common2/Collapse';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllMetabenchObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { ICatalog } from '@/types/catalog';
import { IMetadataV2 } from '@/types/metadata';
import { IPriceListItem, IPriceProduct, ProductType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

import { INFORMATION, MATRICES } from './constants';
import { isProductType } from './helper';
import MatrixCollapse from './matrix/MatrixCollapse';
import { Product } from './type/product.type';
import { getTxAgentXMetadata } from '../product/metadata/simpleProduct.metadata';

type MinimalProductModalState = {
  product?: Product;
  template?: IGroupTemplate;
  priceListItem?: IPriceListItem;
  attributeGroups: IGroupTemplate[];
};

export type MinimalProductModalProps = Omit<ModalProps, 'onCancel'> & {
  data?: IPriceProduct;
  productTypes?: { selectValue: string; displayName: string }[];
  hiddenFields?: string[];
  initialValues?: Record<string, any>;
  additionalMetadata?: IMetadataV2[];
  additionalSections?: (CollapseProps & { order?: number })[];
  savingCostComps?: boolean;
  hiddenSections?: string[];
  // eslint-disable-next-line no-unused-vars
  onCancel?: (data: MinimalProductModalState) => void;
  // eslint-disable-next-line no-unused-vars
  onDataChange?: (data: MinimalProductModalState) => void;
  // eslint-disable-next-line no-unused-vars
  onValuesChange?: (values: Record<string, any>) => void;
};

export const MinimalProductModal: React.FC<MinimalProductModalProps> = ({
  data,
  hiddenFields,
  initialValues,
  hiddenSections,
  savingCostComps,
  additionalMetadata,
  additionalSections,
  onCancel,
  onDataChange,
  onValuesChange,
  ...modalProps
}) => {
  const [productPriceForm] = Form.useForm();

  // STATES
  const [state, setState] = React.useState<MinimalProductModalState>({ attributeGroups: [] });
  const [orgCatalog, setOrgCatalog] = React.useState<ICatalog>();
  // Add this state to track form values for conditional rendering
  const [formValues, setFormValues] = React.useState<Record<string, any>>({});

  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const currenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const allAttrGrpsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });
  const productCodesQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.productCode },
    { refetchOnMountOrArgChange: true }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${data?.product.id}` },
    { skip: !data }
  );
  const attributeGrpAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${state.product?.id}` },
    { skip: !state.product?.hasattributes, refetchOnMountOrArgChange: true }
  );
  const [saveSetupObject, { isLoading: saving }] = useUpsertSetupObjectMutation();
  const [postSetupObject, { isLoading: posting }] = usePostSetupObjectMutation();
  const [deleteSetupObjectById, { isLoading: deleting }] = useDeleteSetupObjectByIdsMutation();

  // Create a memoized metadata that only recalculates when transactionUnit changes
  const currentMetadata = React.useMemo(() => {
    return getTxAgentXMetadata({
      uoms: uomsQuery.data ?? [],
      currencies: currenciesQuery.data ?? [],
      selectionOptions: selectOptionsQuery.data ?? {},
      formValues: formValues
    });
  }, [uomsQuery.data, currenciesQuery.data, selectOptionsQuery.data, formValues.transactionUnit]); // Only depend on transactionUnit

  // Update the onValuesChange handler to track form values
  const handleValuesChange = (changedValues: Record<string, any>, allValues: Record<string, any>) => {
    // Only update formValues if transactionUnit has changed
    if (changedValues.transactionUnit !== undefined) {
      setFormValues(allValues);
    }
    onValuesChange?.(changedValues);
  };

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
    if (data) {
      const initialFormValues = {
        ...data.priceListItem,
        ...data.product,
        productCode: [data.product.productCode]
      };
      setFormValues(initialFormValues);
      productPriceForm.setFieldsValue(initialFormValues);
      setStateValue(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, productPriceForm]);

  React.useEffect(() => {
    if (initialValues) {
      const allValues = { ...initialValues, ...state.priceListItem, ...state.product };
      setFormValues(allValues);
      productPriceForm.setFieldsValue(allValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productPriceForm, initialValues]);

  React.useEffect(() => {
    if (templatesByProductIdQuery.data) {
      const template = templatesByProductIdQuery.data[0];
      setStateValue({ template });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templatesByProductIdQuery]);

  React.useEffect(() => {
    if (allAttrGrpsQuery.isSuccess && attributeGrpAssocsQuery.isSuccess) {
      const attributeGroups = map(attributeGrpAssocsQuery.data?.attributeGroups, (agTemplate) =>
        find(allAttrGrpsQuery.data, (ag) => ag.id == agTemplate.groupTemplateId)
      );
      productPriceForm.setFieldValue('attributeGroups', map(attributeGroups, 'id'));
      setStateValue({ attributeGroups });
    }
    // setStateValue
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allAttrGrpsQuery, attributeGrpAssocsQuery]);

  // METHODS
  const setStateValue = (vals: Partial<MinimalProductModalState>) => {
    setState((prev) => {
      const newData = { ...prev, ...vals };
      onDataChange?.(newData);
      return newData;
    });
  };

  const onSaveProductPrice = async () => {
    productPriceForm.validateFields();
    const values = { ...initialValues, ...productPriceForm.getFieldsValue() };
    console.log({ values });

    // Product
    const productFields = ['name', 'hasattributes', 'productCode'];
    const productValues = pick(values, productFields);
    const productRes = await saveSetupObject({
      pathName: ApiPathNames.Setup.products,
      payload: {
        ...data?.product,
        ...productValues,
        productCode: (() => {
          const baseCode = join(productValues.name.split(' '), '-');
          const existingCodes = productCodesQuery.data || [];

          // Check if code already exists
          if (!existingCodes.some((code: string) => code === baseCode)) {
            return baseCode;
          }

          // Add sequence number
          let sequence = 1;
          let newCode: string;
          do {
            newCode = `${baseCode}-${sequence}`;
            sequence++;
          } while (existingCodes.some((code: string) => code === newCode));
          return newCode;
        })()
      }
    }).unwrap();
    const saveProductSuccess = dispatchResponseMessage({ response: productRes, entity: 'Product' });
    if (!saveProductSuccess) return;
    const savedProduct = productRes.data;

    // PriceListItem
    const priceListItemFields = [
      'model',
      'priceType',
      'listPrice',
      'basePrice',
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
          defaultQuantity: 1,
          productType: ProductType.AgentX,
          ...data?.priceListItem,
          ...priceListItemValues,
          productId: savedProduct.id,
          productName: savedProduct.name,
          priceUOMName: foundPriceUOM?.name,
          rateMatrixEnabled: true,
          transactionUnit: values.transactionUnit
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

    const associatedAttributeGroups = await saveAttributeGroups({
      attributeGroupsId: values.attributeGroups,
      product: savedProduct
    });

    setStateValue({
      product: savedProduct,
      priceListItem: savedPLI,
      attributeGroups: associatedAttributeGroups
    });
    const productTemplate = templatesByProductIdQuery.data?.[0];
    if ((isFeatureX || isFeatureOffering || isAgentX || isAgentOffering) && !productTemplate) {
      // Upsert Product group-template record for current type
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

      setStateValue({ template: productTemplateResp.data[0] });
    }
  };

  const saveAttributeGroups = async ({ attributeGroupsId }: { attributeGroupsId: string[]; product?: Product }) => {
    if (!state.product) return;

    const initialAGsId = map(attributeGrpAssocsQuery.data?.attributeGroups, 'groupTemplateId');
    if (!isEmpty(initialAGsId)) {
      await deleteSetupObjectById({
        pathName: ApiPathNames.Setup.groupAssociations_by_associationIds,
        payload: initialAGsId
      });
    }
    if (!isEmpty(attributeGroupsId)) {
      const payload = map(attributeGroupsId, (id) => ({
        parentId: state.product?.id,
        childId: id,
        parentObject: 'Product',
        childObject: 'AttributeGroup'
      }));
      const associationResp: any = await postSetupObject({
        pathName: ApiPathNames.Setup.groupAssociation,
        payload
      });

      dispatchResponseMessage({ response: associationResp, entity: 'Product-Attribute-Groups', type: 'save' });
      attributeGrpAssocsQuery.refetch();

      return map(attributeGroupsId, (id) => find(allAttrGrpsQuery.data, (ag) => ag.id === id));
    }
  };

  const _onCancel = () => {
    onCancel?.(state);
  };

  let sections: ScrollSpyProps['sections'] = [
    {
      id: INFORMATION,
      name: INFORMATION,
      collapseProps: {
        description: `Let's fill out the basic information of the Product`,
        tokenColorKey: 'colorPrimary'
      }
    }
  ];
  if (state.product && state.priceListItem) {
    sections.push({
      id: MATRICES,
      name: MATRICES,
      collapseProps: { description: 'Configure Matrices for Product', tokenColorKey: 'green6' }
    });
  }
  if (additionalSections) {
    additionalSections.forEach(({ order, ...sec }) => {
      sections.splice(order ?? sections.length, 0, {
        id: sec.title,
        name: sec.title,
        collapseProps: { ...sec }
      });
    });
  }

  sections = sections.filter((sec) => !hiddenSections?.includes(sec.id));

  return (
    <Modal open title={['Product']} hideFooter {...modalProps} onCancel={_onCancel}>
      {(maxHeight: string) => (
        <div style={{ height: maxHeight, gap: 20 }}>
          {(posting || saving || deleting || savingCostComps) && <Loading />}
          <ScrollSpy
            type={ScrollSpyType.PROGRESS}
            fullName
            sections={sections.map((sec) => ({
              ...sec,
              collapseProps: { ...sec.collapseProps, borderPosition: 'borderTop' }
            }))}
            childRenderer="collapse"
          >
            {sections.map((section) => {
              if (section.id === INFORMATION) {
                return (
                  <>
                    <Form
                      key={section.id}
                      form={productPriceForm}
                      metadata={currentMetadata
                        .filter(
                          (f) =>
                            ![
                              'hasattributes',
                              'rateMatrixEnabled',
                              'hasPricing',
                              'productCode',
                              'model',
                              'productType',
                              'attributeGroups',
                              'listPrice', // Keep listPrice filtered out since it's rendered elsewhere
                              ...(hiddenFields ?? [])
                            ].includes(f.name as string)
                        )
                        .concat(additionalMetadata ?? [])}
                      onValuesChange={handleValuesChange}
                    />
                    <Flex className="w-full mt-3 justify-end">
                      <Button
                        size="large"
                        type="primary"
                        onClick={onSaveProductPrice}
                        loading={posting || saving || deleting}
                      >
                        Save
                      </Button>
                    </Flex>
                  </>
                );
              }
              if (section.id === MATRICES) {
                return (
                  <React.Fragment key={section.id}>
                    {state.priceListItem && (
                      <div className="h-[400px]">
                        <MatrixCollapse priceListItem={state.priceListItem} minimalMatrix />
                      </div>
                    )}
                  </React.Fragment>
                );
              }

              return section.collapseProps!.children;
            })}
          </ScrollSpy>
        </div>
      )}
    </Modal>
  );
};
