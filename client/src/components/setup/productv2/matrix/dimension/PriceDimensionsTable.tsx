import React from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Form } from 'antd';
import { each, find, includes, isEmpty, map } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { matrixDimensionColumnDefs } from '@/components/common/metadata/setup';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import SkeletonRows from '@/components/common/SkeletonRows';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { mapFieldsAcrossAllDimensions } from '@/components/setup/product/stepper/helper';
import { FieldDataTypes, MatrixConstants } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllSetupObjectsQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { IPriceDimension, IPriceListItem, IPriceMatrix } from '@/types/setup';

import PriceDimensionModal from './PriceDimensionModal';

export type PriceDimensionsTableProps = {
  matrix: IPriceMatrix;
  readOnly?: boolean;
  priceListItem: IPriceListItem;
  onMatrixSaved?: (matrix: IPriceMatrix) => void; // eslint-disable-line
};

export type PriceDimensionsTableRef = {
  submit: (cb?: () => void) => Promise<void>; // eslint-disable-line
  getRowData: () => IPriceDimension[];
};

const PriceDimensionsTable = React.forwardRef<PriceDimensionsTableRef, PriceDimensionsTableProps>(
  ({ readOnly, matrix, priceListItem, onMatrixSaved }, ref) => {
    const [dimensionForm] = Form.useForm();
    const dimensionType = Form.useWatch('dimensionType', dimensionForm);

    // STATES
    const [rowData, setRowData] = React.useState<IPriceDimension[]>([]);
    const [modalState, setModalState] = React.useState<{
      data?: IPriceDimension;
      type: 'edit' | 'create' | 'delete';
    }>();
    const [selectedDims, setSelectedDims] = React.useState<IPriceDimension[]>([]);
    const [fieldsAcrossDimensions, setFieldsAcrossDimensions] = React.useState<
      { key: string; value: string; type: string }[]
    >([]);

    // QUERIES
    const dimensionsQuery = useGetSetupObjectQuery(
      { pathName: `${ApiPathNames.Setup.dimensions_by_pli}/${priceListItem.id}` },
      { skip: readOnly, refetchOnMountOrArgChange: true }
    );
    const selectOptionsQuery = useGetSelectOptionsQuery({});
    const allAttributesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.attribute });
    const allSetupObjectsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });
    const [saveMatrix] = usePostSetupObjectMutation();
    const [getDimsByIds] = usePostSetupObjectMutation();
    const [deleteDim, { isLoading: deletingDim }] = useDeleteSetupObjectByIdsMutation();

    // EFFECTS
    const getDimensionsByIds = React.useCallback(async () => {
      const fIds = matrix.dimensionIds;
      if (!isEmpty(fIds)) {
        const response: any = await getDimsByIds({ pathName: ApiPathNames.Setup.dimensions_by_ids, payload: fIds });
        setRowData(response.data);
      }
      // eslint-disable-next-line
    }, [matrix]);

    React.useEffect(() => {
      if (readOnly) {
        getDimensionsByIds();
      } else if (dimensionsQuery.data) {
        setRowData(dimensionsQuery.data);
      }
    }, [readOnly, getDimensionsByIds, matrix, dimensionsQuery]);

    React.useEffect(() => {
      if (!dimensionForm) return;
      if (matrix) {
        dimensionForm.setFieldsValue({
          [MatrixConstants.dimension.volRangeEligibleField]: matrix?.[MatrixConstants.dimension.volRangeEligibleField],
          dimensionType: matrix?.dimensionType ?? undefined
          // for placeholder to show up in select, value had to be undefined
        });
        if (!isEmpty(selectedDims)) {
          const dimensionIds = map(selectedDims, (each: IPriceDimension) => each?.id);
          dimensionForm.setFieldsValue({ dimensionIds });
          each(selectedDims, (eachDim: IPriceDimension) => {
            dimensionForm.setFieldValue(eachDim.id, true);
          });
          const fields = mapFieldsAcrossAllDimensions({
            dimensions: selectedDims,
            allAttributes: allAttributesQuery.data ?? []
          });

          setFieldsAcrossDimensions(fields);
        }
      }
    }, [selectedDims, matrix, allAttributesQuery, dimensionForm]);

    // METHODS
    const onSubmit = async () => {
      dimensionForm.validateFields();
      const formValues = await dimensionForm.validateFields();
      const { dimensionType } = formValues;
      const volRangeField = formValues?.[MatrixConstants.dimension.volRangeEligibleField];
      const volRangeFieldType = find(
        fieldsAcrossDimensions,
        (e) => e?.key === formValues?.[MatrixConstants.dimension.volRangeEligibleField]
      )?.type;
      // Upsert Matrix
      const payload = [
        {
          ...matrix,
          [MatrixConstants.dimension.volRangeEligibleField]: volRangeField,
          [MatrixConstants.dimension.volRangeEligibleFieldType]: volRangeFieldType,
          dimensionType,
          dimensionIds: map(selectedDims, (e) => e.id)
        }
      ];
      const response: any = await saveMatrix({ pathName: ApiPathNames.Setup.rateMatrix, payload });
      const savedMatrix = response.data?.[0];
      if (savedMatrix) {
        onMatrixSaved?.(matrix);
        dispatchResponseMessage({ response, entity: 'Matrix', name: savedMatrix.name });
      }
    };

    const onOpenModal = (type: 'create' | 'edit' | 'delete', id?: string) => {
      if (type === 'create') {
        setModalState({ type });
        return;
      }
      if (!id) return;
      const data = find(dimensionsQuery.data, (each: IPriceDimension) => each.id === id);
      setModalState({ type, data });
    };

    const onConfirmDelete = async () => {
      if (!modalState?.data) return;
      const response = await deleteDim({
        payload: [modalState.data.id],
        pathName: ApiPathNames.Setup.dimension
      });
      dispatchResponseMessage({ response, entity: 'Price Dimension', name: modalState.data.name, type: 'delete' });
      dimensionsQuery.refetch();
      onCloseModal();
    };

    const onCloseModal = () => {
      setModalState(undefined);
    };

    React.useImperativeHandle(ref, () => ({
      submit: async (cb) => {
        await onSubmit();
        cb?.();
      },
      getRowData: () => rowData
    }));

    if (
      dimensionsQuery.isFetching ||
      selectOptionsQuery.isFetching ||
      allAttributesQuery.isFetching ||
      allSetupObjectsQuery.isFetching
    )
      return <SkeletonRows />;

    return (
      <React.Fragment>
        {modalState && ['create', 'edit'].includes(modalState.type) && (
          <PriceDimensionModal
            onClose={onCloseModal}
            onSuccess={dimensionsQuery.refetch}
            priceListItem={priceListItem}
            initialValues={modalState.data}
          />
        )}
        {modalState?.type === 'delete' && (
          <ModalConfirm
            open
            type="Delete"
            entity={'Dimension'}
            name={modalState.data?.name}
            loading={deletingDim}
            onCancel={onCloseModal}
            onConfirm={onConfirmDelete}
          />
        )}

        <Flex align="center" justify="space-between">
          <Title>Dimension Associations</Title>
          {!readOnly && (
            <Button type="text" icon={<PlusCircleOutlined />} onClick={() => onOpenModal('create')}>
              Add
            </Button>
          )}
        </Flex>
        <Table
          error={dimensionsQuery.error}
          table={{
            rowData,
            columnDefs: mapTableColumns({
              fields: matrixDimensionColumnDefs({
                hasCheckbox: !readOnly,
                allAttributeGroups: allSetupObjectsQuery.data
              }),
              onEdit: (id: string) => onOpenModal('edit', id),
              onDelete: (id: string) => onOpenModal('delete', id)
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true,
            onSelectionChanged: (e) => setSelectedDims(e.api.getSelectedRows()),
            onFirstDataRendered: (e) => {
              e.api.forEachNode((node) => {
                node.setSelected(includes(matrix.dimensionIds, node.data.id));
              });
            }
          }}
        />

        {!readOnly && dimensionForm && (
          <Form layout="vertical" form={dimensionForm}>
            <FormItemsRenderer
              fields={[
                {
                  name: 'dimensionType',
                  type: FieldDataTypes.picklist,
                  isEditable: true,
                  isViewable: true,
                  options: selectOptionsQuery.data?.[SelectionNames.Matrix.dimension_type_options],
                  optionsKeyField: 'selectValue',
                  optionsNameField: 'displayName',
                  rules: [{ required: true }],
                  span: 12
                },
                ...(dimensionType &&
                [MatrixConstants.dimension.discreteRange, MatrixConstants.dimension.range].includes(
                  dimensionType.toLowerCase()
                )
                  ? [
                      {
                        name: MatrixConstants.dimension.volRangeEligibleField,
                        type: FieldDataTypes.picklist,
                        isEditable: true,
                        isViewable: true,
                        label: 'Volume/Range Field',
                        options: fieldsAcrossDimensions,
                        optionsKeyField: 'key',
                        optionsNameField: 'value',
                        rules: [{ required: true }],
                        span: 12
                      }
                    ]
                  : [])
              ]}
            />
          </Form>
        )}
      </React.Fragment>
    );
  }
);

PriceDimensionsTable.displayName = 'PriceDimensionsTable';

export default PriceDimensionsTable;
