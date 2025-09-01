'use client';

import React, { useState } from 'react';

import { ClusterOutlined, HistoryOutlined, PlusOutlined } from '@ant-design/icons';
import { Flex, Tabs } from 'antd';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import Loading from '@/components/common/loading/Loading';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import ActionTable from '@/components/common/workflow/DetailCellRenderer';
import { getProcessMetadata, getWorkflowMetadata } from '@/components/common/workflow/workflow';
import Table from '@/components/custom/Table';
import WorkflowLayout from '@/components/workflow/WorkflowLayout';
import { useGetHistoryQuery, useGetWorkflowQuery } from '@/redux/actions/workflowAPI';
import { setHistoryDetail, setWorkflowMode } from '@/redux/silces/workflow/workflowSlice';
import { Mode } from '@/types/modal';
import { WorkflowLayoutType, WorkflowMode } from '@/types/workflow/workflow';

const Home: React.FC = () => {
  const router = useRouter();
  const [layoutType, setLayoutType] = useState<WorkflowLayoutType>(WorkflowLayoutType.Workflow);
  const layoutIcons: { [key: string]: React.ReactNode } = {
    [WorkflowLayoutType.Workflow]: <ClusterOutlined />,
    [WorkflowLayoutType.History]: <HistoryOutlined />
  };
  const [mode, setMode] = useState<Mode>();
  const [formType, setFormType] = useState<WorkflowMode>();
  const [editedData, setEditedData] = useState<any>();
  const [pagination, setPagination] = useState({ page: 0, size: 20 });
  const [paginationHistory, setPaginationHistory] = useState({ page: 0, size: 20 });
  const dispatch = useDispatch();

  const { isLoading, data: allWorkflow, refetch } = useGetWorkflowQuery({ ...pagination });
  const {
    isLoading: isHistoryLoading,
    data: allHistory,
    refetch: refetchHistory
  } = useGetHistoryQuery({ ...paginationHistory });

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handlePaginationHistoryChange = (page: number, size: number) => {
    setPaginationHistory({ page: page - 1, size });
  };

  const handleOpenModal = (id: string, type: Mode) => {
    const editedGroup = allWorkflow?.data?.find((item: any) => item.id === id);
    if (editedGroup) {
      setMode(type);
      setFormType(WorkflowMode.Workflow);
      setEditedData(editedGroup);
    }
  };

  const handleRefetch = () => {
    refetch();
    refetchHistory();
  };

  return (
    <WorkflowLayout
      mode={mode}
      formType={formType}
      editedData={editedData}
      onCloseModal={() => setMode(undefined)}
      onRefetchData={handleRefetch}
      primaryButton={{
        icon: <PlusOutlined />,
        name: 'Workflow'
      }}
    >
      <Flex vertical className="h-full relative">
        <TableActions
          leftActions={
            <Tabs
              className="w-[436px] [&_.ant-tabs-nav]:m-0"
              size="small"
              onChange={(key) => {
                setLayoutType(key as WorkflowLayoutType);
                handleRefetch();
              }}
              items={Object.keys(WorkflowLayoutType).map((layout) => ({
                id: layout,
                key: layout,
                label: layout,
                icon: layoutIcons[layout]
              }))}
            />
          }
          hiddenDropdown={true}
          objectName="catalog"
          onReload={handleRefetch}
        />
        <div style={{ height: 'calc(100% - 58px)' }}>
          {layoutType === WorkflowLayoutType.Workflow ? (
            isLoading ? (
              <Flex className="size-full items-center justify-center">
                <Loading />
              </Flex>
            ) : (
              <Table
                loading={isLoading}
                table={{
                  rowData: allWorkflow?.data?.map((eachData: any, index: any) => ({
                    ...eachData,
                    serialNumber: index + 1
                  })),
                  columnDefs: mapTableColumns({
                    fields: getWorkflowMetadata(),
                    onView: (id: string) => {
                      dispatch(setWorkflowMode(WorkflowMode.ViewMode));
                      router.push(`workflow/${id}`);
                    },
                    onEdit: (id: string) => {
                      dispatch(setWorkflowMode(WorkflowMode.EditMode));
                      router.push(`workflow/${id}`);
                    },
                    onDelete: (id: string) => handleOpenModal(id, Mode.Delete)
                  }),
                  components: { nameCellRenderer: (params: any) => params.data.name },
                  rowSelection: 'multiple',
                  rowMultiSelectWithClick: true,
                  suppressRowClickSelection: true
                }}
                pagination={{
                  total: allWorkflow?.totalElements,
                  size: 'small',
                  current: allWorkflow?.currentPage,
                  defaultPageSize: pagination.size,
                  onChange: handlePaginationChange
                }}
              />
            )
          ) : isHistoryLoading ? (
            <Flex className="size-full items-center justify-center">
              <Loading />
            </Flex>
          ) : (
            <Table
              loading={isHistoryLoading}
              table={{
                rowData: allHistory?.data?.map((eachData: any, index: any) => ({
                  ...eachData,
                  key: eachData.processInstanceId,
                  serialNumber: index + 1
                })),
                columnDefs: mapTableColumns({
                  fields: getProcessMetadata(),
                  onView: (id: string) => {
                    const getHistoryDetail = allHistory?.data?.find((item: any) => item.id === id);
                    dispatch(setHistoryDetail(getHistoryDetail));
                    dispatch(setWorkflowMode(WorkflowMode.HistoryMode));
                    router.push(`workflow/${getHistoryDetail.workflowId}`);
                  }
                }),
                masterDetail: true,
                detailCellRenderer: ActionTable,
                detailRowHeight: 130
              }}
              pagination={{
                total: allHistory?.totalElements,
                size: 'small',
                current: allHistory?.currentPage,
                defaultPageSize: paginationHistory.size,
                onChange: handlePaginationHistoryChange
              }}
            />
          )}
        </div>
      </Flex>
    </WorkflowLayout>
  );
};

export default Home;
