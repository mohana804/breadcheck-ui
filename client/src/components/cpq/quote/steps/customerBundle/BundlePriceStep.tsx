import React, { useEffect, useRef, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { Form as AntForm } from 'antd';
import { find, flatMap, isEmpty, map } from 'lodash';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import Loading from '@/components/common/loading/Loading';
import { getCustomerBundlePricingMetadata } from '@/components/common/metadata/cpq/quote/customerBundlePricing';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import MatrixForm from '@/components/setup/product/form/MatrixForm';
import ProductRelationTable from '@/components/setup/product/ProductRelationTable';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { ProductRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetSelectOptionsQuery,
  useUpsertPriceListItemMutation
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { ProductModelType, ProductType } from '@/types/setup';

import { EditedBundle } from '../../modal/CustomerBundleModal';

type Props = {
  editedBundle?: EditedBundle;
  onCancel: () => any;
  onNextStep: () => any;
  onBackStep: () => any;
  setEditedBundle: React.Dispatch<React.SetStateAction<EditedBundle | undefined>>;
};

const BundlePriceStep: React.FC<Props> = ({ editedBundle, onCancel, onNextStep, onBackStep, setEditedBundle }) => {
  const { addingToBag, deleting } = useCatalog();
  const gridRef = useRef<GridApi | null>(null);
  const [form] = AntForm.useForm();

  const [mode, setMode] = useState<Mode>();
  const [openedModal, setOpenedModal] = useState<'matrix' | 'delete-matrix'>();
  const [selectedMatrix, setSelectedMatrix] = useState<any>();

  const selectionsQuery = useGetSelectOptionsQuery({});
  const [upsertPLI, { isLoading: upsertingPLI }] = useUpsertPriceListItemMutation();
  const [deleteMatrix, { isLoading: deletingMatrix }] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    form.setFieldValue('optionGroupname', editedBundle?.optionGroup?.name);
  }, [editedBundle, form]);

  const handleNextStep = async () => {
    const optionGroupName = form.getFieldValue('optionGroupname');

    const parentCustomerBundleId =
      editedBundle?.product?.id ||
      editedBundle?.lineItems?.find((item) => item.productType == ProductType.CustomerBundle)?.productId;

    const optionPLIPayload: any[] = [];
    const allNodes = gridRef.current?.getRenderedNodes() || [];
    const allOptions = editedBundle?.options || [];
    if (!isEmpty(allOptions)) {
      for (const option of allOptions) {
        const rowData = find(allNodes, (node) => node.data?.rowId === option.product.id)?.data;

        optionPLIPayload.push(
          {
            ...option.priceListItem,
            adjustmentType: rowData.adjustmentType == '--Empty--' ? null : rowData.adjustmentType,
            adjustmentValue: rowData.adjustmentValue,
            model: ProductModelType.Subscription,
            productId: option.product.id,
            productName: option.product.name,
            parentId: parentCustomerBundleId,
            currencyId: editedBundle?.priceListItem?.currencyId,
            accountId: editedBundle?.accountId,
            productType: ProductType.CustomerBundleOption,
            parentBundleId: parentCustomerBundleId,
            parentProductId: parentCustomerBundleId
          },
          ...map(option.options, (c) => {
            const childRowdata = find(
              allNodes,
              (node) => node.data?.rowId === option.product.id + '_' + c.product.id
            )?.data;

            return {
              ...c.priceListItem,
              adjustmentType: childRowdata.adjustmentType == '--Empty--' ? null : childRowdata.adjustmentType,
              adjustmentValue: childRowdata.adjustmentValue,
              model: ProductModelType.Subscription,
              productId: c.product.id,
              productName: c.product.name,
              parentId: parentCustomerBundleId,
              currencyId: editedBundle?.priceListItem?.currencyId,
              accountId: editedBundle?.accountId,
              productType: ProductType.CustomerBundleOption,
              parentBundleId: parentCustomerBundleId,
              parentProductId: option.product.id
            };
          })
        );
      }
    }
    console.log({ optionPLIPayload, editedBundle });
    // console.log(gridRef.current?.getRenderedNodes());

    const pliResponse: any = await upsertPLI({ model: ProductModelType.Subscription, payload: optionPLIPayload });
    const success = dispatchResponseMessage({
      response: pliResponse,
      type: 'save',
      entity: 'Price List Items'
    });

    if (success) {
      const updatedPlis = pliResponse.data?.data;
      const options = map(editedBundle?.options, (op) => {
        const foundPli = find(updatedPlis, (pli) => pli.productId === op.product.id);
        return {
          ...op,
          priceListItem: foundPli,
          options: map(op.options, (c) => ({
            ...c,
            priceListItem: find(updatedPlis, (pli) => pli.productId === c.product.id)
          }))
        };
      });

      setEditedBundle((prev) => ({
        ...prev,
        optionGroupName,
        options
      }));

      onNextStep();
    } else {
      dispatchResponseMessage({
        response: '',
        entity: 'Price List Item',
        messageType: 'error',
        name: '',
        errorMessage: <>Upsert Price List Items failed!</>
      });
    }
  };

  const handleClickMatrixRow = (data: any, mode: Mode) => {
    setSelectedMatrix(data);
    if (mode == Mode.Delete) {
      setOpenedModal('delete-matrix');
    } else {
      setOpenedModal('matrix');
      setMode(mode);
    }
  };

  const handleCloseMatrixModal = () => {
    setSelectedMatrix(undefined);
    setOpenedModal(undefined);
    setMode(undefined);
  };

  const handleConfirmDeleteMatrix = async () => {
    await deleteMatrix({
      getAllPathName: ApiPathNames.Setup.rateMatrix,
      model: editedBundle?.priceListItem?.model,
      payload: [selectedMatrix?.id],
      pathName: ApiPathNames.Setup.rateMatrix
    });
    handleCloseMatrixModal();
  };

  const formatRowData = () =>
    flatMap(editedBundle?.options, (op) => [
      {
        ...op,
        tree: [op.product.id],
        name: op.product.name,
        rowId: op.product.id,
        listPrice: op.priceListItem.clp || op.priceListItem.listPrice,
        minQuantity: op.priceListItem.minQuantity || 1,
        maxQuantity: op.priceListItem.maxQuantity,
        adjustmentType: op.priceListItem.adjustmentType || '--Empty--',
        defaultQuantity: op.priceListItem.defaultQuantity || 1,
        adjustmentValue: op.priceListItem.adjustmentValue
      },
      ...map(op.options, (c) => ({
        ...c,
        tree: [op.product.id, c.product.id],
        name: c.product.name,
        rowId: op.product.id + '_' + c.product.id,
        listPrice: c.priceListItem.clp || c.priceListItem.listPrice,
        minQuantity: c.priceListItem.minQuantity || 1,
        maxQuantity: c.priceListItem.maxQuantity,
        adjustmentType: c.priceListItem.adjustmentType || '--Empty--',
        defaultQuantity: c.priceListItem.defaultQuantity || 1,
        adjustmentValue: c.priceListItem.adjustmentValue
      }))
    ]);

  return (
    <>
      <div style={{ height: 'calc(100% - 36px)' }} className="pb-3 overflow-y-auto">
        {(upsertingPLI || addingToBag || deleting) && <Loading />}
        <AntForm form={form} layout="horizontal">
          <div className="mb-5 mt-5">
            <Title className="mb-3">Option Group Name</Title>
            <div className="w-[300px]">
              <GenericFormItem
                hideLabel
                field={{
                  name: 'optionGroupname',
                  type: FieldDataTypes.input,
                  isEditable: true,
                  isViewable: true
                }}
              />
            </div>
          </div>
        </AntForm>
        <Title className="mb-3">Options</Title>
        <div style={{ height: `calc(100%  - 116px - ${!editedBundle?.priceListItem?.bundleRollDown ? 36 : 0}px)` }}>
          <Table
            table={{
              rowData: formatRowData(),
              treeData: true,
              getDataPath: (data: any) => data.tree,
              autoGroupColumnDef: { field: 'name', headerName: 'Name' },
              columnDefs: mapTableColumns({
                fields: getCustomerBundlePricingMetadata({ selectionMap: selectionsQuery.data })
              }),
              getRowId: (p) => p.data.rowId,
              groupDefaultExpanded: -1,
              onGridReady: (p) => {
                gridRef.current = p.api;
              }
            }}
          />
        </div>
        {editedBundle?.priceListItem?.bundleRollDown && (
          <>
            {openedModal == 'matrix' && (
              <Modal
                title={generateModalTitle(['Matrix', mode == Mode.Create ? 'Create' : `Edit ${selectedMatrix?.name}`])}
                open={openedModal == 'matrix'}
                onCancel={handleCloseMatrixModal}
                footer={null}
                width={1250}
              >
                <MatrixForm
                  matrix={selectedMatrix}
                  pli={editedBundle.priceListItem}
                  product={editedBundle.product}
                  onCancel={handleCloseMatrixModal}
                />
              </Modal>
            )}
            {openedModal == 'delete-matrix' && (
              <ModalConfirm
                type="Delete"
                entity="Matrix"
                name={selectedMatrix?.name}
                open={openedModal == 'delete-matrix'}
                loading={deletingMatrix}
                onCancel={handleCloseMatrixModal}
                onConfirm={handleConfirmDeleteMatrix}
              />
            )}

            <div className="mt-3">
              <ProductRelationTable
                product={editedBundle.product}
                pli={editedBundle.priceListItem}
                relatedEntityType={ProductRenderType.AssociatedMatrices}
                onEdit={(data: any) => handleClickMatrixRow(data, Mode.Edit)}
                onDelete={(data: any) => handleClickMatrixRow(data, Mode.Delete)}
                onAddRelatedEntity={() => {
                  setMode(Mode.Create);
                  setOpenedModal('matrix');
                }}
              />
            </div>
          </>
        )}
      </div>
      <StepButtons
        onBack={onBackStep}
        onNext={handleNextStep}
        onCancel={onCancel}
        loading={upsertingPLI || addingToBag || deleting}
      />
    </>
  );
};

export default BundlePriceStep;
