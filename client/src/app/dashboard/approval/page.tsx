'use client';
import React, { useEffect, useState } from 'react';

import { ContainerOutlined, FileTextOutlined, NodeExpandOutlined } from '@ant-design/icons';
import { Flex, Tabs } from 'antd';
import { each } from 'lodash';

import QuickStats from '@/components/approval/QuickStats';
import { getApprovalMetadata } from '@/components/common/metadata/approval/approval';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { useGetApprovalRequestTransactionByTargetObjectQuery } from '@/redux/actions';
import { ApprovalLayoutType } from '@/types/approval';

const layoutIcons: { [key: string]: React.ReactNode } = {
  [ApprovalLayoutType.Quote]: <NodeExpandOutlined />,
  [ApprovalLayoutType.Contract]: <FileTextOutlined />,
  [ApprovalLayoutType.LineItem]: <ContainerOutlined />
};

const ApprovalPage: React.FC = () => {
  const [rowData, setRowData] = useState<any[]>([]);
  const [layoutType, setLayoutType] = useState<ApprovalLayoutType>(ApprovalLayoutType.Quote);
  const [pagination, setPagination] = useState({ page: 0, size: 20 });

  const {
    data: allTransactions = [],
    error,
    isFetching: isTransactionsFetching = false,
    isSuccess: isTransactionsSuccess = false
  } = useGetApprovalRequestTransactionByTargetObjectQuery({
    targetObject: layoutType,
    page: pagination.page,
    size: pagination.size
  });

  useEffect(() => {
    if (isTransactionsSuccess) {
      const mapped: any = [];
      each(allTransactions, (eachTrans) => {
        const item: any = {
          id: eachTrans?.id,
          name: eachTrans?.name ?? '-',
          processStatus: eachTrans?.status,
          targetObjectName: eachTrans?.targetObjectName
        };
        each(eachTrans?.approvalStepTransactions, (eachStepTrans) => {
          item.approver = eachStepTrans?.approver;
          item.dueDate = eachStepTrans?.dueDate;
          item.stepStatus = eachStepTrans?.status;
          mapped.push(item);
        });
      });
      setRowData(mapped);
    }
  }, [allTransactions, isTransactionsSuccess]);

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  return (
    <CommonPageLayout error={error} headingProps={{ title: 'Approval Dashboard' }}>
      <QuickStats />
      <Flex style={{ height: 'calc(100% - 142px)' }}>
        <Table
          loading={isTransactionsFetching}
          table={{
            rowData: rowData.map((eachData, index) => ({
              ...eachData,
              serialNumber: index + 1
            })),
            columnDefs: mapTableColumns({ fields: getApprovalMetadata() }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true
          }}
          tableActionsProps={{
            leftActions: (
              <Tabs
                className="[&_.ant-tabs-nav]:m-0 mt-2"
                size="small"
                onChange={(key) => setLayoutType(key as ApprovalLayoutType)}
                items={Object.keys(ApprovalLayoutType).map((layout) => ({
                  id: layout,
                  key: layout,
                  label: layout === ApprovalLayoutType.LineItem ? 'Line Item' : layout,
                  icon: layoutIcons[layout]
                }))}
              />
            ),
            hiddenDropdown: true,
            objectName: 'approval'
          }}
          pagination={{
            total: allTransactions?.data?.totalElements,
            size: 'small',
            current: allTransactions?.data?.currentPage,
            defaultPageSize: pagination.size,
            onChange: handlePaginationChange
          }}
        />
      </Flex>
    </CommonPageLayout>
  );
};

export default ApprovalPage;
