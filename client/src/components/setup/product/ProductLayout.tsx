'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Dropdown } from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { filter, map, startCase } from 'lodash';
import { usePathname, useRouter } from 'next/navigation';

import { generateModalTitle } from '@/components/common/modal/helper';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import Modal from '@/components/custom/Modal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ProductRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetSetupObjectQuery,
  useUpsertProductBundleMutation
} from '@/redux/actions';
import setupAPI from '@/redux/actions/setupAPI';
import { Mode } from '@/types/modal';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct } from '@/types/setup/product';

import MatrixForm from './form/MatrixForm';
import PricingForm from './form/PricingForm';
import ProductModalForm from './ProductModalForm';
import AttributeStep from './stepper/AttributeStep';
import OptionStep from './stepper/OptionStep';
import AttributeGroupFormModal from '../attributeGroup/FormModal';
import ProductTemplateModal from '../productv2/ProductTemplateModal';

type Props = {
  breadcrumb?: ItemType[];
  children: React.ReactNode;
  editedData: any;
  detailName?: string;
  matrix?: any;
  mode?: Mode;
  openedFormType: ProductRenderType;
  attrGrpTemplate?: IGroupTemplate;
  optionGrpTemplate?: IGroupTemplate;
  pli?: any;
  product?: IProduct;
  isOpenAGModal?: boolean;

  onBack?: () => any;
  onClickEdit?: () => any;
  onCloseModal: () => any;
  onClickDelete?: () => any;
  onRefetchData?: () => any;
  onClickDiagram?: () => any;
  onCloseAGModal?: () => any;
};

