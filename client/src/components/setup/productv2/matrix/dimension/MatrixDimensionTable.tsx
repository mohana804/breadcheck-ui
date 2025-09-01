import React from 'react';

import { AgGridReact } from 'ag-grid-react';

import { ConfirmModal, ConfirmModalProps, Table } from '@/components/common2';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteSetupObjectByIdsMutation, useGetSetupObjectQuery } from '@/redux/actions';
import { IPriceDimension, IPriceListItem } from '@/types/setup';

import { MatrixDimensionModal, MatrixDimensionModalProps } from './MatrixDimensionModal';
import { getMatrixDimensionMetadata } from '../../metadata/matrixDimension';

export type MatrixDimensionTableRef = {
  rows: IPriceDimension[];
  selectedRows: IPriceDimension[];
};
export type MatrixDimensionTableProps = {
  priceListItem: IPriceListItem;
  // eslint-disable-next-line no-unused-vars
  onSelectionChange?: (selectedRows: IPriceDimension[]) => void;
};

const MatrixDimensionTable = React.forwardRef<MatrixDimensionTableRef, MatrixDimensionTableProps>(
  ({ priceListItem, onSelectionChange }, ref) => {
    // STATES
    const tableRef = React.useRef<AgGridReact<IPriceDimension>>(null);
    const [modalProps, setModalProps] = React.useState<{
      confirm?: ConfirmModalProps;
      dimension?: MatrixDimensionModalProps;
    }>({});

    // QUERIES
    const dimensionsQuery = useGetSetupObjectQuery(
      { pathName: `${ApiPathNames.Setup.dimensions_by_pli}/${priceListItem.id}` },
      { refetchOnMountOrArgChange: true }
    );
    const [deleteDim, { isLoading: deletingDim }] = useDeleteSetupObjectByIdsMutation();

    // EFFECTS

    // METHODS
    const closeModal = () => {
      setModalProps({});
    };
    const openDimensionModal = (data?: IPriceDimension) => {
      setModalProps({
        dimension: { dimension: data, priceListItem, onSuccess: dimensionsQuery.refetch }
      });
    };

    const onDelete = (data: IPriceDimension) => {
      setModalProps({
        confirm: {
          action: `Delete dimension ${data.name}`,
          onOk: async () => {
            const response = await deleteDim({
              payload: [data.id],
              pathName: ApiPathNames.Setup.dimension
            });
            dispatchResponseMessage({ response, entity: 'Price Dimension', name: data.name, type: 'delete' });
            dimensionsQuery.refetch();
            closeModal();
          }
        }
      });
    };

    // REF
    React.useImperativeHandle(ref, () => ({
      rows: dimensionsQuery.data ?? [],
      selectedRows: tableRef.current?.api?.getSelectedRows() ?? []
    }));

    return (
      <>
        <ConfirmModal open={!!modalProps.confirm} loading={deletingDim} onCancel={closeModal} {...modalProps.confirm} />
        <MatrixDimensionModal
          open={!!modalProps.dimension}
          onCancel={closeModal}
          priceListItem={priceListItem}
          {...modalProps.dimension}
        />
        <Table
          ref={tableRef}
          rowData={dimensionsQuery.data}
          loading={dimensionsQuery.isFetching}
          metadata={{
            metadata: getMatrixDimensionMetadata(),
            rowActions: (common) => [common.edit(openDimensionModal), common.delete(onDelete)]
          }}
          customBar={{ right: (common) => [common.add({ children: 'Add', onClick: () => openDimensionModal() })] }}
          rowSelection="multiple"
          onSelectionChanged={(event) => onSelectionChange?.(event.api.getSelectedRows())}
        />
      </>
    );
  }
);

MatrixDimensionTable.displayName = 'MatrixDimensionTable';

export default MatrixDimensionTable;
