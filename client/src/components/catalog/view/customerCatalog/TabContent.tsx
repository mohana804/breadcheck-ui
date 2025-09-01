import React, { useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { find, isEmpty, startCase } from 'lodash';
import { useRouter } from 'next/navigation';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import { TableActionButtonStyled } from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import CustomerBundleModal from '@/components/cpq/quote/modal/CustomerBundleModal';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteCatalogObjectApiMutation } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { ProductType } from '@/types/setup';

import { getCatalogTableColumns } from '../../helper';
import PriceBookModal from '../../modal/PriceBookModal';

type Props = {
  pagination: any;
  currentTabContent: any;
  handleRefetch: () => void;
  setPagination: React.Dispatch<React.SetStateAction<{ page: number; size: number }>>;
};

const TabContent: React.FC<Props> = ({ pagination, currentTabContent, handleRefetch, setPagination }) => {
  const router = useRouter();
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any; entity: 'catalog' | 'bundle' }>();
  const [deleteCatalogObj, { isLoading: deletingCatalog }] = useDeleteCatalogObjectApiMutation();

  const handleOpenModal = (mode: Mode, id?: string, entity?: 'catalog' | 'bundle') => {
    const found = currentTabContent?.find((item: any) => item.id === id);
    setModalState({
      mode,
      data: id ? { ...found, id: found.productId } : undefined,
      entity: entity ?? 'bundle'
    });
  };

  const handleView = (id: string) => {
    const found = find(currentTabContent, (c) => c.id == id);
    router.replace(`/dashboard/setup/product/${found?.productId}`);
  };

  const handleConfirm = async () => {
    if (modalState) {
      const { mode, entity } = modalState;
      if (mode == Mode.Delete && entity == 'catalog') {
        const response = await deleteCatalogObj({
          pathName: `${ApiPathNames.Catalog.catalog}/${modalState?.data?.id}`
        });
        dispatchResponseMessage({ response, entity: 'Catalog', name: 'Catalog', type: 'delete' });
        router.push('/dashboard/catalog');
        handleRefetch();
        handleCloseModal();
      }
    }
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handleCloseModal = () => setModalState(undefined);
  return (
    <>
      <PriceBookModal
        key="catalog-modal"
        modalState={
          modalState && modalState.entity == 'catalog' && modalState.mode !== Mode.Delete
            ? { mode: modalState.mode, data: modalState.data }
            : undefined
        }
        onClose={handleCloseModal}
        onRefetch={handleRefetch}
      />
      {modalState && modalState?.entity == 'bundle' && ![Mode.Delete, Mode.Clone].includes(modalState.mode) && (
        <CustomerBundleModal
          key="customer-bundle-modal"
          catalog={currentTabContent}
          open={![Mode.Delete, Mode.Clone].includes(modalState.mode)}
          editState={{ mode: modalState.mode, data: modalState.data }}
          accountId={currentTabContent?.accountId}
          onCancel={handleCloseModal}
          onRefetch={handleRefetch}
        />
      )}
      {modalState && [Mode.Clone, Mode.Delete].includes(modalState.mode) && (
        <ModalConfirm
          key="catalog-modal-confirm"
          loading={deletingCatalog}
          type={modalState?.mode || 'N/A'}
          open={!!modalState && [Mode.Clone, Mode.Delete].includes(modalState.mode)}
          name={modalState?.data.name}
          entity={startCase(modalState?.entity)}
          onCancel={handleCloseModal}
          onConfirm={handleConfirm}
        />
      )}
      {isEmpty(currentTabContent) ? (
        <Flex className="size-full items-center justify-center">
          <Empty />
        </Flex>
      ) : (
        <Table
          table={{
            rowData: currentTabContent?.map((item: any) => ({ ...item, name: item.name })),
            columnDefs: mapTableColumns({
              fields: getCatalogTableColumns({ showCheckbox: false, noAction: true }),
              onView: handleView,
              onEdit: (data: any) => handleOpenModal(Mode.Edit, data, 'bundle'),
              onDelete: (data: any) => handleOpenModal(Mode.Delete, data, 'bundle'),
              hideActions: (params: any) =>
                params?.data?.type.toLowerCase() !== ProductType.CustomerBundle.toLowerCase()
                  ? ['onEdit', 'onDelete']
                  : []
            })
          }}
          tableActionsProps={{
            objectName: EntityNames.Setup.product,
            onReload: handleRefetch,
            hiddenDropdown: true,
            // onSearchValueChange: setSearchText,
            rightActions: [
              <TableActionButtonStyled
                key="add-catalog-product-button"
                type="primary"
                size="small"
                style={{ width: 'unset !important' }}
                icon={<PlusOutlined />}
                onClick={() => setModalState({ mode: Mode.Create, entity: 'bundle' })}
              >
                Add
              </TableActionButtonStyled>
            ]
          }}
          pagination={{
            size: 'small',
            defaultPageSize: 10,
            current: pagination.page + 1,
            onChange: handlePaginationChange
          }}
        />
      )}
    </>
  );
};

export default TabContent;