const ProductLayout: React.FC<Props> = ({ children, ...props }) => {
  const {
    breadcrumb,
    detailName,
    editedData,
    mode: modeProp,
    matrix,
    attrGrpTemplate,
    optionGrpTemplate,
    pli,
    product,
    openedFormType,
    isOpenAGModal,
    onBack,
    onClickEdit,
    onCloseModal,
    onClickDelete,
    onRefetchData,
    onClickDiagram,
    onCloseAGModal
  } = props;

  const dispatch = useAppDispatch();
  // eslint-disable-next-line no-unused-vars
  // console.log(product);

  const router = useRouter();
  const pathname = usePathname();
  const [mode, setMode] = useState<Mode>();
  const [openTemplateProductModal, setOpenTemplateProductModal] = useState<boolean>(false);
  const [formType, setFormType] = useState<ProductRenderType>(ProductRenderType.Product);
  const [tabModalTitle, setTabModalTitle] = useState<string[]>(['Product', 'Create']);

  const optionGroupsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${optionGrpTemplate?.id}` },
    { skip: !optionGrpTemplate?.id }
  );
  const attrGroupsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${attrGrpTemplate?.id}` },
    { skip: !attrGrpTemplate?.id }
  );
  const [deletePLI, { isLoading: deletingPli }] = useDeleteSetupObjectByIdsMutation();
  const [deleteMatrix, { isLoading: deletingMatrix }] = useDeleteSetupObjectByIdsMutation();
  const [deleteProduct, { isLoading: deletingProduct }] = useDeleteSetupObjectByIdsMutation();
  //const [upsertProdBundle, { isLoading: upsertingProdBundle }] = useUpsertProductBundleMutation();
  const [deleteAssociation, { isLoading: deletingAssociation }] = useUpsertProductBundleMutation();

  useEffect(() => {
    setMode(modeProp);
  }, [modeProp]);

  useEffect(() => {
    let editedName = '';
    if (openedFormType === ProductRenderType.AssociatedMatrices) {
      editedName = matrix?.name || '';
    } else if (openedFormType === ProductRenderType.Pricing) {
      editedName = pli?.name || editedData?.name || '';
    }
    // eslint-disable-next-line no-unused-vars
    setTabModalTitle(([type, m, ...rest]) =>
      [ProductRenderType.Attributes, ProductRenderType.Options].includes(openedFormType)
        ? [type]
        : [type, mode === Mode.Create ? 'Create' : `Edit ${editedName}`, ...rest]
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, matrix, pli]);

  useEffect(() => {
    setFormType(openedFormType);
    // eslint-disable-next-line no-unused-vars
    setTabModalTitle(([_, ...rest]) => [startCase(openedFormType), ...rest]);
  }, [openedFormType]);

  const handleCloseModal = () => {
    setMode(undefined);
    onCloseModal();
    onRefetchData?.();
    // if ([ProductRenderType.Options].includes(openedFormType)) {
    // }
    if (formType === ProductRenderType.Attributes) {
      onCloseAGModal?.();
    }
  };

  const handleAddProduct = () => {
    setMode(Mode.Create);
    setFormType(ProductRenderType.Product);
  };

  const handleConfirmDelete = async () => {
    let entity = '';
    let response: any;
    let name = editedData?.name;

    if (formType === ProductRenderType.Product) {
      response = await deleteProduct({
        model: pli?.model,
        payload: [editedData?.id],
        pathName: ApiPathNames.Setup.products,
        getAllPathName: ApiPathNames.Setup.products
      });
      await dispatch(setupAPI.endpoints.getAllSetupObjects.initiate({ pathName: ApiPathNames.Setup.productFamily }));
      entity = 'Product';
    } else if (formType === ProductRenderType.Pricing) {
      response = await deletePLI({
        model: pli?.model,
        payload: [editedData.id],
        pathName: ApiPathNames.Setup.priceListItemByIds
      });
      entity = 'Product-Price List Item';
    } else if (formType === ProductRenderType.Attributes) {
      response = await deleteAssociation({
        payload: map(
          filter(attrGroupsQuery?.data?.attributeGroups, (AG: any) => AG.id !== editedData.id),
          (ag) => ag.id
        ),
        pathName: ApiPathNames.Setup.groupAssociations_by_associationIds
      });
      entity = 'Product-Attribute association';
    } else if (formType === ProductRenderType.AssociatedMatrices) {
      response = await deleteMatrix({
        getAllPathName: ApiPathNames.Setup.rateMatrix,
        model: pli?.model,
        payload: [editedData?.id],
        pathName: ApiPathNames.Setup.rateMatrix
      });
      entity = 'Matrix association';
    } else if (formType === ProductRenderType.Options) {
      entity = 'Options Group';
      // response = await upsertProdBundle({
      //   model: null,
      //   payload: {
      //     hasattributes: product?.hasattributes,
      //     id: product?.id,
      //     optionGroups: filter(productBundleQuery?.data?.optionGroups, (OG: any) => OG.id !== editedData.id)
      //   }
      // });
      response = await deleteAssociation({
        payload: map(
          filter(optionGroupsQuery?.data?.optionGroups, (OG: any) => OG.id !== editedData.id),
          (og) => og.id
        ),
        pathName: ApiPathNames.Setup.groupAssociations_by_associationIds
      });
    }

    dispatchResponseMessage({ response, entity, name, type: 'delete' });
    onCloseModal?.();
    onRefetchData?.();
    onBack?.();
  };

  // eslint-disable-next-line no-unused-vars
  const handleSubmitSuccess = async (payload: any) => {
    // const prodAssc = find(allProductAttrGrpsQuery?.data, (e) => e?.productId === product?.id);

    // if (prodAssc) {
    //   const updatedAttributeGroups = prodAssc?.attributeGroups.map((AG: any) => (AG.id === payload.id ? payload : AG));
    //   const payloadPAG = {
    //     ...prodAssc,
    //     attributeGroups: updatedAttributeGroups,
    //     productId: product?.id,
    //     productName: product?.name
    //   };
    //   await upsertProductAttrGroup({ model: pli?.model, payload: payloadPAG });
    // }
    onCloseModal?.();
    handleCloseModal();
  };

  const onSearchBundle = () => {
    router.push('product/searchBundle');
  };

  return (
    <>
      {mode && isOpenAGModal && (
        <AttributeGroupFormModal
          mode={mode}
          open={isOpenAGModal}
          editedData={editedData}
          onClose={handleCloseModal}
          onSubmitSuccess={handleSubmitSuccess}
        />
      )}

      {formType === ProductRenderType.Product && (mode === Mode.Create || mode === Mode.Edit) && (
        <ProductModalForm
          mode={mode}
          open={!!mode}
          pli={pli}
          product={mode === Mode.Create ? null : (product ?? null)}
          onClose={handleCloseModal}
          onRefetch={onRefetchData}
        />
      )}

      {openTemplateProductModal && <ProductTemplateModal onClose={() => setOpenTemplateProductModal(false)} />}

      {formType !== ProductRenderType.Product && mode && !isOpenAGModal && (
        <Modal
          width={1050}
          title={generateModalTitle(tabModalTitle)}
          open={!!(mode && mode !== Mode.Delete)}
          footer={null}
          onCancel={handleCloseModal}
        >
          <div style={{ height: 'calc(100vh - 190px)' }}>
            {formType === ProductRenderType.Pricing && (
              <PricingForm
                mode={mode}
                pli={editedData}
                product={product}
                onCancel={handleCloseModal}
                onSubmitSuccess={handleCloseModal}
              />
            )}
            {formType === ProductRenderType.AssociatedMatrices && (
              <MatrixForm
                pli={pli}
                matrix={matrix}
                product={product}
                setTitle={setTabModalTitle}
                onCancel={handleCloseModal}
                hideSteps={tabModalTitle.length !== 2}
              />
            )}
            {formType === ProductRenderType.Attributes && product && (
              <AttributeStep currentStep={0} stepsCount={1} onCancel={handleCloseModal} product={product} />
            )}
            {formType === ProductRenderType.Options && product && (
              <OptionStep
                currentStep={0}
                stepsCount={1}
                product={product}
                optionGrpTemplate={optionGrpTemplate}
                onCancel={handleCloseModal}
              />
            )}
          </div>
        </Modal>
      )}

      {product && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={editedData?.name || (product.name as string)}
          entity={startCase(formType)}
          loading={deletingProduct || deletingPli || deletingMatrix || deletingAssociation}
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div style={{ overflow: 'hidden', height: '100%' }}>
        <CommonPageLayout
          headingProps={{
            title: detailName || 'Product',
            onBack,
            entityName: EntityNames.Setup.product,
            breadcrumb,
            buttons: [
              ...(pathname === RouteNames.Setup.product
                ? [
                    <Button
                      size="large"
                      key="search-product-bundle-button"
                      icon={<SearchOutlined />}
                      onClick={onSearchBundle}
                    >
                      Search
                    </Button>,
                    <Dropdown
                      key="add-product-button"
                      menu={{
                        items: [
                          {
                            key: 'create-product',
                            onClick: handleAddProduct,
                            label: 'Create a product'
                          },
                          {
                            key: 'template-product',
                            onClick: () => setOpenTemplateProductModal(true),
                            label: 'Create from template'
                          }
                        ]
                      }}
                    >
                      <Button size="large" icon={<PlusOutlined />} type="primary">
                        Product
                      </Button>
                    </Dropdown>
                  ]
                : [])
            ],
            iconButtons: (common) => [
              ...(onClickEdit ? [common.onEdit(onClickEdit)] : []),
              ...(onClickDiagram ? [common.onGraph(onClickDiagram)] : []),
              ...(onClickDelete ? [common.onDelete(onClickDelete)] : [])
            ]
          }}
        >
          {children}
        </CommonPageLayout>
      </div>
    </>
  );
};

export default ProductLayout;
