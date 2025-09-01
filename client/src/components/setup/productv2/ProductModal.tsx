import React from 'react';

import { AppstoreOutlined, DollarCircleOutlined, ExperimentOutlined, GatewayOutlined } from '@ant-design/icons';
import { GridApi } from 'ag-grid-community';
import { Form as AntForm, Button, Flex, theme } from 'antd';
import { filter, find, isEmpty, map } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import CollapseBox from '@/components/common/form/CollapseBox';
import Form from '@/components/common/form/Form';
import { generateModalTitle } from '@/components/common/modal/helper';
import { getColumn } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllSetupObjectsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { IPriceListItem, IPriceProduct, ProductType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

import { ATTRIBUTES, FEATURES, INFORMATION, PRICING } from './constants';
import FeaturesTable from './feature/FeaturesTable';
import { isProductType } from './helper';
import { getProductMetadata } from './metadata/product';
import PricingTable from './pricing/PricingTable';
import { Product } from './type/product.type';
import { mapProductPayload } from '../product/form/productFormHelper';

export type ProductModalState = {
  features: (IPriceProduct & { isAddon: boolean; isDefaultAddon: boolean })[];
  product?: Product;
  template?: IGroupTemplate;
  priceListItem?: IPriceListItem;
  attributeGroups: IGroupTemplate[];
};

export type ProductModalProps = {
  product?: Product;
  productType?: ProductType; // when this prop is set, productType won't be changed by user
  hasFeatures?: boolean;
  initialValues?: Partial<Product>; // this prop only works when productId is not set
  parentProductId?: string; // when this prop is set, parent featurex/agentx won't be changed by user
  onSave?: (params: Partial<ProductModalState>, isSaveAll: boolean) => void; // eslint-disable-line no-unused-vars
  onClose: () => void;
};

const ProductModal: React.FC<ProductModalProps> = ({
  product,
  productType,
  hasFeatures,
  initialValues,
  parentProductId,
  onSave: onSaveProp,
  onClose
}) => {
  const { token } = theme.useToken();
  const [productForm] = AntForm.useForm();
  const featuresGridApi = React.useRef<GridApi | null>(null);

  // STATES
  const [state, setState] = React.useState<ProductModalState>({ features: [], attributeGroups: [] });
  const [savingProduct, setSavingProduct] = React.useState<boolean>(false);

  // QUERY - MUTATION
  const allProductsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.products });
  const allAttrGrpsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });
  const productCodesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productCode });
  const allProductFamilyQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productFamily });

  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${state.product?.id}` },
    { skip: !state.product, refetchOnMountOrArgChange: true }
  );
  const attributeGrpAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${state.product?.id}` },
    { skip: !state.product?.hasattributes, refetchOnMountOrArgChange: true }
  );
  const featureAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureOffering_groupTemplate}/${state.template?.id}` },
    {
      skip:
        !state.template ||
        ([ProductType.FeatureOffering, ProductType.FeatureX] as string[]).includes(state.template?.type),
      refetchOnMountOrArgChange: true
    }
  );

  const [postSetupObject, { isLoading: isPostingSetupObject }] = usePostSetupObjectMutation();
  const [upsertSetupObject] = useUpsertSetupObjectMutation();
  const [deleteSetupObjectById] = useDeleteSetupObjectByIdsMutation();

  // EFFECTS
  React.useEffect(() => {
    if (product) {
      setStateValue({ product });
    }
  }, [product]);

  React.useEffect(() => {
    if (templatesByProductIdQuery.data) {
      const template = templatesByProductIdQuery.data[0];
      setStateValue({ template });
    }
  }, [templatesByProductIdQuery]);

  React.useEffect(() => {
    if (productCodesQuery.isSuccess && (state.product || initialValues)) {
      const productData = state.product ? state.product : initialValues;
      if (productData) {
        productForm.setFieldsValue({
          ...productData,
          productCode: productData.productCode ? [productData.productCode] : []
        });
      }
    }
  }, [state, productForm, initialValues, productCodesQuery]);

  React.useEffect(() => {
    if (allAttrGrpsQuery.isSuccess && attributeGrpAssocsQuery.isSuccess) {
      const attributeGroups = map(attributeGrpAssocsQuery.data?.attributeGroups, (agTemplate) =>
        find(allAttrGrpsQuery.data, (ag) => ag.id == agTemplate.groupTemplateId)
      );
      setStateValue({ attributeGroups: attributeGroups });
    }
    // setStateValue
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allAttrGrpsQuery, attributeGrpAssocsQuery]);

  // METHODS
  const setStateValue = (vals: Partial<ProductModalState>) => {
    setState((prev) => ({ ...prev, ...vals }));
  };

  const onSaveProduct = async (formValues: any) => {
    setSavingProduct(true);
    const mappedPayload = mapProductPayload({
      payload: formValues,
      allProductFamilyItems: allProductFamilyQuery.data
    });
    const payload = {
      isACtive: true,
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
      onSaveProp?.({ product: savedProduct, priceListItem: state.priceListItem }, false);
      productCodesQuery.refetch();
    }
    setSavingProduct(false);
  };

  const onSavePriceListItemSuccess = (params: { productTemplate?: IGroupTemplate; priceListItem: IPriceListItem }) => {
    onSaveProp?.({ product: state.product, priceListItem: params.priceListItem }, false);
    setStateValue({ template: params.productTemplate, priceListItem: params.priceListItem });
  };

  const onSave = async () => {
    const { product, priceListItem, attributeGroups } = state;
    if (!product || !priceListItem) {
      return;
    }

    // Handle product-attribute-groups association:
    // First, need to delete all existing associations,
    // then create new associations (previously deleted and newly added)
    if (product.hasattributes) {
      const initialAGsId = map(attributeGrpAssocsQuery.data?.attributeGroups, 'groupTemplateId');
      if (!isEmpty(initialAGsId)) {
        await deleteSetupObjectById({
          pathName: ApiPathNames.Setup.groupAssociations_by_associationIds,
          payload: initialAGsId
        });
      }
      if (!isEmpty(attributeGroups)) {
        const payload = map(attributeGroups, (ag) => ({
          parentId: product.id,
          childId: ag.id,
          parentObject: 'Product',
          childObject: 'AttributeGroup'
        }));
        const associationResp: any = await postSetupObject({
          pathName: ApiPathNames.Setup.groupAssociation,
          payload
        });
        dispatchResponseMessage({ response: associationResp, entity: 'Product-Attribute-Groups', type: 'save' });
      }
    }

    // Handle feature-associations
    let _features: (IPriceProduct & { isAddon: boolean; isDefaultAddon: boolean })[] = [];
    if (featuresGridApi.current && state.template) {
      const _selectedFeatures = featuresGridApi.current.getSelectedRows();
      _features = _selectedFeatures.map((f) => ({
        product: find(allProductsQuery.data, (p) => p.id === f.productId),
        priceListItem: f,
        isAddon: f.isAddon,
        isDefaultAddon: f.isDefaultAddon
      }));
      if (!isEmpty(_selectedFeatures)) {
        const featureIds: string[] = map(_selectedFeatures, 'productId');
        const addOnFeatureIds: string[] = map(
          filter(_selectedFeatures, (f) => f.isAddon && !f.isDefaultAddon),
          'productId'
        );
        const defaultAddOnFeatureIds: string[] = map(
          filter(_selectedFeatures, (f) => f.isAddon && f.isDefaultAddon),
          'productId'
        );
        const associationResponse: any = await postSetupObject({
          pathName: ApiPathNames.Setup.featureOffering,
          payload: {
            name: state.template?.name,
            groupTemplateId: state.template?.id,
            featureIds,
            addOnFeatureIds,
            defaultAddOnFeatureIds
          }
        });
        dispatchResponseMessage({
          response: associationResponse,
          entity: 'Feature Group Association',
          type: 'save'
        });
      }
    }
    onSaveProp?.({ ...state, features: _features }, true);
    // refetch data
    productForm.resetFields();
    setState({ features: [], attributeGroups: [] });
    onClose();
  };

  const modalTitle = product ? ['Edit Product', product.name] : ['Product Creation'];
  return (
    <Modal
      open
      onCancel={onClose}
      title={generateModalTitle(modalTitle)}
      okText="Save"
      okButtonProps={{ loading: isPostingSetupObject, onClick: onSave }}
    >
      <div className="[&>*]:mb-4">
        {/* Product Section */}
        <CollapseBox
          title={INFORMATION}
          color="colorPrimary"
          skeleton={productCodesQuery.isFetching}
          titleIcon={<AppstoreOutlined className="text-[16px]" />}
          description="Let’s fill out the basic information of the Product"
          borderPosition="borderTop"
        >
          <Form
            form={productForm}
            fields={getProductMetadata({
              productCodes: productCodesQuery.data ?? [],
              productCode: state.product?.productCode
            })}
            hideBtns
            onFinish={onSaveProduct}
          />
          <Button className="w-full" type="primary" onClick={productForm.submit} loading={savingProduct}>
            Save
          </Button>
        </CollapseBox>

        {/* Pricing Section */}
        <CollapseBox
          title={PRICING}
          color="orange7"
          titleIcon={<DollarCircleOutlined className="text-[16px]" />}
          description="Configure Pricing for Product"
          borderPosition="borderTop"
        >
          {state.product ? (
            <PricingTable
              product={state.product}
              productType={productType}
              parentProductId={parentProductId}
              getPriceListItem={(priceListItem) => setStateValue({ priceListItem })}
              {...{ onSavePriceListItemSuccess }}
            />
          ) : (
            <Flex vertical className="items-center">
              <Text>
                Please click <strong style={{ color: token.colorPrimary }}>Save</strong> button in Information first to
                create price list item for Product
              </Text>
            </Flex>
          )}
        </CollapseBox>

        {/* Attribute Section */}
        {state.product && state.product.hasattributes && (
          <CollapseBox
            title={ATTRIBUTES}
            color="cyan7"
            skeleton={allAttrGrpsQuery.isFetching || attributeGrpAssocsQuery.isFetching}
            titleIcon={<ExperimentOutlined className="text-[16px]" />}
            description="Configure Attributes for Product"
            borderPosition="borderTop"
          >
            <div className="h-[400px]">
              <CommonDragDropGrids
                entityName="AG"
                dragDropData={allAttrGrpsQuery.data}
                selectedRows={state.attributeGroups}
                uniqueFieldName="id"
                sourceGridColumns={[getColumn('name', 'Available AGs', 150)]}
                setSelectedRows={(ags) => setStateValue({ attributeGroups: ags })}
                dropGridColumns={[getColumn('name', 'Associated AGs', 150)]}
              />
            </div>
          </CollapseBox>
        )}

        {/* Features Section */}
        {state.template && (isProductType(state.template?.type, ProductType.FeatureOffering) || hasFeatures) && (
          <CollapseBox
            title={FEATURES}
            color="red7"
            skeleton={featureAssocsQuery.isFetching}
            titleIcon={<GatewayOutlined className="text-[16px]" />}
            description="Configure Features for Product"
            borderPosition="borderTop"
          >
            <div className="h-[400px]">
              <FeaturesTable productTemplate={state.template} onGridReady={(e) => (featuresGridApi.current = e.api)} />
            </div>
          </CollapseBox>
        )}
      </div>
    </Modal>
  );
};

export default ProductModal;
