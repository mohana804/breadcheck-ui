'use client';
import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import { includes } from 'lodash';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import AdminLayout from '@/components/admin/AdminLayout';
import {
  getGroupMetadata,
  getPolicyMetadata,
  getRoleMetadata,
  getTerritoryMetadata,
  getUserMetadata
} from '@/components/common/metadata/admin';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { AppDefaults } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteRbacObjectByIdMutation,
  useGetAllRbacObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import rbacAPI from '@/redux/actions/rbacAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

import { getCustomerTeamMetadata } from '../common/metadata/admin/customerTeam';

type Props = { renderType: AdminRenderType; pathName: string; routeName: string; entityName: string };
const AdminListPage: React.FC<Props> = ({ pathName, routeName, renderType, entityName }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { entityPermission } = usePermissions(entityName);

  const [rowData, setRowData] = useState<any[]>([]);
  const [metadata, setMetadata] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [selectedRows, setSelectedRows] = useState<any[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: entityName,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allObjectsQuery = useGetAllRbacObjectsQuery({ pathName: pathName });
  const [deleteGroup] = useDeleteRbacObjectByIdMutation();

  useEffect(() => {
    if (allObjectsQuery) handleRefetch();
  }, []); //eslint-disable-line

  useEffect(() => {
    if (allObjectsQuery.isSuccess) {
      setRowData(allObjectsQuery.data);
    }
  }, [allObjectsQuery]);

  useEffect(() => {
    const metadataObject: Record<string, IMetadata[]> = {
      [AdminRenderType.CustomerTeam]: getCustomerTeamMetadata({ entityDef: entityDefQuery.data }),
      [AdminRenderType.Group]: getGroupMetadata({ entityDef: entityDefQuery.data }),
      [AdminRenderType.Policy]: getPolicyMetadata({ entityDef: entityDefQuery.data }),
      [AdminRenderType.Role]: getRoleMetadata({ entityDef: entityDefQuery.data }),
      [AdminRenderType.Territory]: getTerritoryMetadata({ entityDef: entityDefQuery.data }),
      [AdminRenderType.User]: getUserMetadata({ entityDef: entityDefQuery.data })
    };

    setMetadata(metadataObject[renderType]);
  }, [renderType, entityDefQuery]);

  const handleSearchText = (val: string) => {
    if (allObjectsQuery.data) {
      setRowData(
        allObjectsQuery.data?.filter((item: any) => (item.name || '').toLowerCase().includes(val.toLowerCase()))
      );
    }
  };

  const handleSearchFilter = (options: any) => {
    if (allObjectsQuery.data) {
      setRowData(
        () =>
          allObjectsQuery.data ??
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
      const promises = selectedRows.map((item) => deleteGroup({ id: item.id, pathName }));
      await Promise.all(promises);
      setSelectedRows([]);
    }
  };
  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({ mode, data: id ? rowData.find((item: any) => item.id === id) : undefined });
  };

  const handleRefetch = () => {
    allObjectsQuery.refetch();
  };

  const handleClone = async (id: string) => {
    const cloneResponse = await dispatch(
      rbacAPI.endpoints.upsertRbacObject.initiate({ pathName: `${ApiPathNames.Rbac.role}/${id}/clone` })
    );
    console.log(cloneResponse);
    allObjectsQuery.refetch();
  };

  const hasLineLevelPermission = (data: any) => {
    switch (entityName) {
      case EntityNames.Rbac.role:
        return includes(AppDefaults.Roles, data?.name);
      case EntityNames.Rbac.policy:
        return includes(AppDefaults.Policies, data?.name);
      default:
        return false;
    }
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <AdminLayout
      headingProps={{ title: renderType, entityName }}
      error={allObjectsQuery.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: renderType } : undefined}
      onCloseModal={handleCloseModal}
      onAddRbacEntity={() => handleOpenModal(Mode.Create)}
    >
      <Flex vertical className="h-full">
        <Table
          loading={allObjectsQuery.isFetching}
          table={{
            rowData: rowData,
            columnDefs: mapTableColumns({
              fields: metadata,
              selectionMap: selectOptionsQuery?.data,
              onView: (id: string) => router.push(`${routeName}/${id}`),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                onEdit: (id: string) => handleOpenModal(Mode.Edit, id)
              }),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.DELETE) && {
                onDelete: (id: string) => handleOpenModal(Mode.Delete, id)
              }),
              ...(entityName === EntityNames.Rbac.role && {
                onClone: (id: string) => handleClone(id)
              }),
              hideActions: (params: any) => (hasLineLevelPermission(params.data) ? ['onEdit', 'onDelete'] : [])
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

export default AdminListPage;
