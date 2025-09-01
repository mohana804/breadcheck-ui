'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Tabs } from 'antd';
import { useRouter } from 'next/navigation';
import { AiOutlineTable } from 'react-icons/ai';
import { LuLayoutGrid } from 'react-icons/lu';

import AdminLayout from '@/components/admin/AdminLayout';
import ErrorResult from '@/components/common/ErrorResult';
import { getCustomerTeamMetadata } from '@/components/common/metadata/admin/customerTeam';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import { EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import { useGetAllRbacObjectsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';

const tabs = ['Customer Team', 'Contract Team'];

const MangeCT: React.FC = () => {
  const router = useRouter();
  const [modalState, setModalState] = useState<any>();
  const [activeKey, setActiveKey] = useState<string>('Customer Team');
  const [rowData, setRowData] = useState<any[]>([]);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const allObjectsQuery = useGetAllRbacObjectsQuery({
    pathName: activeKey === 'Customer Team' ? 'users/clmusers' : 'contractteams'
  });

  useEffect(() => {
    if (allObjectsQuery.isSuccess) {
      setRowData(allObjectsQuery.data);
    }
  }, [allObjectsQuery]);

  const handleViewTemplate = (id: string) => {
    if (activeKey === 'Customer Team') {
      router.push(`/dashboard/admin/manage-ct/customer-team/${id}`);
    } else {
      router.push(`/dashboard/admin/manage-ct/contract-team/${id}`);
    }
  };

  const renderTable = () => {
    const tableProps = {
      loading: allObjectsQuery.isLoading,
      table: {
        rowData,
        columnDefs: mapTableColumns({
          fields: getCustomerTeamMetadata({}),
          selectionMap: {},
          onView: handleViewTemplate,
          onEdit: (id: string) => handleOpenModal(Mode.Edit, id)
        }),
        rowSelection: 'multiple' as 'multiple',
        rowMultiSelectWithClick: true,
        suppressRowClickSelection: true,
        overviewWidth: '390px',
        onSelectionChanged: (e: any) => setSelectedRows(e.api.getSelectedRows())
      }
    };

    return <Table {...tableProps} />;
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    let _data: any = {};
    if (id) {
      _data = { ...rowData.find((item: any) => item.id === id) };
      delete (_data as any)['createdDate'];
      delete (_data as any)['lastModifiedDate'];
    }
    setModalState({
      entity: activeKey === 'Customer Team' ? AdminRenderType.CustomerTeam : AdminRenderType.ContractTeam,
      mode,
      data: id ? _data : undefined
    });
  };

  return (
    <AdminLayout
      error={null}
      headingProps={{
        title: `Manage ${activeKey}`,
        buttons: [
          <Button
            key="add-catalog-button"
            icon={<PlusOutlined />}
            size="large"
            type="primary"
            onClick={() => handleOpenModal(Mode.Create)}
          >
            {activeKey}
          </Button>
        ]
      }}
      onReload={allObjectsQuery.refetch}
      modalState={modalState}
      onCloseModal={() => setModalState(undefined)}
    >
      {allObjectsQuery.isError ? (
        <ErrorResult error={JSON.stringify(allObjectsQuery.error)} errorMessage="Error while fetching data!" />
      ) : (
        <div style={{ height: 'calc(100%)' }} className="relative">
          <div className="absolute top-0 right-0 z-10">
            <TableActions
              numBulkItems={selectedRows.length}
              objectName={activeKey === 'Contract' ? EntityNames.Clm.contract : EntityNames.Pricing.quote}
              //onFilter={handleSearchFilter}
              //onSearchValueChange={handleSearchText}
            />
          </div>

          <Tabs
            activeKey={activeKey}
            onChange={setActiveKey}
            items={tabs.map((tab) => ({
              key: tab,
              icon: tab === 'Customer Team' ? <AiOutlineTable /> : <LuLayoutGrid />,
              label: <span className="text-sm leading-[22px]">{tab}</span>
            }))}
          />

          <div style={{ height: 'calc(100% - 52px - 22px)' }} className="pb-3">
            {renderTable()}
          </div>

          {/* <div className="flex justify-end">
            <Pagination
              size="small"
              total={filteredData?.totalElements}
              current={filteredData?.currentPage}
              onChange={handlePaginationChange}
              defaultPageSize={10}
              showSizeChanger
              showTotal={(total) => `Total ${total} items`}
            />
          </div> */}
        </div>
      )}
    </AdminLayout>
  );
};

export default MangeCT;
