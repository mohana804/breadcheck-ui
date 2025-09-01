'use client';
import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Form as AntForm, Col, Flex, Row } from 'antd';
import { each, filter, find, includes, isEmpty, map } from 'lodash';

import ErrorResult from '@/components/common/ErrorResult';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { matrixDimensionColumnDefs } from '@/components/common/metadata/setup';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes, MatrixConstants } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useDeleteSetupObjectByIdsMutation, useGetSelectOptionsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import setupAPI, { useGetAllSetupObjectsQuery, usePostSetupObjectMutation } from '@/redux/actions/setupAPI';
import { Mode } from '@/types/modal';
import { IPriceDimension, ProductModelType } from '@/types/setup';
import { IPriceListItem } from '@/types/setup/priceListItem';

import { mapFieldsAcrossAllDimensions } from './helper';
import PriceDimensionFormModal from '../../priceDimension/FormModal';

type Props = {
  pli?: IPriceListItem;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  currentMatrix?: any;
  onCancel: () => any;
  triggerSubmit: number;
  setCurrentMatrix: React.Dispatch<React.SetStateAction<any>>;
};
const MatrixDimensionStep: React.FC<Props> = ({
  pli,
  currentMatrix,
  triggerSubmit,
  setStep,
  onCancel,
  setCurrentMatrix
}) => {
  const dispatch = useAppDispatch();
  const [dimensionForm] = AntForm.useForm();
  const dimensionTypeFormVal = AntForm.useWatch('dimensionType', dimensionForm);

  const [showForm, setShowForm] = useState<'edit' | 'create' | 'delete'>();
  const [fieldsAcrossDimensions, setFieldsAcrossDimensions] = useState<{ key: string; value: string; type: string }[]>(
    []
  );
  const [selectedOptions, setSelectedOptions] = useState<IPriceDimension[]>([]);
  const [editedDimension, setEditedDimension] = useState<IPriceDimension>();
  const [dimensionTypeOptions, setDimensionTypeOptions] = useState<any[]>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allDimsByPLIQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.dimensions_by_pli}/${pli?.id}` },
    { skip: !pli?.id, refetchOnMountOrArgChange: true }
  );

  const allAttributesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.attribute });
  const allSetupObjectsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });

  const [upsertRateMatrix, { isLoading: upsertingRateMatrix }] = usePostSetupObjectMutation();
  const [deleteDim, { isLoading: deletingDim }] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    if (selectOptionsQuery.isSuccess) {
      const options = selectOptionsQuery?.data?.[SelectionNames.Matrix.dimension_type_options];
      setDimensionTypeOptions(options);
    }
  }, [selectOptionsQuery]);

  useEffect(() => {
    if (currentMatrix) {
      dimensionForm.setFieldsValue({
        [MatrixConstants.dimension.volRangeEligibleField]:
          currentMatrix?.[MatrixConstants.dimension.volRangeEligibleField],
        dimensionType: currentMatrix?.dimensionType ?? undefined
        // for placeholder to show up in select, value had to be undefined
      });
      if (!isEmpty(selectedOptions)) {
        const dimensionIds = map(selectedOptions, (each: IPriceDimension) => each?.id);
        dimensionForm.setFieldsValue({ dimensionIds });
        each(selectedOptions, (eachDim: IPriceDimension) => {
          dimensionForm.setFieldValue(eachDim.id, true);
        });
        const fields = mapFieldsAcrossAllDimensions({
          dimensions: selectedOptions,
          allAttributes: allAttributesQuery.data ?? []
        });

        setFieldsAcrossDimensions(fields);
      }
    }
  }, [selectedOptions, currentMatrix, allAttributesQuery, dimensionForm]);

  useEffect(() => {
    if (triggerSubmit > 0) {
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerSubmit]);

  const handleAdd = () => {
    setShowForm('create');
  };

  const handleAddDimension = async (newDimension: any) => {
    const existingIds = map(selectedOptions, (eachOpt: any) => eachOpt?.id);
    const allDimensionIds = [...existingIds, newDimension?.id];

    let matrixDims: any[] = filter(allDimsByPLIQuery?.data, (each) => allDimensionIds?.includes(each?.id));
    matrixDims = [...matrixDims, newDimension];
    const fields = mapFieldsAcrossAllDimensions({
      dimensions: matrixDims,
      allAttributes: allAttributesQuery.data ?? []
    });
    setFieldsAcrossDimensions(fields);

    const ids = map(matrixDims, (e) => e?.id);
    const matrixPayload = [{ ...currentMatrix, dimensionIds: ids }];
    const response: any = await upsertRateMatrix({
      pathName: ApiPathNames.Setup.rateMatrix,
      payload: matrixPayload
    });
    const matrix = response.data?.[0];

    if (matrix) {
      await dispatch(
        setupAPI.endpoints.getSetupObject.initiate(
          { pathName: `${ApiPathNames.Setup.rateMatrix_by_PLI}/${pli?.id}` },
          { forceRefetch: true }
        )
      );
      setCurrentMatrix(matrix);
    }
    dispatchResponseMessage({ response, entity: 'Matrix', name: currentMatrix?.name });
    // console.log('response:: ', response);
    handleCloseModal();
  };

  const handleSubmit = async () => {
    const formValues = dimensionForm.getFieldsValue();

    const typeValue = formValues?.dimensionType;
    if (typeValue === undefined || typeValue === '') {
      return;
    }

    const volRangeField = formValues?.[MatrixConstants.dimension.volRangeEligibleField];
    const volRangeFieldType = find(
      fieldsAcrossDimensions,
      (e) => e?.key === formValues?.[MatrixConstants.dimension.volRangeEligibleField]
    )?.type;
    // Upsert Matrix
    const payload = [
      {
        ...currentMatrix,
        [MatrixConstants.dimension.volRangeEligibleField]: volRangeField,
        [MatrixConstants.dimension.volRangeEligibleFieldType]: volRangeFieldType,
        dimensionType: typeValue,
        dimensionIds: map(selectedOptions, (e) => e.id)
      }
    ];
    // console.log("matrixPayload:: ", matrixPayload);
    const response: any = await upsertRateMatrix({
      model: pli?.model,
      // getAllPathName: ApiPathNames.Setup.rateMatrix,
      pathName: ApiPathNames.Setup.rateMatrix,
      payload
    });
    const matrix = response.data?.[0];
    if (matrix) {
      setCurrentMatrix(matrix);
    }
    dispatchResponseMessage({ response, entity: 'Matrix', name: currentMatrix?.name });

    if (triggerSubmit > 0) setStep(triggerSubmit);
    else setStep(2);
  };

  const onTypeChange = (typeValue: string) => {
    if (
      fieldsAcrossDimensions?.length === 1 &&
      (typeValue === MatrixConstants.dimension.discreteRange || typeValue === MatrixConstants.dimension.range)
    ) {
      // default the value in the UI form
      dimensionForm.setFieldsValue({
        [MatrixConstants.dimension.volRangeEligibleField]: fieldsAcrossDimensions?.[0]?.key
      });
    } else {
      dimensionForm.setFieldsValue({
        [MatrixConstants.dimension.volRangeEligibleField]: null
      });
    }
  };

  const handleClickEdit = (id: string) => {
    const dim = find(allDimsByPLIQuery.data, (dim) => dim.id === id);
    // console.log(id, dim);
    if (dim) {
      setShowForm('edit');
      setEditedDimension(dim);
    }
  };

  const handleDeleteDimension = (id: string) => {
    const deletedDim = find(allDimsByPLIQuery.data, (dim) => dim.id === id);
    if (deletedDim) {
      setShowForm('delete');
      setEditedDimension(deletedDim);
    }
  };

  const handleConfirmDeleteDimension = async () => {
    const response = await deleteDim({
      payload: [editedDimension?.id],
      pathName: ApiPathNames.Setup.dimension,
      getAllPathName: `${ApiPathNames.Setup.dimension}/all`
    });
    dispatchResponseMessage({ response, entity: 'Price Dimension', name: editedDimension?.name, type: 'delete' });
    allDimsByPLIQuery.refetch();
    setEditedDimension(undefined);
  };

  const handleCloseModal = () => {
    setShowForm(undefined);
    setEditedDimension(undefined);
  };

  // console.log(
  //   selectedOptions.some((each) => each.dimensionObject === 'Attribute'),
  //   selectedOptions
  // );
  // console.log({dimensionTypeFormVal});

  return (
    <>
      {showForm && showForm !== 'delete' && (
        <PriceDimensionFormModal
          currentMatrix={currentMatrix}
          editedData={editedDimension}
          mode={showForm === 'create' ? Mode.Create : Mode.Edit}
          open={!!showForm}
          pli={pli}
          onClose={handleCloseModal}
          onAddNewDimension={handleAddDimension}
          refetch={() => allDimsByPLIQuery.refetch()}
        />
      )}

      <ModalConfirm
        type="Delete"
        entity={'Dimension'}
        name={editedDimension?.name}
        open={!!editedDimension && showForm === 'delete'}
        loading={deletingDim}
        onCancel={handleCloseModal}
        onConfirm={handleConfirmDeleteDimension}
      />

      <Flex align="center" justify="space-between">
        <Title>Dimension Associations</Title>
        <Button type="text" icon={<PlusCircleOutlined />} onClick={handleAdd}>
          Add
        </Button>
      </Flex>
      {allDimsByPLIQuery?.isError && (
        <ErrorResult error={allDimsByPLIQuery?.error} errorMessage="Error while fetching Dimensions data!" />
      )}

      <div style={{ height: 'calc(100% - 72px)' }}>
        {allDimsByPLIQuery?.isSuccess && (
          <>
            <div style={{ height: 'calc(100% - 96px)' }}>
              <Table
                loading={allDimsByPLIQuery.isFetching}
                table={{
                  rowData: allDimsByPLIQuery?.data,
                  columnDefs: mapTableColumns({
                    fields: matrixDimensionColumnDefs({
                      hasCheckbox: true,
                      allAttributeGroups: allSetupObjectsQuery.data
                    }),
                    onEdit: (id: string) => handleClickEdit(id),
                    onDelete: (id: string) => handleDeleteDimension(id)
                  }),
                  rowSelection: 'multiple',
                  rowMultiSelectWithClick: true,
                  suppressRowClickSelection: true,
                  onSelectionChanged: (e) => {
                    setSelectedOptions(e.api.getSelectedRows());
                  },
                  onFirstDataRendered: (e) => {
                    e.api.forEachNode((node) => {
                      if (includes(currentMatrix.dimensionIds, node.data.id)) {
                        node.setSelected(true);
                      }
                    });
                  }
                }}
              />
            </div>

            <AntForm form={dimensionForm} layout="vertical" className="py-[16px]">
              <Row>
                <Col span={12}>
                  <GenericFormItem
                    field={{
                      cellClass: 'cell',
                      name: 'dimensionType',
                      type: FieldDataTypes.picklist,
                      hide: true,
                      isEditable: true,
                      isViewable: true,
                      label: 'Dimension Type',
                      onChange: onTypeChange,
                      options: dimensionTypeOptions,
                      optionsKeyField: 'selectValue',
                      optionsNameField: 'displayName',
                      rules: [{ required: true }],
                      span: 12
                    }}
                  />
                </Col>
                <Col span={12} style={{ paddingLeft: '20px' }}>
                  {/* {!selectedOptions.some((each) => each.dimensionObject === 'Attribute') && */}
                  {pli?.model?.toLowerCase() === ProductModelType.Subscription &&
                    (dimensionTypeFormVal?.toLowerCase() === MatrixConstants.dimension.discreteRange ||
                      dimensionTypeFormVal?.toLowerCase() === MatrixConstants.dimension.range) && (
                      <GenericFormItem
                        field={{
                          cellClass: 'cell',
                          name: MatrixConstants.dimension.volRangeEligibleField,
                          type: FieldDataTypes.picklist,
                          hide: true,
                          isEditable: true,
                          isViewable: true,
                          label: 'Volume/Range Field',
                          options: fieldsAcrossDimensions,
                          optionsKeyField: 'key',
                          optionsNameField: 'value',
                          rules: [{ required: true }],
                          span: 12
                        }}
                      />
                    )}
                </Col>
              </Row>
            </AntForm>
          </>
        )}
      </div>

      <StepButtons
        onBack={() => setStep((prev) => prev - 1)}
        onNext={() => handleSubmit()}
        onCancel={onCancel}
        loading={upsertingRateMatrix}
      />
    </>
  );
};

export default MatrixDimensionStep;
