'use client';
import React, { useState } from 'react';

import { useRouter } from 'next/navigation';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import { EntityNames } from '@/constants/entity';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { SetupRenderType } from '@/types/setup';
import { IAttribute } from '@/types/setup/attribute';

const AttributePage: React.FC = () => {
  const router = useRouter();

  const [rowData] = useState<IAttribute[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  // const [selectedRows, setSelectedRows] = useState<IAttribute[]>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({ mode, data: id ? rowData.find((item) => item.id === id) : undefined });
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <CommonSetupLayout
      headingProps={{ title: 'Price Group', entityName: EntityNames.Setup.priceGroup }}
      error={null}
      onReload={() => {}}
      modalState={modalState ? { ...modalState, entity: SetupRenderType.PriceGroup } : undefined}
      onCloseModal={handleCloseModal}
      onAddSetupEntity={() => handleOpenModal(Mode.Create)}
    >
      <div className="h-full">
        <Table
          table={{
            rowData: rowData,
            columnDefs: mapTableColumns({
              fields: [],
              selectionMap: selectOptionsQuery?.data,
              onView: (id: string) => router.push(`attribute/${id}`),
              onEdit: (id: string) => handleOpenModal(Mode.Edit, id),
              onDelete: (id: string) => handleOpenModal(Mode.Delete, id)
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true
            // onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
          }}
          // tableActionsProps={{
          //   numBulkItems: selectedRows.length,
          //   objectName: EntityNames.Setup.attribute,
          //   onExecuteBulkActions: handleExecuteBulkAction,
          //   onFilter: handleSearchFilter,
          //   onReload: allAttributesQuery?.refetch,
          //   onSearchValueChange: handleSearchText
          // }}
        />
      </div>
    </CommonSetupLayout>
  );
};

export default AttributePage;
