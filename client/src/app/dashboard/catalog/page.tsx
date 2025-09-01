'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button, Flex } from 'antd';
import { filter } from 'lodash';
import { useRouter } from 'next/navigation';

import PriceBookModal from '@/components/catalog/modal/PriceBookModal';
import { getCatalogMetadata } from '@/components/common/metadata/catalog/catalog';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteCatalogObjectApiMutation, usePostSetupObjectMutation } from '@/redux/actions';
import { ICatalog } from '@/types/catalog';
import { Mode } from '@/types/modal';

const Catalog: React.FC = () => {
  const router = useRouter();
  const [catalogsResponse, setCatalogResponse] = useState<{ content: any[]; totalElements: number }>();
  const [modalState, setModalState] = useState<{ mode: Mode; data?: ICatalog }>();
  const [searchText, setSearchText] = useState('');
  const [pagination, setPagination] = useState<{ page: number; size: number }>({ page: 0, size: 20 });
  const [triggerRefetch, setTriggerRefetch] = useState(0);

  const [postSetupObject, { isError, isLoading }] = usePostSetupObjectMutation();
  const [deleteCatalogObj, { isLoading: deletingCatalog }] = useDeleteCatalogObjectApiMutation();

  useEffect(() => {
    (async () => {
      const response: any = await postSetupObject({
        pathName: ApiPathNames.Catalog.catalog_filter + `?page=${pagination.page}&size=${pagination.size}`,
        payload: { name: searchText }
      });
      setCatalogResponse(response.data);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination, searchText, triggerRefetch]);

  const handleRefetch = () => {
    setTriggerRefetch((prev) => prev + 1);
  };

  const handleSearchText = (val: string) => {
    setSearchText(val);
  };

  const handleView = (id: string) => {
    router.push(`catalog/${id}`);
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({ mode, data: id ? catalogsResponse?.content.find((item: any) => item.id === id) : undefined });
  };

  const handleCloseModal = () => setModalState(undefined);
  const handleConfirmDeletecatalog = async () => {
    const response = await deleteCatalogObj({
      pathName: `${ApiPathNames.Catalog.catalog}/${modalState?.data?.id}`
    });
    dispatchResponseMessage({ response, entity: 'Price Book', name: 'Price Book', type: 'delete' });
    handleRefetch();
    handleCloseModal();
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  return (
    <>
      <CommonPageLayout
        error={isError ? 'Price Book data error' : undefined}
        headingProps={{
          title: 'Price Book',
          buttons: [
            <Button
              key="add-catalog-button"
              icon={<PlusOutlined />}
              size="large"
              type="primary"
              onClick={() => handleOpenModal(Mode.Create)}
            >
              Price Book
            </Button>
          ]
        }}
        modals={[
          <PriceBookModal
            key="catalog-modal"
            modalState={modalState?.mode !== Mode.Delete ? modalState : undefined}
            onClose={handleCloseModal}
            onRefetch={handleRefetch}
          />,
          <ModalConfirm
            key="confirm-delete-catalog-modal"
            loading={deletingCatalog}
            type="Delete"
            open={modalState?.mode === Mode.Delete}
            name={modalState?.data?.name}
            entity="Price Book"
            onCancel={handleCloseModal}
            onConfirm={handleConfirmDeletecatalog}
          />
        ]}
      >
        <Flex vertical className="h-full">
          <Flex gap={8} className="h-full">
            <div className="h-full flex-1">
              <Table
                loading={isLoading}
                table={{
                  rowData: filter([...(catalogsResponse?.content || [])], (cat: ICatalog) =>
                    cat?.name?.toLowerCase().includes(searchText.toLowerCase())
                  ),
                  columnDefs: mapTableColumns({
                    selectionMap: {},
                    fields: getCatalogMetadata({}),
                    onView: handleView,
                    onEdit: (id: string) => handleOpenModal(Mode.Edit, id),
                    onDelete: (id: string) => handleOpenModal(Mode.Delete, id),
                    hideActions: (p: any) => (p.data.id == 'org' ? ['onEdit', 'onDelete'] : [])
                  }),
                  rowSelection: 'multiple',
                  rowMultiSelectWithClick: true,
                  suppressRowClickSelection: true
                }}
                tableActionsProps={{
                  hiddenDropdown: true,
                  objectName: 'catalog',
                  onReload: handleRefetch,
                  onSearchValueChange: handleSearchText
                }}
                pagination={{
                  size: 'small',
                  total: catalogsResponse?.totalElements,
                  defaultPageSize: 10,
                  current: pagination.page + 1,
                  onChange: handlePaginationChange
                }}
              />
            </div>
          </Flex>
        </Flex>
      </CommonPageLayout>
    </>
  );
};
export default Catalog;
