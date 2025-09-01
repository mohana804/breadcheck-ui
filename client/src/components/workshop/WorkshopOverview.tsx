import React, { useEffect, useState } from 'react';

import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Card, Row, Col, Divider, Form } from 'antd';
import { has, map, round } from 'lodash';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { Text, Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import useFilterClm from '@/hooks/useFilterClm';
import { useGetAllCrmObjectsQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { useGetClmObjectQuery } from '@/redux/actions/clmAPI';
import { clm_types, crm_types } from '@/types/api';

const Pie = dynamic(() => import('@ant-design/charts').then((mod) => mod.Pie), { ssr: false });
const Column = dynamic(() => import('@ant-design/charts').then((mod) => mod.Column), { ssr: false });

const WorkshopOverview: React.FC<{ title?: string }> = ({ title = 'Contracts Dashboard' }) => {
  const router = useRouter();
  const [form] = Form.useForm();
  const [pieConfig, setPieConfig] = useState<any>({});
  const [filterFields, setFilterFields] = useState<any[]>([]);

  const accountId = Form.useWatch('account', form);

  const { data: contractData } = useGetClmObjectQuery({
    pathName: `contracts/dashboard${accountId && accountId !== 'all-accounts' ? `?accountId=${accountId}` : ''}`
  });

  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const { filter, data: filteredClausesData } = useFilterClm({
    type: clm_types.clauses,
    defaultOptions: { isActive: true, size: 1, page: 0 }
  });

  const {
    typeCounts: { active = 0, draft = 0, Draft = 0, awaitingApproval = 0 } = {},
    totalContractValue = 0,
    expiringInNext30Days = 0
  } = contractData || {};

  // fetch data for the first time
  useEffect(() => {
    filter({ options: { isActive: true }, page: 0, size: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectOptionsQuery.data) {
      // const statusOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.status] || [];
      const typeOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.type];
      const accountOptions =
        map(allAccountsQuery.data?.data, (e) => {
          return { id: e.id, name: e.name };
        }) || [];
      // console.log({ accountOptions });
      // console.log({ allAccountsQuery });

      setFilterFields([
        // {
        //   name: 'status',
        //   label: 'Status',
        //   type: FieldDataTypes.picklist,
        //   fieldDataType: FieldDataTypes.picklist,
        //   isEditable: true,
        //   isViewable: true,
        //   span: 8,
        //   options: [...[{ selectValue: 'all-statuses', displayName: 'All Statuses' }], ...statusOptions],
        //   optionsKeyField: 'selectValue',
        //   optionsNameField: 'displayName',
        //   size: 'middle',
        //   placeholder: 'Select Status',
        //   disableSortOptions: true
        // },
        {
          name: 'type',
          label: 'Type',
          type: FieldDataTypes.picklist,
          fieldDataType: FieldDataTypes.picklist,
          isEditable: true,
          isViewable: true,
          span: 12,
          options: [...[{ selectValue: 'all-types', displayName: 'All Types' }], ...typeOptions],
          optionsKeyField: 'selectValue',
          optionsNameField: 'displayName',
          size: 'middle',
          placeholder: 'Select Type',
          disableSortOptions: true
        },
        {
          name: 'account',
          label: 'Account',
          type: FieldDataTypes.picklist,
          fieldDataType: FieldDataTypes.picklist,
          isEditable: true,
          isViewable: true,
          span: 12,
          options: [...[{ id: 'all-accounts', name: 'All Accounts' }], ...accountOptions],
          optionsKeyField: 'id',
          optionsNameField: 'name',
          size: 'middle',
          placeholder: 'Select Account',
          disableSortOptions: true
        }
      ]);
    }
  }, [allAccountsQuery, selectOptionsQuery]);

  // eslint-disable-next-line no-unused-vars
  const pendingContractsData = [
    {
      key: '1',
      number: 'C-1001',
      amount: '$25,000',
      stage: 'Legal Review'
    },
    {
      key: '2',
      number: 'C-1002',
      amount: '$50,000',
      stage: 'Budgetary'
    },
    {
      key: '3',
      number: 'C-1003',
      amount: '$30,000',
      stage: 'Sales Review'
    }
  ];

  // eslint-disable-next-line no-unused-vars
  const pendingContractsColumns = [
    {
      title: 'Contract Number',
      dataIndex: 'number',
      key: 'number'
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount'
    },
    {
      title: 'Stage',
      dataIndex: 'stage',
      key: 'stage'
    }
  ];

  const activityData = [
    {
      key: '1',
      event: 'Contract C-1004 modified',
      time: '1 day ago'
    },
    {
      key: '2',
      event: 'Contract C-1003 approved',
      time: '2 day ago'
    },
    {
      key: '3',
      event: 'Contract C-1002 submitted for approval',
      time: '4 day ago'
    }
  ];

  const columnData = [
    { account: 'Account 1', value: 25, color: '#416fc0' },
    { account: 'Account 2', value: 38, color: '#7372bd' },
    { account: 'Account 3', value: 52, color: '#a6d6b8' },
    { account: 'Account 4', value: 35, color: '#6d9ad4' },
    { account: 'Account 5', value: 20, color: '#416fc0' },
    { account: 'Account 6', value: 35, color: '#6d9ad4' },
    { account: 'Account 7', value: 45, color: '#b9c9e7' }
  ];

  const columnConfig = {
    data: columnData,
    xField: 'account',
    yField: 'value',
    color: ({ color }: { color: string }) => color,
    columnWidthRatio: 0.4,
    label: false,
    xAxis: {
      label: null,
      line: null,
      grid: null
    },
    yAxis: {
      label: null,
      grid: {
        line: {
          style: {
            stroke: '#f0f0f0',
            lineWidth: 1,
            lineDash: [4, 4]
          }
        }
      }
    },
    legend: false
  };

  useEffect(() => {
    if (contractData) {
      setPieConfig({
        data: [
          { type: 'Draft', value: parseInt(draft) || parseInt(Draft) },
          { type: 'Active', value: parseInt(active) },
          { type: 'Expired', value: parseInt(expiringInNext30Days) }
        ],
        angleField: 'value',
        colorField: 'type',
        radius: 0.8,
        tooltip: { title: 'type' },
        legend: {
          color: {
            title: false,
            position: 'right',
            rowPadding: 5,
            itemMarker: 'circle'
          }
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contractData]);

  const onValuesChange = (changedValues: any) => {
    if (has(changedValues, 'type')) {
      filter({
        options: {
          isActive: true,
          ...(changedValues.type === 'all-types' ? {} : { clauseAppliedTo: changedValues.type })
        },
        page: 0,
        size: 1
      });
    }
  };

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden">
      <div className="flex justify-between items-center mb-5">
        <Title level={3} className="m-0 font-medium">
          {title}
        </Title>
        <div className="flex gap-2">
          <Form form={form} layout="vertical" className="flex gap-2" onValuesChange={onValuesChange}>
            <FormItemsRenderer fields={filterFields} form={form} rowGutter={0} colGutter={0} />
          </Form>
        </div>
      </div>
      <Divider className="my-2" />
      <Row gutter={16} className="mb-5">
        <Col span={6}>
          <Card
            className="bg-[#4a77c5] text-white text-center rounded-md cursor-pointer"
            onClick={() => router.push('/dashboard/clm/contract?status=active')}
          >
            <div className="py-6">
              <Title level={1} className="text-white text-6xl font-medium m-0 leading-none">
                {active}
              </Title>
              <div className="text-lg mt-2">Active Contracts</div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card
            className="bg-[#6d9ad4] text-white text-center rounded-md cursor-pointer"
            onClick={() => router.push('/dashboard/clm/contract?endDateDays=30')}
          >
            <div className="py-6">
              <Title level={1} className="text-white text-6xl font-medium m-0 leading-none">
                {expiringInNext30Days}
              </Title>
              <div className="text-lg mt-2">Expiring in 30 Days</div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card
            className="bg-[#8e7fc2] text-white text-center rounded-md cursor-pointer"
            onClick={() => router.push('/dashboard/clm/contract?status=awaitingApproval')}
          >
            <div className="py-6">
              <Title level={1} className="text-white text-6xl font-medium m-0 leading-none">
                {awaitingApproval}
              </Title>
              <div className="text-lg mt-2">Awaiting Approval</div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card className="bg-[#a6d6b8] text-center rounded-md mr-2">
            <div className="py-6">
              <Text ellipsis level={1} className="text-4xl font-medium m-0 leading-none">
                {round(totalContractValue, 2)}
              </Text>
              <div className="text-lg mt-8">Total Value</div>
            </div>
          </Card>
        </Col>
      </Row>
      <Row gutter={16} className="mb-5">
        <Col span={12}>
          <Card title={<div className="text-base font-medium">Contracts by Status</div>} className="rounded-md mb-4">
            <div className="h-60">
              <Pie {...pieConfig} />
            </div>
          </Card>
          <Card className="rounded-md">
            <div className="flex flex-col">
              {activityData.map((item) => (
                <div
                  key={item.key}
                  className="flex justify-between py-4 border-b border-solid border-gray-100 last:border-b-0"
                >
                  <Text className="text-sm">{item.event}</Text>
                  <Text type="secondary" className="text-sm">
                    {item.time}
                  </Text>
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card title={<div className="text-base font-medium">Contracts by Account</div>} className="rounded-md mb-4">
            <div className="h-60">
              <Column {...columnConfig} />
            </div>
          </Card>
          <Card title={<div className="text-base font-medium">Clause Risk Warnings</div>} className="mb-4 rounded-md">
            <div className="flex items-center py-2">
              <ExclamationCircleOutlined className="text-2xl text-[#ffc107] mr-4" />
              <Text className="text-base">{filteredClausesData?.totalElements ?? 0} anomalous clauses detected</Text>
            </div>
          </Card>
          {/* <Card
            title={<div className="text-base font-medium">Contracts Pending Approval</div>}
            className="rounded-md mb-4"
          >
            <Table
              dataSource={pendingContractsData}
              columns={pendingContractsColumns}
              pagination={false}
              size="middle"
            />
          </Card>
          <Card title={<div className="text-base font-medium">Activity Timeline</div>} className="rounded-md">
            <div className="flex flex-col">
              {activityData.map((item) => (
                <div
                  key={item.key}
                  className="flex justify-between py-4 border-b border-solid border-gray-100 last:border-b-0"
                >
                  <Text className="text-sm">{item.event}</Text>
                </div>
              ))}
            </div>
          </Card> */}
        </Col>
      </Row>
    </div>
  );
};

export default WorkshopOverview;
