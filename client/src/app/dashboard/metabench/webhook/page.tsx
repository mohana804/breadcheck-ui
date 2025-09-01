'use client';
import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import { useRouter } from 'next/navigation';

import { getWebhookMetadata } from '@/components/common/metadata/metabench';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import WebhookLayout from '@/components/metabench/webhook/WebhookLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import {
  useGetAllMetabenchObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { ITrigger } from '@/types/metabench/metabench';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

const WebhookPage: React.FC = () => {
  const router = useRouter();
  const { entityPermission } = usePermissions(EntityNames.Metabench.trigger);

  const [allFields, setAllFields] = useState<any>([]);
  const [mode, setMode] = useState<Mode>();
  const [rowData, setRowData] = useState<ITrigger[]>([]);
  const [editedData, setEditedData] = useState<ITrigger>();
  const [selectedRows, setSelectedRows] = useState<ITrigger[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Metabench.trigger,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const allTriggersQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.trigger_all });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (allTriggersQuery) {
      handleRefetch();
    }
  }, []); //eslint-disable-line

  useEffect(() => {
    if (entityDefQuery?.isSuccess || selectOptionsQuery?.isSuccess) {
      setAllFields(getWebhookMetadata({ entityDef: entityDefQuery?.data, selectionMap: selectOptionsQuery?.data }));
    }
  }, [entityDefQuery, selectOptionsQuery]);

  useEffect(() => {
    if (allTriggersQuery?.isSuccess) {
      setRowData(allTriggersQuery?.data);
    }
  }, [allTriggersQuery]);

  const handleSearchText = (val: string) => {
    if (allTriggersQuery?.data) {
      setRowData(
        allTriggersQuery?.data?.filter((item: ITrigger) => (item.name || '').toLowerCase().includes(val.toLowerCase()))
      );
    }
  };

  const handleSearchFilter = (options: any) => {
    if (allTriggersQuery?.data) {
      setRowData(
        () =>
          allTriggersQuery?.data ??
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

  const handleOpenModal = (id: string, type: Mode) => {
    const editedObj = rowData.find((item) => item.id === id);
    if (editedObj) {
      setMode(type);
      setEditedData(editedObj);
    }
  };

  const handleRefetch = () => {
    allTriggersQuery?.refetch();
  };

  return (
    <>
      <WebhookLayout
        mode={mode}
        openedFormType={MetabenchRenderType.Webhook}
        parentData={editedData}
        onCloseModal={() => setMode(undefined)}
        onRefetchData={handleRefetch}
      >
        <Flex vertical className="h-full">
          <div>
            <TableActions
              numBulkItems={selectedRows.length}
              objectName="webhook"
              onFilter={handleSearchFilter}
              onReload={handleRefetch}
              onSearchValueChange={handleSearchText}
            />
          </div>
          <div style={{ height: 'calc(100% - 58px)' }}>
            <Table
              loading={allTriggersQuery?.isFetching}
              style={{ height: '500px', overflow: 'auto' }}
              table={{
                rowData: rowData,
                columnDefs: mapTableColumns({
                  fields: allFields,
                  selectionMap: selectOptionsQuery?.data,
                  onView: (id: string) => router.push(`webhook/${id}`),
                  ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                    onEdit: (id: string) => handleOpenModal(id, Mode.Edit)
                  }),
                  ...(entityPermission?.permissionTypes?.includes(PermissionType.DELETE) && {
                    onDelete: (id: string) => handleOpenModal(id, Mode.Delete)
                  })
                }),
                rowSelection: 'multiple',
                rowMultiSelectWithClick: true,
                suppressRowClickSelection: true,
                onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
              }}
            />
          </div>
        </Flex>
      </WebhookLayout>
    </>
  );
};

export default WebhookPage;
