/* eslint-disable no-unused-vars */
'use client';
import React, { useState, useEffect } from 'react';

import {
  UserOutlined,
  VideoCameraOutlined,
  UploadOutlined,
  DownOutlined,
  FileTextOutlined,
  AppstoreOutlined,
  FolderOpenOutlined,
  FolderOutlined,
  CaretRightOutlined
} from '@ant-design/icons';
import { Layout, Menu, Tree, Select, Spin, Form } from 'antd';
import { filter, find, isEmpty, map, size } from 'lodash';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import Loading from '@/components/common/loading/Loading';
import {
  getBillingSchedulesMetadata,
  getEntitlementMetadata,
  getPlansMetadata
} from '@/components/common/metadata/billing/billing';
import ModalForm from '@/components/common/modal/ModalForm';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Collapse from '@/components/custom/Collapse';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import {
  useGetAllBillingObjectsQuery,
  useGetAllCrmObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSmartQuoteDataByTypeQuery,
  useUpsertBillingObjectMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';

const { Header, Sider, Content } = Layout;
const { DirectoryTree } = Tree;

type TreeNode = {
  title: string;
  key: string;
  children?: TreeNode[];
  isLeaf?: boolean;
};

interface OnExpandInfo {
  expanded: boolean;
  node: {
    title: string;
    key: string;
    children?: TreeNode[];
    isLeaf?: boolean;
  };
  nativeEvent: MouseEvent;
}

const TreeViewDiv = styled.div`
  .ant-menu {
    background: #fff;
    color: ${(props) => props.theme.antd.colorTextBase};
    .ant-menu-item {
      margin: 12px 4px;
      letter-spacing: 0.3px;
      border: ${(props) => `1px solid ${props.theme.antd.colorBorder}`};
      .ant-menu-title-content {
        color: ${(props) => props.theme.antd.colorTextBase};
      }
      .ant-menu-item-icon {
        color: ${(props) => props.theme.antd.colorPrimary};
      }
      &.ant-menu-item-selected {
        background: rgb(230, 244, 255);
      }
    }
  }
  aside {
    padding: 24px 12px;
  }
  .ant-layout.site-layout {
    display: flex;
    flex-direction: row-reverse;
    background: #fff;
    padding: 24px 12px;
    .header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      flex-direction: row;
      .ant-select {
        border-radius: 10px;
        margin: 12px;
        padding: 6px;
        width: 8rem;
        background: ${(props) => props.theme.antd.colorBgContainer};
      }
    }
  }
  .ant-tree-list {
    background: #fff;
    .ant-tree-list-holder {
      width: 15rem;
      .ant-tree-list-holder-inner {
        .ant-tree-treenode {
          margin: 4px;
          .ant-tree-title {
            font-size: 14px;
          }
          &.ant-tree-treenode-selected {
            &::before {
              background: rgb(230, 244, 255);
            }
            .ant-tree-title,
            .ant-tree-switcher {
              color: ${(props) => props.theme.antd.colorTextBase};
            }
            .ant-tree-iconEle {
              color: ${(props) => props.theme.antd.colorPrimary};
            }
          }
        }
      }
    }
  }
`;

const TableDiv = styled.div`
  .selected-row {
    background-color: #b7e4ff !important;
  }
  .ant-collapse {
    border-radius: 8px;
    .ant-collapse-item {
      .ant-collapse-header {
        display: flex;
        flex-direction: row-reverse;
        background: #f0efff !important;
        border-top: 8px solid #5e61ff;
        border-radius: 8px 8px 0 0;
        padding-inline: 12px !important;
        .ant-collapse-header-text {
          font-size: 16px;
        }
      }
      .ant-collapse-content {
        background: #fff;
        .table-wrap {
          overflow: auto;
          //max-height: 268px;
          .ag-root {
            border: ${(props) => `1px solid ${props.theme.antd.colorBorder}`};
            border-radius: 0 0 8px 8px;
            height: fit-content;
            .ag-header {
            }
            .ag-cell,
            .ag-header-cell {
              //padding-inline: 12px !important;
            }
          }
        }
      }
    }
  }
`;

const pagerMap = {
  'Active Agents': 'entitlement',
  Plans: 'plan',
  'Billing Schedules': 'billingschedule'
};

interface PageProps {
  searchParams?: any;
}

const BillingDashboard: React.FC<PageProps> = ({ searchParams }) => {
  const [form] = Form.useForm();
  const router = useRouter();

  const [accountId, setAccountId] = useState<any>(searchParams);
  const [openModalType, setOpenModalType] = useState<string | null>(null);
  const [allFields, setAllFields] = useState<any[]>([]);
  const [selectedPlanid, setSelectedPlanid] = useState<string | null>(null);
  const [selectedEntitlementId, setSelectedEntitlementId] = useState<string | null>(null);

  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [loading, setLoading] = useState(false);

  const [accountOptions, setAccountOptions] = useState<any>([]);
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const [upsertBilling] = useUpsertBillingObjectMutation();

  const [paginationByType, setPaginationByType] = useState({
    entitlement: { page: 0, size: isEmpty(searchParams) ? 5 : 10 },
    plan: { page: 0, size: 5 },
    billingschedule: { page: 0, size: 5 }
  });

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Billing.entitlements,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const allEntitlementsQuery = useGetAllBillingObjectsQuery({
    pathName: ApiPathNames.Billing.entitlements,
    offset: paginationByType.entitlement.page,
    limit: paginationByType.entitlement.size
  });

  const entitlementsQuery = useGetAllBillingObjectsQuery(
    {
      pathName: `${ApiPathNames.Billing.entitlements}/byAccount?customerId=${accountId}`,
      offset: paginationByType.entitlement.page,
      limit: paginationByType.entitlement.size
    },
    { skip: !accountId }
  );

  const plansQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { revenueentitlementid: selectedEntitlementId },
      limit: paginationByType.plan.size,
      offset: paginationByType.plan.page,
      type: 'plan'
    },
    { skip: !selectedEntitlementId }
  );

  const billingSchedulesQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { entitlementid: selectedEntitlementId, planid: selectedPlanid },
      limit: paginationByType.billingschedule.size,
      offset: paginationByType.billingschedule.page,
      type: 'billingschedule'
    },
    { skip: !selectedEntitlementId || !selectedPlanid }
  );

  // console.log(entitlementsQuery, entityDefQuery);

  // const allEntitlementsQuery = useGetSmartQuoteDataByTypeQuery({
  //   body: {},
  //   limit: pagination.size,
  //   offset: pagination.page,
  //   type: 'entitlement'
  // });

  useEffect(() => {
    if (allAccountsQuery?.data?.data) {
      setAccountOptions(map(allAccountsQuery?.data?.data, (i) => ({ label: i.name, value: i.id })));
    }
  }, [allAccountsQuery]);

  useEffect(() => {
    if (entitlementsQuery?.data) {
      setSelectedEntitlementId(entitlementsQuery?.data?.results?.[0]?.id);
    }
  }, [entitlementsQuery]);

  useEffect(() => {
    if (allEntitlementsQuery?.data) {
      setSelectedEntitlementId(allEntitlementsQuery?.data?.results?.[0]?.id);
    }
  }, [allEntitlementsQuery]);

  useEffect(() => {
    if (plansQuery?.data) {
      setSelectedPlanid(plansQuery?.data?.results?.[0]?.id);
    }
  }, [plansQuery]);

  // Helper function to add icons to tree data
  const addIconsToTreeData = (data: any) => {
    return data?.map((item: any) => {
      // Add icon property to each item
      const itemWithIcon = {
        ...item,
        icon: item.isLeaf ? <FileTextOutlined /> : <AppstoreOutlined />
      };

      // Recursively process children if they exist
      if (item.children) {
        itemWithIcon.children = addIconsToTreeData(item.children);
      }

      return itemWithIcon;
    });
  };

  // Mock data sources
  const dataSources = {
    source1: [
      {
        title: 'Source 1 - Parent 1',
        key: '0-0',
        children: [
          {
            title: 'Child 1',
            key: '0-0-0',
            children: [
              { title: 'Leaf 1', key: '0-0-0-0', isLeaf: true },
              { title: 'Leaf 2', key: '0-0-0-1', isLeaf: true }
            ]
          },
          {
            title: 'Child 2',
            key: '0-0-1',
            children: [{ title: 'Leaf 3', key: '0-0-1-0', isLeaf: true }]
          }
        ]
      }
    ],
    source2: [
      {
        title: 'Source 2 - Parent 1',
        key: '0-0',
        children: [
          {
            title: 'Different Child 1',
            key: '0-0-0',
            children: [
              { title: 'New Leaf 1', key: '0-0-0-0', isLeaf: true },
              { title: 'New Leaf 2', key: '0-0-0-1', isLeaf: true }
            ]
          }
        ]
      },
      {
        title: 'Source 2 - Parent 2',
        key: '0-1',
        children: [{ title: 'Child 1', key: '0-1-0', isLeaf: true }]
      }
    ],
    source3: [
      {
        title: 'Source 3 - Parent 1',
        key: '0-0',
        children: [
          {
            title: 'Example 1',
            key: '0-0-0',
            isLeaf: true
          },
          {
            title: 'Example 2',
            key: '0-0-1',
            children: [{ title: 'Sub-example', key: '0-0-1-0', isLeaf: true }]
          }
        ]
      }
    ]
  };

  // Load tree data when data source changes
  useEffect(() => {
    const loadTreeData = async () => {
      setLoading(true);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      // const dataWithIcons = addIconsToTreeData(dataSources[accountId]);
      // setTreeData(dataWithIcons);
      setTreeData(dataSources.source1);
      setLoading(false);
    };

    loadTreeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountId]);

  const handleAccountChange = (value: string) => {
    setSelectedEntitlementId(null);
    setSelectedPlanid(null);
    setAccountId(value);
  };

  const onSelect = (keys: any[], info: any) => {
    console.log('Selected:', keys, info);
  };

  const onExpand = (keys: React.Key[], info: OnExpandInfo) => {
    console.log('Expanded:', keys, info);
  };

  // Custom tree icon rendering based on expanded state
  const iconRender = (props: any) => {
    if (props.isLeaf) {
      return <FileTextOutlined />;
    }
    return props.expanded ? <FolderOpenOutlined /> : <FolderOutlined />;
  };

  const onClickMenuItem = (event: any) => {
    console.log(event);
    setOpenModalType('Create Agent');
    setAllFields(filter(getEntitlementMetadata(), (i) => i.isEditable));
  };

  const onViewEntitlement = (id: string) => {
    //setSelectedEntitlementId(id);
    router.replace(`/dashboard/billing/${id}?source=${isEmpty(searchParams) ? 'dashboard' : searchParams}`);
  };

  const onViewPlan = (id: string) => {
    //setSelectedPlanid(id);
    const entitlementId = find(plansQuery?.data?.results, (i) => i.id === id)?.revenueentitlementid;
    router.replace(
      `/dashboard/billing/${entitlementId}/${id}?source=${isEmpty(searchParams) ? 'dashboard' : searchParams}`
    );
  };

  const onViewBillingSchedule = (id: string) => {
    //setSelectedPlanid(id);
    const findItem = find(billingSchedulesQuery?.data?.results, (i) => i.id === id);
    if (findItem) {
      router.replace(
        `/dashboard/billing/${findItem?.entitlementid}/${findItem?.planid}/${id}?source=${isEmpty(searchParams) ? 'dashboard' : searchParams}`
      );
    }
  };

  const handlePaginationChange = (page: number, size: number, name: keyof typeof pagerMap) => {
    setPaginationByType((prev) => ({
      ...prev,
      [pagerMap[name as keyof typeof pagerMap]]: { page: page - 1, size }
    }));
  };

  const renderTable = ({ name, fields, query, pagination }: any) => (
    <TableDiv>
      <Collapse
        key={name}
        defaultActiveKey={[name]}
        className="mb-3 [&_.ant-collapse-header]:bg-white"
        expandIcon={({ isActive }: { isActive?: boolean }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
        items={[
          {
            key: name,
            label: name,
            children: (
              <div className="table-wrap">
                <Table
                  loading={query?.isFetching}
                  table={{
                    columnDefs: mapTableColumns({
                      selectionMap: {},
                      fields,
                      ...(name === 'Active Agents' && { onView: onViewEntitlement }),
                      ...(name === 'Plans' && { onView: onViewPlan }),
                      ...(name === 'Billing Schedules' && { onView: onViewBillingSchedule })
                    }),
                    rowData: query?.data?.results,
                    rowSelection: 'multiple',
                    rowMultiSelectWithClick: true,
                    suppressRowClickSelection: true,
                    onSelectionChanged: (e) => console.log(e.api.getSelectedRows()),
                    onRowClicked: (e) => {
                      if (name === 'Active Agents') {
                        setSelectedEntitlementId(e.data.id);
                      } else if (name === 'Plans') {
                        setSelectedPlanid(e.data.id);
                      }
                    }
                  }}
                  pagination={{
                    total: query?.data?.totalRecords,
                    size: 'small',
                    current: pagination.page + 1,
                    defaultPageSize: pagination.size,
                    onChange: (page, pageSize) => handlePaginationChange(page, pageSize, name)
                  }}
                />
              </div>
            )
          }
        ]}
      />
    </TableDiv>
  );

  const hasEntitlementData = () =>
    isEmpty(accountId) ? !isEmpty(allEntitlementsQuery?.data?.results) : !isEmpty(entitlementsQuery?.data?.results);

  //!isEmpty(allEntitlementsQuery?.data?.results) || !isEmpty(entitlementsQuery?.data?.results);

  const TableView = (
    <>
      {renderTable({
        name: 'Active Agents',
        fields: getEntitlementMetadata(),
        query: isEmpty(accountId) ? allEntitlementsQuery : entitlementsQuery,
        pagination: paginationByType.entitlement
      })}
      {hasEntitlementData() &&
        renderTable({
          name: 'Plans',
          fields: getPlansMetadata(),
          query: plansQuery,
          pagination: paginationByType.plan
        })}
      {hasEntitlementData() &&
        !isEmpty(plansQuery?.data?.results) &&
        renderTable({
          name: 'Billing Schedules',
          fields: getBillingSchedulesMetadata(),
          query: billingSchedulesQuery,
          pagination: paginationByType.billingschedule
        })}
    </>
  );

  const TreeView = (
    <DirectoryTree
      multiple
      switcherIcon={<DownOutlined />}
      showIcon={true}
      icon={iconRender}
      defaultExpandAll
      onSelect={onSelect}
      onExpand={onExpand}
      treeData={treeData}
    />
  );

  const findAccountName = (id?: string) => find(allAccountsQuery?.data?.data, (i) => i.id === id)?.name;

  const handleSubmit = async (values: any) => {
    await upsertBilling({ pathName: ApiPathNames.Billing.entitlements, payload: values });
  };

  return (
    <TreeViewDiv>
      <Layout style={{ minHeight: '100vh' }}>
        {/* <Sider trigger={null} style={{ background: '#fff' }}>
          <Menu
            theme="dark"
            mode="inline"
            onClick={onClickMenuItem}
            items={[
              {
                key: '1',
                icon: <UserOutlined />,
                label: 'Create Agent'
              },
              {
                key: '2',
                icon: <VideoCameraOutlined />,
                label: 'Get Agent'
              },
              {
                key: '3',
                icon: <UploadOutlined />,
                label: 'Upload Agent'
              },
              {
                key: '4',
                icon: <UploadOutlined />,
                label: 'Upgrade Agent'
              },
              {
                key: '5',
                icon: <UploadOutlined />,
                label: 'Retire Agent'
              }
            ]}
          />
        </Sider> */}
        <Layout className="site-layout">
          <Content
            style={{
              padding: 24,
              minHeight: 280,
              background: '#fff'
            }}
          >
            {isEmpty(searchParams) && (
              <div className="header">
                <div style={{ marginBottom: 16 }}>
                  <h3>Billing Data: {findAccountName(accountId)}</h3>
                </div>
                <div>
                  <span>Account</span>
                  <Select value={accountId} onChange={handleAccountChange} options={accountOptions} />
                </div>
              </div>
            )}

            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Loading />
              </div>
            ) : (
              TableView
            )}
          </Content>
        </Layout>
      </Layout>
      {openModalType && (
        <ModalForm
          width={500}
          open={!!openModalType}
          form={form}
          title={openModalType}
          fields={allFields}
          onCancel={() => setOpenModalType(null)}
          onSubmit={handleSubmit}
          //submitting={isLoading}
          primaryActionLabel="Create"
        ></ModalForm>
      )}
    </TreeViewDiv>
  );
};

export default BillingDashboard;
