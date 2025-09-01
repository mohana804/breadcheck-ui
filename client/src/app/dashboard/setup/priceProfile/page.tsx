'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import ErrorResult from '@/components/common/ErrorResult';
import { getPriceProfileMetadata } from '@/components/common/metadata/setup';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import PriceProfileLayout from '@/components/setup/priceProfile/PriceProfileLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { setWorkflowMode } from '@/redux/silces/workflow/workflowSlice';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { IPriceProfile } from '@/types/setup';
import { WorkflowMode } from '@/types/workflow/workflow';

const PriceProfilePage: React.FC = () => {
  const router = useRouter();
  const { entityPermission } = usePermissions(EntityNames.Setup.priceProfile);

  const [allFields, setAllFields] = useState<any>([]);
  const [mode, setMode] = useState<Mode>();
  const [rowData, setRowData] = useState<IPriceProfile[]>([]);
  const [editedData, setEditedData] = useState<IPriceProfile>();
  const [selectedRows, setSelectedRows] = useState<IPriceProfile[]>([]);
  const dispatch = useDispatch();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.priceProfile,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allProfilesQuery = useGetSetupObjectQuery({ pathName: `${ApiPathNames.Setup.priceProfile}?isActive=true` });
  const [deleteProfile] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    if (allProfilesQuery?.isSuccess) {
      setRowData(allProfilesQuery?.data);
    }
  }, [allProfilesQuery]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(getPriceProfileMetadata({ entityDef: entityDefQuery?.data }));
    }
  }, [entityDefQuery]);

  const handleSearchText = (val: string) => {
    if (allProfilesQuery?.data) {
      setRowData(
        allProfilesQuery?.data?.filter((item: IPriceProfile) =>
          (item.name || '').toLowerCase().includes(val.toLowerCase())
        )
      );
    }
  };

  const handleSearchFilter = (options: any) => {
    if (allProfilesQuery?.data) {
      setRowData(
        () =>
          allProfilesQuery?.data ??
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
      const ids = selectedRows.map((item) => item?.id);
      const response = await deleteProfile({
        payload: ids,
        pathName: ApiPathNames.Setup.priceProfile,
        getAllPathName: ApiPathNames.Setup.priceProfile
      });
      dispatchResponseMessage({ response, entity: 'Profile(s)', type: 'delete' });
      setSelectedRows([]);
    }
  };

  const handleOpenModal = (id: string, type: Mode) => {
    const editedProfile = rowData.find((item) => item.id === id);
    if (editedProfile) {
      setMode(type);
      setEditedData(editedProfile);
    }
  };

  const handleEditProfile = (id: string) => {
    const editedProfile = rowData.find((item) => item.id === id);
    if (editedProfile) {
      dispatch(setWorkflowMode(WorkflowMode.EditMode));
      setEditedData(editedProfile);
      router.push(`priceProfile/${id}?m=edit_mode`);
    }
  };

  const handleRefetch = () => {
    allProfilesQuery?.refetch();
  };

  return (
    <PriceProfileLayout
      mode={mode}
      priceProfile={editedData}
      onCloseModal={() => setMode(undefined)}
      primaryButton={{
        icon: <PlusOutlined />,
        name: 'Price Profile'
      }}
      onClickPrimary={() => setMode(Mode.Create)}
    >
      {allProfilesQuery?.isError && (
        <ErrorResult error={allProfilesQuery?.error} errorMessage="Error while fetching Profiles data!" />
      )}
      {allProfilesQuery?.isSuccess && (
        <Flex vertical className="h-full">
          <div>
            <TableActions
              numBulkItems={selectedRows.length}
              objectName={EntityNames.Setup.priceProfile}
              onExecuteBulkActions={handleExecuteBulkAction}
              onFilter={handleSearchFilter}
              onReload={handleRefetch}
              onSearchValueChange={handleSearchText}
            />
          </div>
          <div style={{ height: 'calc(100% - 58px)' }}>
            <Table
              loading={allProfilesQuery?.isFetching}
              style={{ height: '500px', overflow: 'auto' }}
              table={{
                rowData: rowData,
                columnDefs: mapTableColumns({
                  fields: allFields,
                  selectionMap: selectOptionsQuery?.data,
                  onView: (id: string) => {
                    dispatch(setWorkflowMode(WorkflowMode.ViewMode));
                    router.push(`priceProfile/${id}`);
                  },
                  ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                    onEdit: (id: string) => handleEditProfile(id)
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
      )}
    </PriceProfileLayout>
  );
};

export default PriceProfilePage;
