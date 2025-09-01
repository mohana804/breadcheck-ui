/* eslint-disable no-unused-vars */
'use client';
import React, { useState } from 'react';

import { startCase } from 'lodash';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import StepButtons from '@/components/common/StepButtons';
import { ApiPathNames } from '@/constants/entity';
import { ProductRenderType } from '@/constants/renderType';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useDeleteSetupObjectByIdsMutation } from '@/redux/actions';
import setupAPI, { useDeleteSetupObjectMutation } from '@/redux/actions/setupAPI';
import { Mode } from '@/types/modal';
import { IPriceListItem } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct, ProductType, StepType } from '@/types/setup/product';

import PricingModal from '../../productv2/pricing/PricingModal';
import { Product } from '../../productv2/type/product.type';
import AgentPropertiesView from '../agentX/AgentPropertiesView';
import MatrixForm from '../form/MatrixForm';
import CommonMatrixTable from '../matrix/CommonMatrixTable';
import ProductRelationTable from '../ProductRelationTable';

type Props = {
  product: IProduct | Product;
  currentStep: number;
  stepsCount: number;
  featureOfferingTemplate?: IGroupTemplate;
  agentOfferingTemplate?: IGroupTemplate;
  // eslint-disable-next-line no-unused-vars
  handleStepChange: (action: string, type: string) => any;
  onCancel: () => any;
  setTitle: React.Dispatch<React.SetStateAction<string[]>>;
  // eslint-disable-next-line no-unused-vars
  onSuccess?: (params: {
    productTemplate?: IGroupTemplate;
    priceListItem: IPriceListItem;
    costProfileProductsId: string[];
  }) => void;
};
const PricingStep: React.FC<Props> = ({
  currentStep,
  product,
  stepsCount,
  // featureOfferingTemplate,
  // agentOfferingTemplate,
  onCancel,
  setTitle,
  handleStepChange,
  onSuccess
}) => {
  const dispatch = useAppDispatch();

  const [mode, setMode] = useState<Mode>(Mode.Create);
  const [selectedRowPLI, setSelectedRowPLI] = useState<IPriceListItem>();
  const [selectedRowDetail, setSelectedRowDetail] = useState<any>();
  const [triggerRefetchMatrix, setTriggerRefetchMatrix] = useState(0);
  const [triggerRefetchPLIs, setTriggerRefetchPLIs] = useState(0);
  const [openedForm, setOpenedForm] = useState<'pli' | 'matrix' | 'delete-pli' | 'delete-matrix'>();
  // eslint-disable-next-line no-unused-vars
  const [productType, setProductType] = useState<string>();

  const [deletePLI, { isLoading: deletingPli }] = useDeleteSetupObjectMutation();
  const [deleteMatrix, { isLoading: deletingMatrix }] = useDeleteSetupObjectByIdsMutation();

  const handleAddPLI = () => {
    setOpenedForm('pli');
    setSelectedRowPLI(undefined);
    setTitle((prev) => [...prev, 'Add PLI']);
  };

  const handleAddDetailRow = (entity: 'matrix', pli: any) => {
    setOpenedForm(entity);
    setSelectedRowPLI(pli);
    setSelectedRowDetail(null);
    setTitle((prev) => [...prev, `Add ${startCase(entity)}`]);
  };

  const handleCancel = () => {
    setTitle((prev) => {
      const clone = [...prev];
      clone.pop();
      return clone;
    });

    setTriggerRefetchMatrix((prev) => prev + 1);
    setOpenedForm(undefined);
  };

  const handlePliRowClick = (data: any, type: Mode) => {
    setMode(type);
    if (type === Mode.Edit) {
      setTitle((prev) => [...prev, `Edit ${data.name}`]);
      setSelectedRowPLI(data);
      setOpenedForm('pli');
    } else if (type === Mode.Delete) {
      setSelectedRowPLI(data);
      setOpenedForm('delete-pli');
    }
  };

  const handleClickRowDetail = (entity: 'matrix', data: any, pli: any, type: Mode) => {
    // console.log({ entity, data, type });

    if (type === Mode.Edit) {
      setTitle((prev) => [...prev, `Edit ${data.name}`]);
      setSelectedRowPLI(pli);
      setSelectedRowDetail(data);
      setOpenedForm(entity);
    } else if (type === Mode.Delete) {
      // console.log(data);
      setOpenedForm(`delete-${entity}`);
      setSelectedRowDetail(data);
    }
  };

  const handleSubmitSuccess = (params: {
    productTemplate?: IGroupTemplate;
    priceListItem: IPriceListItem;
    costProfileProductsId: string[];
  }) => {
    console.log('pricing step', params);
    setProductType(params.priceListItem.productType);
    onSuccess?.(params);
    setTriggerRefetchPLIs((prev) => prev + 1);
  };

  const handleConfirmDelete = async () => {
    if (openedForm === 'delete-pli') {
      await deletePLI({
        model: selectedRowPLI?.model,
        pathName: ApiPathNames.Setup.priceListItem_batch_delete,
        payload: [selectedRowPLI!.id]
      });
    } else if (openedForm === 'delete-matrix') {
      await deleteMatrix({
        getAllPathName: ApiPathNames.Setup.rateMatrix,
        model: selectedRowPLI!.model,
        pathName: ApiPathNames.Setup.rateMatrix,
        payload: [selectedRowDetail?.id]
      });
      await dispatch(
        setupAPI.endpoints.getSetupObject.initiate(
          { pathName: `${ApiPathNames.Setup.rateMatrix_by_PLI}/${selectedRowPLI!.id}` },
          { forceRefetch: true }
        )
      );
    }
    setTriggerRefetchPLIs((prev) => prev + 1);
    setOpenedForm(undefined);
  };

  const handleNext = () => {
    handleStepChange('next', StepType.Pricing);
  };

  const priceDetailRenderer: React.FC<any> = ({ pli, onEdit }) => {
    // console.log(pli);
    return (
      <div className="p-4 h-full">
        {/* <ProductRelationTable {...props} showTitle={true} triggerRefetch={triggerRefetchMatrix} /> */}
        {pli.productType === ProductType.AgentX && <AgentPropertiesView priceListItem={pli} />}
        {pli?.rateMatrixEnabled && (
          <CommonMatrixTable
            priceListItem={pli}
            onEdit={onEdit}
            triggerRefetch={triggerRefetchMatrix}
            onAdd={() => handleAddDetailRow('matrix', pli)}
          />
        )}
      </div>
    );
  };

  return openedForm === 'pli' ? (
    <>
      {/* <PricingForm
        mode={mode}
        pli={selectedRowPLI}
        product={product}
        productTemplate={featureOfferingTemplate || agentOfferingTemplate}
        onCancel={handleCancel}
        onSubmitSuccess={handleSubmitSuccess}
        onUpsertTemplateSuccess={onUpsertTemplateSuccess}
      /> */}
      <PricingModal
        product={product as Product}
        onClose={handleCancel}
        initialValues={selectedRowPLI}
        onSavePriceListItemSuccess={handleSubmitSuccess}
      />
    </>
  ) : openedForm === 'matrix' ? (
    <>
      <MatrixForm
        matrix={selectedRowDetail}
        pli={selectedRowPLI}
        product={product}
        onCancel={handleCancel}
        setTitle={setTitle}
      />
    </>
  ) : (
    <>
      <ModalConfirm
        type="Delete"
        entity={openedForm === 'delete-pli' ? 'Price List Item' : 'Matrix'}
        name={openedForm === 'delete-pli' ? selectedRowPLI?.name : selectedRowDetail?.name}
        open={!!openedForm && ['delete-pli', 'delete-matrix'].includes(openedForm)}
        loading={deletingMatrix || deletingPli}
        onCancel={() => setOpenedForm(undefined)}
        onConfirm={handleConfirmDelete}
      />
      <div style={{ height: 'calc(100% - 48px)' }}>
        <ProductRelationTable
          product={product}
          relatedEntityType={ProductRenderType.Pricing}
          onEdit={(data: any) => handlePliRowClick(data, Mode.Edit)}
          onDelete={(data: any) => handlePliRowClick(data, Mode.Delete)}
          onAddRelatedEntity={handleAddPLI}
          rowDetailRenderer={priceDetailRenderer}
          triggerRefetch={triggerRefetchPLIs}
          rowDetailParams={(params: any) => ({
            product: product,
            pli: params.data,
            relatedEntityType: ProductRenderType.AssociatedMatrices,
            onEdit: (data: any) => handleClickRowDetail('matrix', data, params.data, Mode.Edit),
            onDelete: (data: any) => handleClickRowDetail('matrix', data, params.data, Mode.Delete),
            onAddRelatedEntity: () => handleAddDetailRow('matrix', params.data)
          })}
        />
      </div>

      <div className="mt-3">
        <StepButtons
          nextText={currentStep === stepsCount - 1 ? 'Save' : 'Next'}
          onBack={() => handleStepChange('back', StepType.Pricing)}
          onNext={handleNext}
          onCancel={onCancel}
        />
      </div>
    </>
  );
};

export default PricingStep;
