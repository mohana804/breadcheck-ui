'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button, Tabs } from 'antd';
import { useRouter } from 'next/navigation';
import { AiOutlineTable } from 'react-icons/ai';
import { LuLayoutGrid } from 'react-icons/lu';

import ContractCards from '@/components/clm/contract/ContractCards';
import ContractLayout from '@/components/clm/contract/Layout';
// import Overview from '@/components/clm/contract/Overview';
import { getContractMetadata } from '@/components/common/metadata/clm';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Pagination from '@/components/custom/Pagination';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import useCatalog from '@/hooks/useCatalog';
import useFilterClm from '@/hooks/useFilterClm';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteClmObjectByIdMutation,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { clm_types } from '@/types/api';
import { IContract } from '@/types/clm';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

const ContractListPage: React.FC = () => {
  const router = useRouter();
  const { setContractId } = useCatalog();
  const { entityPermission } = usePermissions(EntityNames.Clm.contract);

  const [rowData, setRowData] = useState<IContract[]>([]);
  const [activeKey, setActiveKey] = useState<string>('Table');
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any; entity: ClmRenderType }>();
  const [selectedRows, setSelectedRows] = useState<IContract[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [deleteReq] = useDeleteClmObjectByIdMutation();
  const {
    filter,
    refetch,
    filterConfig,
    data: filteredData,
    error: filterError,
    isLoading: filtering
  } = useFilterClm({ type: clm_types.contracts });

  useEffect(() => {
    setRowData(filteredData ? filteredData.data : []);
  }, [filteredData]);

  const handleSearchText = (val: string) => {
    filter({ ...filterConfig, options: { ...filterConfig.options, name: val === '' ? undefined : val }, page: 0 });
  };

  const handleSearchFilter = (options: any) => {
    filter({ ...filterConfig, options: { ...filterConfig.options, ...options }, page: 0 });
  };

  const handleExecuteBulkAction = async (action: string) => {
    if (action === 'delete') {
      const promises = selectedRows.map((item) =>
        deleteReq({ id: item?.id, pathName: ApiPathNames.Clm.contract, getAllPathName: ApiPathNames.Clm.contract })
      );
      await Promise.all(promises);
      setSelectedRows([]);
    }
  };

  const handlePaginationChange = (page: number, size: number) => {
    filter({ ...filterConfig, page: page - 1, size });
    setSelectedRows([]);
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    if (id) setContractId(id);
    setModalState({
      mode,
      data: id ? rowData.find((item: any) => item.id === id) : undefined,
      entity: ClmRenderType.Contract
    });
  };
  const handleCloseModal = () => setModalState(undefined);

  return (
    <ContractLayout
      headingProps={{
        title: '',
        ...(entityPermission?.permissionTypes?.includes(PermissionType.CREATE) && {
          buttons: [
            <Button
              key="addCrmEntityButton"
              size="large"
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setModalState({ mode: Mode.Create, entity: ClmRenderType.Contract })}
            >
              Contract
            </Button>
          ]
        })
      }}
      contractType="NDA"
      error={filterError}
      modalState={modalState ? { ...modalState, entity: ClmRenderType.Contract } : undefined}
      onCloseModal={handleCloseModal}
      onRefetchData={refetch}
    >
      {/* <Overview /> */}
      <div style={{ height: 'calc(100%)' }} className="relative">
        <div className="absolute top-0 right-0 z-10">
          <TableActions
            numBulkItems={selectedRows.length}
            objectName={EntityNames.Clm.contract}
            onExecuteBulkActions={handleExecuteBulkAction}
            onFilter={handleSearchFilter}
            onReload={refetch}
            onSearchValueChange={handleSearchText}
          />
        </div>
        <Tabs
          activeKey={activeKey}
          onChange={setActiveKey}
          items={['Table', 'Cards'].map((tab) => ({
            key: tab,
            icon: tab == 'Table' ? <AiOutlineTable /> : <LuLayoutGrid />,
            label: <span className="text-sm leading-[22px]">{tab}</span>
          }))}
        />
        <div style={{ height: 'calc(100% - 52px - 22px)' }} className="pb-3">
          {activeKey == 'Table' && (
            <Table
              loading={filtering}
              table={{
                rowData: rowData,
                columnDefs: mapTableColumns({
                  fields: getContractMetadata({ entityDef: entityDefQuery?.data }),
                  selectionMap: selectOptionsQuery?.data,
                  onView: (id: string) => router.replace(`clm/contract/${id}`),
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
            />
          )}
          {activeKey == 'Cards' && (
            <ContractCards rowData={rowData} fetching={filtering} setModalState={setModalState} />
          )}
        </div>
        <div className="flex justify-end">
          <Pagination
            size="small"
            total={filteredData?.totalElements}
            current={filteredData?.currentPage}
            onChange={handlePaginationChange}
            defaultPageSize={10}
            showSizeChanger
            showTotal={(total) => `Total ${total} items`}
          />
        </div>
      </div>
    </ContractLayout>
  );
};

export default ContractListPage;
