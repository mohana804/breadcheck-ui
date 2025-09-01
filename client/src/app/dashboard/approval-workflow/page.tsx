'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';

import {
  AuditOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  ClusterOutlined,
  HistoryOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  SwapOutlined
} from '@ant-design/icons';
import { Flex, Layout, Spin, Tabs } from 'antd';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import ApprovalWorkflowLayout from '@/components/approval-workflow/ApprovalWorkflowLayout';
import ActionTable from '@/components/common/approval-workflow/DetailCellRenderer';
import {
  getApprovalMatricesMetadata,
  getApprovalMetadata,
  getProcessMetadata,
  getWorkflowMetadata,
  getMatrixMetadata
} from '@/components/common/approval-workflow/workflow';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllRbacObjectsQuery } from '@/redux/actions';
import {
  useGetApprovalMatricesQuery,
  useGetApprovalsQuery,
  useGetPipelinesQuery,
  useGetWorkflowQuery
} from '@/redux/actions/approvalWorkflowAPI';
import { setWorkflowMode } from '@/redux/silces/workflow/workflowSlice';
import { UserRoles } from '@/types/admin/role';
import { Mode } from '@/types/modal';
import { WorkflowLayoutType, WorkflowMode } from '@/types/workflow/workflow';
import { getLocalStorage } from '@/utils/localStorage';

const { Content } = Layout;

const LAYOUT_ICONS = {
  [WorkflowLayoutType.ListenerWorkflow]: <ClusterOutlined />,
  [WorkflowLayoutType.Workflow]: <ClusterOutlined />,
  [WorkflowLayoutType.History]: <HistoryOutlined />,
  [WorkflowLayoutType.Approvals]: <ClockCircleOutlined />,
  [WorkflowLayoutType.ApprovalMatrix]: <AuditOutlined />
};

const INITIAL_PAGINATION = { page: 0, size: 10 };

const ApprovalWorkflowPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const [layoutType, setLayoutType] = useState<WorkflowLayoutType>(WorkflowLayoutType.ListenerWorkflow);
  const [mode, setMode] = useState<Mode>();
  const [formType, setFormType] = useState<WorkflowMode>();
  const [editedData, setEditedData] = useState<any>();
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [paginationHistory, setPaginationHistory] = useState(INITIAL_PAGINATION);
  const [users, setUsers] = useState<any[]>([]);

  const fakeData = [
    {
      id: 'test',
      matrix: [
        {
          type: 'condition',
          combination: 'and',
          field: 'department',
          operator: 'equals',
          value: 'lab',
          annotation: 'stuff'
        },
        {
          type: 'condition',
          combination: 'or',
          field: 'department',
          operator: 'equals',
          value: 'office',
          annotation: 'stuff'
        },
        {
          type: 'condition',
          combination: 'and',
          field: 'region',
          operator: 'equals',
          value: 'US',
          annotation: 'stuff'
        },
        {
          type: 'condition',
          combination: 'or',
          field: 'region',
          operator: 'equals',
          value: 'UK',
          annotation: 'stuff'
        },
        {
          type: 'condition',
          combination: 'or',
          field: 'role',
          operator: 'equals',
          value: 'admin',
          annotation: 'stuff'
        }
      ],
      assignTo: 'admin@qworks.ai',
      limitOfApproval: {
        operator: '==',
        value: '100',
        currencyIsoCode: 'USD',
        annotation: 'stuff'
      }
    }
  ];

  const roles = getLocalStorage('roles');
  const isSuperAdmin = roles?.includes(UserRoles.SuperAdmin);

  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const {
    isLoading: isListenerWorkflowLoading,
    data: allListenerWorkflow,
    refetch: refetchListenerWorkflow
  } = useGetWorkflowQuery({ ...pagination, isListenerWorkflow: true });
  const { isLoading, data: allWorkflow, refetch } = useGetWorkflowQuery({ ...pagination });
  const {
    isLoading: isHistoryLoading,
    data: allHistory,
    refetch: refetchHistory
  } = useGetPipelinesQuery({ ...paginationHistory });
  const { isLoading: isApprovalsLoading, data: allApprovals, refetch: refetchApprovals } = useGetApprovalsQuery({});
  const {
    isLoading: isApprovalMatrixLoading,
    data: allApprovalMatrices,
    refetch: refetchApprovalMatrices
  } = useGetApprovalMatricesQuery({});

  useEffect(() => {
    if (allUsersQuery?.isSuccess) {
      setUsers(allUsersQuery?.data);
    }
  }, [allUsersQuery]);

  useEffect(() => {
    handleRefetch(layoutType);
  }, [layoutType]);

  const workflowMap = useMemo(
    () =>
      allWorkflow?.data?.reduce((acc: Record<string, string>, w: any) => {
        acc[w.id] = w.name;
        return acc;
      }, {}) || {},
    [allWorkflow?.data]
  );

  const userMap = useMemo(
    () =>
      users.reduce((acc: Record<string, string>, w: any) => {
        acc[w.id] = w.name;
        return acc;
      }, {}) || {},
    [users]
  );

  const handlePaginationChange = useCallback((page: number, size: number) => {
    setPagination({ page: page - 1, size });
  }, []);

  const handlePaginationHistoryChange = useCallback((page: number, size: number) => {
    setPaginationHistory({ page: page - 1, size });
  }, []);

  const handleRefetch = useCallback(
    (layoutType: WorkflowLayoutType) => {
      const refetchMap = {
        [WorkflowLayoutType.History]: refetchHistory,
        [WorkflowLayoutType.Approvals]: refetchApprovals,
        [WorkflowLayoutType.ApprovalMatrix]: refetchApprovalMatrices,
        [WorkflowLayoutType.Workflow]: refetch,
        [WorkflowLayoutType.ListenerWorkflow]: refetchListenerWorkflow
      };
      refetchMap[layoutType]?.();
    },
    [refetchHistory, refetchApprovals, refetchApprovalMatrices, refetch, refetchListenerWorkflow]
  );

  const handleOpenModal = useCallback(
    (id: string, type: Mode, workflowMode: WorkflowMode) => {
      const listWorkflows = workflowMode === WorkflowMode.ListenerWorkflow ? allListenerWorkflow : allWorkflow;
      const editedGroup = listWorkflows?.data?.find((item: any) => item.id === id);
      if (editedGroup) {
        setMode(type);
        setFormType(workflowMode);
        setEditedData(editedGroup);
      }
    },
    [allWorkflow?.data]
  );

  const handleOpenApprovalMatricesModal = useCallback(
    (id: string, type: Mode) => {
      const editedGroup = allApprovalMatrices?.data?.find((item: any) => item.id === id);
      setMode(type);
      setFormType(WorkflowMode.ApprovalMatrix);
      setEditedData(editedGroup);
    },
    [allApprovalMatrices?.data]
  );

  const handleOpenCreateWorkflowModal = useCallback(() => {
    setMode(Mode.Create);
    setFormType(WorkflowMode.Workflow);
  }, []);

  const handleOpenCreateListenerWorkflowModal = useCallback(() => {
    setMode(Mode.Create);
    setFormType(WorkflowMode.ListenerWorkflow);
  }, []);

  const handleOpenExecuteWorkflowModal = useCallback(() => {
    setMode(Mode.Create);
    setFormType(WorkflowMode.ExecuteWorkflow);
  }, []);

  const handleApprovalPipelineStep = useCallback(
    (id: string, isApprove: boolean = false) => {
      const editedGroup = allApprovals?.data?.find((item: any) => item.id === id);
      if (editedGroup) {
        setMode(Mode.Edit);
        setFormType(isApprove ? WorkflowMode.Approve : WorkflowMode.Reject);
        setEditedData(editedGroup);
      }
    },
    [allApprovals?.data]
  );

  const handleReassign = useCallback(
    (id: string) => {
      const editedGroup = allApprovals?.data?.find((item: any) => item.id === id);
      if (editedGroup) {
        setMode(Mode.Edit);
        setFormType(WorkflowMode.Reassign);
        setEditedData(editedGroup);
      }
    },
    [allApprovals?.data]
  );

  const handleCloseModal = useCallback(() => {
    setMode(undefined);
  }, []);

  const handlePrimaryClick = useCallback(() => {
    switch (layoutType) {
      case WorkflowLayoutType.ApprovalMatrix:
        handleOpenApprovalMatricesModal('0', Mode.Edit);
        break;
      case WorkflowLayoutType.ListenerWorkflow:
        handleOpenCreateListenerWorkflowModal();
        break;
      default:
        handleOpenCreateWorkflowModal();
    }
  }, [
    handleOpenApprovalMatricesModal,
    handleOpenCreateListenerWorkflowModal,
    handleOpenCreateWorkflowModal,
    layoutType
  ]);

  const getTabs = useCallback(() => {
    const tabDetail = (tabKey: string) => {
      const value = WorkflowLayoutType[tabKey as keyof typeof WorkflowLayoutType];
      return {
        id: value,
        key: value,
        label: value,
        icon: LAYOUT_ICONS[value]
      };
    };

    return isSuperAdmin
      ? Object.keys(WorkflowLayoutType).map((layout) => tabDetail(layout))
      : [tabDetail(WorkflowLayoutType.Approvals)];
  }, [isSuperAdmin]);

  const getPrimaryButton = useCallback(() => {
    if (!isSuperAdmin) return undefined;
    switch (layoutType) {
      case WorkflowLayoutType.ApprovalMatrix:
        return { icon: <PlusOutlined />, name: 'Approval Matrix' };
      case WorkflowLayoutType.ListenerWorkflow:
        return { icon: <PlusOutlined />, name: 'Listener Workflow' };
      default:
        return { icon: <PlusOutlined />, name: 'Approval Workflow' };
    }
  }, [isSuperAdmin, layoutType]);

  const getTableData = useCallback(
    (data: any[], indexOffset: number = 0) =>
      data?.map((eachData: any, index: any) => ({
        ...eachData,
        key: eachData.id,
        serialNumber: index + 1 + indexOffset
      })) || [],
    []
  );

  const renderListenerWorkflowTable = () => (
    <Content>
      <Table
        loading={isListenerWorkflowLoading}
        table={{
          rowData: getTableData(allListenerWorkflow?.data),
          columnDefs: mapTableColumns({
            fields: getWorkflowMetadata(),
            onView: (id: string) => {
              dispatch(setWorkflowMode(WorkflowMode.ViewMode));
              router.push(`listener-workflow/${id}`);
            },
            onEdit: (id: string) => {
              dispatch(setWorkflowMode(WorkflowMode.EditMode));
              router.push(`listener-workflow/${id}`);
            },
            onDelete: (id: string) => handleOpenModal(id, Mode.Delete, WorkflowMode.ListenerWorkflow)
          }),
          components: { nameCellRenderer: (params: any) => params.data.name },
          rowSelection: 'multiple',
          rowMultiSelectWithClick: true,
          suppressRowClickSelection: true
        }}
        pagination={{
          total: allListenerWorkflow?.totalElements,
          size: 'small',
          current: allListenerWorkflow?.currentPage,
          defaultPageSize: pagination.size,
          onChange: handlePaginationChange
        }}
      />
    </Content>
  );

  const renderWorkflowTable = () => (
    <Content>
      <Table
        loading={isLoading}
        table={{
          rowData: getTableData(allWorkflow?.data),
          columnDefs: mapTableColumns({
            fields: getWorkflowMetadata(),
            onView: (id: string) => {
              dispatch(setWorkflowMode(WorkflowMode.ViewMode));
              router.push(`approval-workflow/${id}`);
            },
            onEdit: (id: string) => {
              dispatch(setWorkflowMode(WorkflowMode.EditMode));
              router.push(`approval-workflow/${id}`);
            },
            onDelete: (id: string) => handleOpenModal(id, Mode.Delete, WorkflowMode.Workflow)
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
    </Content>
  );

  const renderHistoryTable = () => (
    <Table
      loading={isHistoryLoading}
      table={{
        rowData: getTableData(allHistory?.data),
        columnDefs: mapTableColumns({
          fields: getProcessMetadata()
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
  );

  const renderApprovalsTable = () => (
    <Table
      loading={isApprovalsLoading}
      table={{
        rowData: getTableData(allApprovals?.data),
        columnDefs: mapTableColumns({
          fields: getApprovalMetadata(workflowMap, userMap),
          customActions: (data: any) => [
            {
              tooltipProps: { title: 'Reassign' },
              buttonProps: {
                icon: <SwapOutlined />,
                onClick: () => handleReassign(data.id)
              }
            },
            {
              tooltipProps: { title: 'Approve' },
              buttonProps: {
                icon: <CheckOutlined />,
                onClick: () => handleApprovalPipelineStep(data.id, true)
              }
            },
            {
              tooltipProps: { title: 'Reject' },
              buttonProps: {
                icon: <CloseOutlined />,
                onClick: () => handleApprovalPipelineStep(data.id)
              }
            }
          ]
        }),
        components: { nameCellRenderer: (params: any) => params.data.name },
        rowSelection: 'multiple',
        rowMultiSelectWithClick: true,
        suppressRowClickSelection: true
      }}
      pagination={{
        total: allApprovals?.totalElements,
        size: 'small',
        current: allApprovals?.currentPage,
        defaultPageSize: pagination.size,
        onChange: handlePaginationChange
      }}
    />
  );

  const detailCellRenderer = (params: any) => (
    <>
      <div style={{ fontWeight: 600, fontSize: 16, margin: 8 }}>Matrix</div>

      <Table
        table={{
          rowData: params.data.matrix || [],
          columnDefs: mapTableColumns({ fields: getMatrixMetadata() })
        }}
      />
    </>
  );

  const renderApprovalMatrixTable = () => (
    <Table
      loading={isApprovalMatrixLoading}
      table={{
        rowData: getTableData(fakeData),
        columnDefs: mapTableColumns({
          fields: getApprovalMatricesMetadata(workflowMap),
          onEdit: (id: string) => handleOpenApprovalMatricesModal(id, Mode.Edit),
          onDelete: (id: string) => handleOpenApprovalMatricesModal(id, Mode.Delete)
        }),
        masterDetail: true,
        detailCellRenderer,
        detailRowHeight: 300,
        rowMultiSelectWithClick: true,
        suppressRowClickSelection: true,
        isRowMaster: (data: any) => Array.isArray(data.matrix) && data.matrix.length > 0
      }}
      pagination={{
        total: allApprovalMatrices?.totalElements,
        size: 'small',
        current: allApprovalMatrices?.currentPage,
        defaultPageSize: pagination.size,
        onChange: handlePaginationChange
      }}
    />
  );

  const renderSpin = () => {
    return (
      <Flex className="size-full items-center justify-center">
        <Spin />
      </Flex>
    );
  };

  const renderContent = () => {
    if (layoutType === WorkflowLayoutType.ListenerWorkflow) {
      return isListenerWorkflowLoading ? renderSpin() : renderListenerWorkflowTable();
    }

    if (layoutType === WorkflowLayoutType.Workflow) {
      return isLoading ? renderSpin() : renderWorkflowTable();
    }

    if (layoutType === WorkflowLayoutType.History) {
      return isHistoryLoading ? renderSpin() : renderHistoryTable();
    }

    if (layoutType === WorkflowLayoutType.Approvals) {
      return isApprovalsLoading ? renderSpin() : renderApprovalsTable();
    }

    return isApprovalMatrixLoading ? renderSpin() : renderApprovalMatrixTable();
  };

  return (
    <ApprovalWorkflowLayout
      mode={mode}
      formType={formType}
      editedData={editedData}
      onCloseModal={handleCloseModal}
      onRefetchData={() => handleRefetch(layoutType)}
      onClickPrimary={handlePrimaryClick}
      primaryButton={getPrimaryButton()}
      onClickOutline={handleOpenExecuteWorkflowModal}
      outlineButton={{
        icon: <PlayCircleOutlined />,
        name: 'Execute Workflow'
      }}
    >
      <Flex vertical className="h-full relative">
        <div>
          <TableActions
            leftActions={
              <Tabs
                className="w-[700px] [&_.ant-tabs-nav]:m-0"
                size="small"
                onChange={(key) => setLayoutType(key as WorkflowLayoutType)}
                items={getTabs()}
              />
            }
            hiddenDropdown={true}
            objectName="catalog"
            onReload={() => handleRefetch(layoutType)}
            onSearchValueChange={() => {}}
          />
        </div>
        <div style={{ height: 'calc(100% - 58px)' }}>{renderContent()}</div>
      </Flex>
    </ApprovalWorkflowLayout>
  );
};

export default ApprovalWorkflowPage;
