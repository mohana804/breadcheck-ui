'use client';
import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import { useRouter } from 'next/navigation';

import AdminLayout from '@/components/admin/AdminLayout';
import { getTerritoryMetadata } from '@/components/common/metadata/admin';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteTerritoryByIdMutation,
  useGetAllTerritoriesQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { ITerritory } from '@/types/admin/territory';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

const Territories: React.FC = () => {
  const router = useRouter();
  const { entityPermission } = usePermissions(EntityNames.Rbac.territory);

  const [modalState, setModalState] = useState<{ mode: Mode; data?: ITerritory }>();
  const [allFields, setAllFields] = useState<any>([]);
  const [rowData, setRowData] = useState<ITerritory[]>([]);
  const [selectedRows, setSelectedRows] = useState<ITerritory[]>([]);
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.role,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTerritories = useGetAllTerritoriesQuery({});
  const [deleteTerritory] = useDeleteTerritoryByIdMutation();

  useEffect(() => {
    if (allTerritories) handleRefetch();
  }, []); //eslint-disable-line

  useEffect(() => {
    if (allTerritories?.isSuccess) {
      setRowData(allTerritories?.data || []);
    }
  }, [allTerritories]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(getTerritoryMetadata({}));
    }
  }, [entityDefQuery]);

  const handleSearchText = (val: string) => {
    if (allTerritories?.data) {
      setRowData(
        allTerritories?.data.filter((item: ITerritory) => (item.name || '').toLowerCase().includes(val.toLowerCase()))
      );
    }
  };

  const handleSearchFilter = (options: any) => {
    if (allTerritories?.data) {
      setRowData(
        () =>
          allTerritories?.data ??
          [].filter((item: any) => {
            for (const key in options) {
              if (options[key] !== undefined) {
                const filterValue = options[key]?.toString().toLowerCase();
                const itemValue = item[key]?.toString().toLowerCase();
                if (!itemValue.includes(filterValue)) {
                  return false;
                }
              }
            }
            return true;
          })
      );
    }
  };

  const handleExecuteBulkAction = async (action: string) => {
    if (action === 'delete') {
      const promises = selectedRows.map((item) => deleteTerritory({ id: item.id, type: 'roles' }));
      await Promise.all(promises);
      setSelectedRows([]);
    }
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({ mode, data: id ? rowData.find((item: any) => item.id === id) : undefined });
  };

  const handleRefetch = () => {
    allTerritories.refetch();
  };
  const handleCloseModal = () => setModalState(undefined);
  return (
    <AdminLayout
      headingProps={{ title: 'Territory', entityName: EntityNames.Rbac.territory }}
      error={allTerritories.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: AdminRenderType.Territory } : undefined}
      onCloseModal={handleCloseModal}
      onAddRbacEntity={() => handleOpenModal(Mode.Create)}
    >
      <Flex vertical className="h-full">
        <Table
          loading={allTerritories.isFetching}
          table={{
            rowData: rowData,
            columnDefs: mapTableColumns({
              fields: allFields,
              selectionMap: selectOptionsQuery?.data,
              onView: (id: string) => router.push(`territory/${id}`),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                onEdit: (id: string) => handleOpenModal(Mode.Edit, id)
              }),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.DELETE) && {
                onDelete: (id: string) => handleOpenModal(Mode.Delete, id)
              })
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true,
            onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
          }}
          tableActionsProps={{
            onFilter: handleSearchFilter,
            onReload: handleRefetch,
            objectName: EntityNames.Crm.account,
            numBulkItems: selectedRows.length,
            onSearchValueChange: handleSearchText,
            onExecuteBulkActions: handleExecuteBulkAction
          }}
        />
      </Flex>
    </AdminLayout>
  );
};

export default Territories;
