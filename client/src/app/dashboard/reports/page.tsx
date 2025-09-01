'use client';

import type { ReactElement } from 'react';
import React, { useEffect, useState } from 'react';

import { Button, Card, DatePicker, Form, Input, Select, Space, Tabs } from 'antd';
import type { SelectProps } from 'antd';
import axios from 'axios';
import dayjs from 'dayjs';
import { filter } from 'lodash';

import { getContractMetadata } from '@/components/common/metadata/clm';
import { getQuoteMetadata } from '@/components/common/metadata/pricing';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetAllCrmObjectsQuery } from '@/redux/actions/crmAPI';
import { useGenerateReportMutation, metabench_uri } from '@/redux/actions/metabenchAPI';
import { useGetAllRbacObjectsQuery } from '@/redux/actions/rbacAPI';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { mapToUnixDate } from '@/utils/dateUtils';

interface ReportFormValues {
  fromCreatedDate: number;
  toCreatedDate: number;
  fromModifiedDate?: number;
  toModifiedDate?: number;
  createdBy?: string;
  accountId?: string;
  accountName?: string;
  opportunityName?: string;
  type: 'quote' | 'contract';
}

interface ReportFormProps {
  type: 'quote' | 'contract';
}

function ReportForm({ type }: ReportFormProps): ReactElement {
  const [form] = Form.useForm<ReportFormValues>();
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [reportData, setReportData] = useState<any>({});
  const [pagination, setPagination] = useState({ page: 0, size: 20 });

  const { data: usersData = [], isLoading: loadingUsers } = useGetAllRbacObjectsQuery({
    pathName: ApiPathNames.Rbac.user
  });
  const { data: accountsData, isLoading: loadingAccounts } = useGetAllCrmObjectsQuery({
    type: crm_types.accounts,
    page: 0,
    size: 999
  });
  const allOppsQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 });
  const [generateReport] = useGenerateReportMutation();

  const handleDownload = async (values: ReportFormValues) => {
    setIsDownloading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const payload = {
        fromcreatedate: values.fromCreatedDate ? mapToUnixDate(values.fromCreatedDate) : undefined,
        tocreatedate: values.toCreatedDate ? mapToUnixDate(values.toCreatedDate) : undefined,
        frommodifieddate: values.fromModifiedDate ? mapToUnixDate(values.fromModifiedDate) : undefined,
        tomodifieddate: values.toModifiedDate ? mapToUnixDate(values.toModifiedDate) : undefined,
        createdby: values.createdBy,
        accountname: values.accountName,
        opportunityname: values.opportunityName,
        scope: type
      };
      await axios({
        data: payload,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'POST',
        responseType: 'blob',
        url: `${metabench_uri}/reports/download`
      }).then((response: any) => {
        //For Xlsx
        //response content type extention is .ms-excel hence not using Blog constructor below
        const url = window.URL.createObjectURL(response.data);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${type?.toUpperCase()}-report-${dayjs().format('YYYY-MM-DD')}`);
        document.body.appendChild(link);
        link.click();
        dispatchResponseMessage({
          response,
          entity: type?.toUpperCase(),
          messageType: 'success',
          name: '',
          successMessage: <>Report downloaded successfully</>
        });
      });
    } catch (error) {
      dispatchResponseMessage({
        entity: type?.toUpperCase(),
        messageType: 'error',
        name: '',
        successMessage: <>Failed to download report</>
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleAccountChange: SelectProps['onChange'] = (value, option) => {
    if (!Array.isArray(option)) {
      form.setFieldValue('accountName', option?.label);
    }
  };

  const handleOptyChange: SelectProps['onChange'] = (value, option) => {
    if (!Array.isArray(option)) {
      form.setFieldValue('opportunityName', option?.label);
    }
  };

  const handleSubmit = async (values: ReportFormValues): Promise<void> => {
    setIsLoading(true);
    try {
      const response: any = await generateReport({
        requestBody: {
          fromcreatedate: values.fromCreatedDate ? mapToUnixDate(values.fromCreatedDate) : undefined,
          tocreatedate: values.toCreatedDate ? mapToUnixDate(values.toCreatedDate) : undefined,
          frommodifieddate: values.fromModifiedDate ? mapToUnixDate(values.fromModifiedDate) : undefined,
          tomodifieddate: values.toModifiedDate ? mapToUnixDate(values.toModifiedDate) : undefined,
          createdby: values.createdBy,
          accountname: values.accountName,
          opportunityname: values.opportunityName,
          scope: type
        },
        page: pagination.page,
        size: pagination.size
      }).unwrap();
      setReportData(response?.data);
      dispatchResponseMessage({
        response,
        entity: type?.toUpperCase(),
        messageType: 'success',
        name: '',
        successMessage: <>Report generated successfully</>
      });
    } catch (error) {
      dispatchResponseMessage({
        entity: type?.toUpperCase(),
        messageType: 'error',
        name: '',
        successMessage: <>Failed to generate report</>
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger handleSubmit when pagination changes and form has values
  useEffect(() => {
    const values = form.getFieldsValue();
    if (values) {
      handleSubmit(values);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.size]);

  const getFields = () => {
    let fields: IMetadata[] = [];
    if (type === 'quote') {
      fields = getQuoteMetadata({});
    }
    if (type === 'contract') {
      fields = getContractMetadata({});
    }
    return fields.map((field) => ({
      ...field,
      name: typeof field.name === 'string' ? field.name.toLowerCase() : field.name
    }));
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  return (
    <>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          type
        }}
        className="space-y-4 max-w-full"
      >
        <div className="grid grid-cols-8 gap-4">
          <div className="col-span-1">
            <Form.Item
              label="Created Date (From)"
              name="fromCreatedDate"
              rules={[{ required: false, message: 'Please select start date' }]}
            >
              <DatePicker className="w-full" />
            </Form.Item>
          </div>
          <div className="col-span-1">
            <Form.Item
              label="Created Date (To)"
              name="toCreatedDate"
              rules={[{ required: false, message: 'Please select end date' }]}
            >
              <DatePicker className="w-full" />
            </Form.Item>
          </div>
          <div className="col-span-1">
            <Form.Item label="Modified Date (From)" name="fromModifiedDate">
              <DatePicker className="w-full" />
            </Form.Item>
          </div>
          <div className="col-span-1">
            <Form.Item label="Modified Date (To)" name="toModifiedDate">
              <DatePicker className="w-full" />
            </Form.Item>
          </div>
          <div className="col-span-1">
            <Form.Item label="Created By" name="createdBy">
              <Select
                showSearch
                placeholder="Select user"
                loading={loadingUsers}
                optionFilterProp="children"
                options={usersData?.map((user: any) => ({
                  value: user.id,
                  label: user.name || user.email
                }))}
              />
            </Form.Item>
          </div>
          <div className="col-span-1">
            <Form.Item label="Account" name="accountId">
              <Select
                showSearch
                placeholder="Select account"
                loading={loadingAccounts}
                optionFilterProp="children"
                onChange={handleAccountChange}
                options={accountsData?.data?.map((account: any) => ({
                  value: account.id,
                  label: account.name
                }))}
              />
            </Form.Item>
          </div>
          <div className="col-span-2">
            <Form.Item shouldUpdate={(prev, curr) => prev.accountId !== curr.accountId}>
              {() => (
                <Form.Item label="Opportunity" name="opportunityId">
                  <Select
                    showSearch
                    placeholder="Select opportunity"
                    disabled={!form.getFieldValue('accountId')}
                    loading={allOppsQuery.isLoading}
                    optionFilterProp="children"
                    onChange={handleOptyChange}
                    options={filter(
                      allOppsQuery?.data?.data,
                      (opp) => opp.accountId === form.getFieldValue('accountId')
                    )?.map((opty: any) => ({
                      value: opty.id,
                      label: opty.name
                    }))}
                  />
                </Form.Item>
              )}
            </Form.Item>
          </div>
          <Form.Item name="accountName" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="opportunityName" hidden>
            <Input />
          </Form.Item>
        </div>

        <Form.Item>
          <Space size="middle">
            <Button type="primary" htmlType="submit" loading={isLoading}>
              Generate Report
            </Button>
            <Button type="default" loading={isDownloading} onClick={() => handleDownload(form.getFieldsValue())}>
              Download Excel
            </Button>
            <Button
              onClick={() => {
                form.resetFields();
                setReportData([]);
              }}
            >
              Reset
            </Button>
          </Space>
        </Form.Item>
      </Form>

      <div>
        <Card title="" bordered={false} className="bg-white mt-4 pb-6">
          <Table
            loading={isLoading}
            table={{
              rowData: reportData?.results,
              columnDefs: mapTableColumns({
                fields: getFields()
              }),
              overviewWidth: '390px'
            }}
            pagination={{
              total: reportData?.totalRecords,
              size: 'small',
              current: pagination?.page + 1,
              defaultPageSize: pagination.size,
              onChange: handlePaginationChange
            }}
          />
        </Card>
      </div>
    </>
  );
}

function ReportsPage(): ReactElement {
  const [activeTabKey, setActiveTabKey] = useState<'quote' | 'contract'>('quote');

  const tabItems = [
    {
      key: 'quote',
      label: 'Quote',
      children: <ReportForm type="quote" />
    },
    {
      key: 'contract',
      label: 'Contract',
      children: <ReportForm type="contract" />
    }
  ];

  return (
    <div className="p-4">
      <Card title="Reports" bordered={false} className="bg-white">
        <Tabs
          activeKey={activeTabKey}
          onChange={(key) => setActiveTabKey(key as 'quote' | 'contract')}
          items={tabItems}
        />
      </Card>
    </div>
  );
}

export default ReportsPage;
