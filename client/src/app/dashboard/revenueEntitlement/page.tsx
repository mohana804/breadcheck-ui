'use client';
import React, { useEffect, useState } from 'react';

import { filter } from 'lodash';
import { useRouter } from 'next/navigation';

import { getRevEntitlementMetadata } from '@/components/common/metadata/qSmart';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import RevenueEntitlementLayout from '@/components/qSmart/RevenueEntitlementLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QSmartRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteQSmartObjectByIdMutation,
  useGetAllQSmartObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { IRevenueEntitlement } from '@/types/qSmart/revenueEntitlement';

const RevenueEntitlement: React.FC = () => {
  const router = useRouter();
  const { entityPermission } = usePermissions(EntityNames.QSmart.revenue_entitlement);

  const [rowData, setRowData] = useState<IRevenueEntitlement[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [selectedRows, setSelectedRows] = useState<IRevenueEntitlement[]>([]);
  const [pagination, setPagination] = useState({ page: 0, size: 20 });

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.QSmart.revenue_entitlement,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allRevEntitlementsQuery = useGetAllQSmartObjectsQuery({
    pathName: ApiPathNames.QSmart.revenue_entitlement,
    page: pagination.page,
    size: pagination.size
  });
  const [deleteRevEntitlement] = useDeleteQSmartObjectByIdMutation();

  useEffect(() => {
    if (allRevEntitlementsQuery.isSuccess) {
      setRowData(allRevEntitlementsQuery.data?.data);
    }
  }, [allRevEntitlementsQuery]);

  const handleSearchText = (val: string) => {
    if (allRevEntitlementsQuery.data?.data) {
      setRowData(
        filter(allRevEntitlementsQuery.data?.data, (item: IRevenueEntitlement) =>
          (item.name || '').toLowerCase().includes(val.toLowerCase())
        )
      );
    }
  };

  const handleSearchFilter = (options: any) => {
    if (allRevEntitlementsQuery.data?.data) {
      setRowData(() =>
        filter(allRevEntitlementsQuery.data?.data, (item: any) => {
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
      const promises = selectedRows.map((item) => deleteRevEntitlement({ id: item.id, type: 'subscriptions' }));
      await Promise.all(promises);
      setSelectedRows([]);
    }
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({ mode, data: id ? rowData.find((item) => item.id === id) : undefined });
  };

  const handleRefetch = () => {
    allRevEntitlementsQuery.refetch();
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
    setSelectedRows([]);
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <RevenueEntitlementLayout
      headingProps={{
        title: 'Revenue Entitlement',
        entityName: EntityNames.QSmart.revenue_entitlement,
        buttons: []
      }}
      error={allRevEntitlementsQuery.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: QSmartRenderType.RevenueEntitlement } : undefined}
      onCloseModal={handleCloseModal}
    >
      <div className="h-full">
        <Table
          loading={allRevEntitlementsQuery.isFetching}
          style={{ height: '500px', overflow: 'auto' }}
          table={{
            rowData: rowData,
            columnDefs: mapTableColumns({
              fields: getRevEntitlementMetadata({ entityDef: entityDefQuery?.data }),
              selectionMap: selectOptionsQuery?.data,
              onView: (id: string) => router.push(`revenueEntitlement/${id}`),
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
          pagination={{
            total: allRevEntitlementsQuery.data?.totalElements,
            size: 'small',
            current: allRevEntitlementsQuery.data?.currentPage,
            defaultPageSize: pagination.size,
            onChange: handlePaginationChange
          }}
          tableActionsProps={{
            numBulkItems: selectedRows.length,
            objectName: EntityNames.QSmart.revenue_entitlement,
            onExecuteBulkActions: handleExecuteBulkAction,
            onFilter: handleSearchFilter,
            onReload: handleRefetch,
            onSearchValueChange: handleSearchText
          }}
        />
      </div>
    </RevenueEntitlementLayout>
  );
};

export default RevenueEntitlement;
