'use client';
import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import { useRouter } from 'next/navigation';

import { getObjectMetadata } from '@/components/common/metadata/metabench';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import CustomLayout from '@/components/metabench/custom/CustomLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import { useGetAllMetabenchObjectsQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IEntityDefinition } from '@/types/metabench/metabench';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

const CustomPage: React.FC = () => {
  const router = useRouter();
  const { entityPermission } = usePermissions(EntityNames.Metabench.custom);

  const [allFields, setAllFields] = useState<any>([]);
  const [mode, setMode] = useState<Mode>();
  const [rowData, setRowData] = useState<IEntityDefinition[]>([]);
  const [editedData, setEditedData] = useState<IEntityDefinition>();
  const [selectedRows, setSelectedRows] = useState<IEntityDefinition[]>([]);

  const allCustomObjectsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.custom_object_all });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (allCustomObjectsQuery) {
      handleRefetch();
      setAllFields(getObjectMetadata({}));
    }
  }, []); //eslint-disable-line

  useEffect(() => {
    if (allCustomObjectsQuery?.isSuccess) {
      setRowData(allCustomObjectsQuery?.data);
    }
  }, [allCustomObjectsQuery]);

  const handleSearchText = (val: string) => {
    if (allCustomObjectsQuery?.data) {
      setRowData(
        allCustomObjectsQuery?.data?.filter((item: IEntityDefinition) =>
          (item.name || '').toLowerCase().includes(val.toLowerCase())
        )
      );
    }
  };

  const handleSearchFilter = (options: any) => {
    if (allCustomObjectsQuery?.data) {
      setRowData(
        () =>
          allCustomObjectsQuery?.data ??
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
    allCustomObjectsQuery?.refetch();
  };

  return (
    <>
      <CustomLayout
        mode={mode}
        openedFormType={MetabenchRenderType.Custom}
        parentData={editedData}
        onCloseModal={() => setMode(undefined)}
        onRefetchData={handleRefetch}
      >
        <Flex vertical className="h-full">
          <div>
            <TableActions
              objectName="Custom"
              onReload={handleRefetch}
              onFilter={handleSearchFilter}
              numBulkItems={selectedRows.length}
              onSearchValueChange={handleSearchText}
            />
          </div>
          <div style={{ height: 'calc(100% - 58px)' }}>
            <Table
              loading={allCustomObjectsQuery?.isFetching}
              style={{ height: '500px', overflow: 'auto' }}
              table={{
                rowData: rowData,
                columnDefs: mapTableColumns({
                  fields: allFields,
                  selectionMap: selectOptionsQuery?.data,
                  onView: (id: string) => router.push(`custom/${id}`),
                  ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                    onEdit: (id: string) => handleOpenModal(id, Mode.Edit)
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
      </CustomLayout>
    </>
  );
};

export default CustomPage;
