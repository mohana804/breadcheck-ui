'use client';

import { Layout } from 'antd';
import styled from 'styled-components';

import WorkshopOverview from '@/components/workshop/WorkshopOverview';
// const Column = dynamic(() => import('@ant-design/plots').then((mod) => mod.Column), { ssr: false });
// const Pie = dynamic(() => import('@ant-design/plots').then((mod) => mod.Pie), { ssr: false });

const { Content } = Layout;

const DashboardViewDiv = styled.div`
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
`;

const Customer360Dashboard = () => {
  // const [accountId, setAccountId] = useState<string | null>(null);
  // const [accountOptions, setAccountOptions] = useState<any[]>([]);
  // const [pieConfig, setPieConfig] = useState<any>({});
  // const [pieConfig3, setPieConfig3] = useState<any>({});
  // const [columnConfig, setColumnConfig] = useState<any>({});
  // const [columnConfig2, setColumnConfig2] = useState<any>({});

  // const allAccountsQuery = useGetAllCrmObjectsQuery({ type: 'accounts', page: 0, size: 999 });
  // const allDashboardsQuery = useGetMetabenchApiQuery({ pathName: 'customer360/dashboards' });
  // const dashboardsByAccountQuery = useGetMetabenchApiQuery(
  //   { pathName: `customer360/dashboards?accountId=${accountId}` },
  //   { skip: !accountId }
  // );

  // useEffect(() => {
  //   if (allAccountsQuery?.data?.data) {
  //     setAccountOptions(map(allAccountsQuery?.data?.data, (i) => ({ label: i.name, value: i.id })));
  //   }
  // }, [allAccountsQuery]);

  // const configureGraphs = (data: any) => {
  //   setPieConfig({
  //     data: data?.graph1,
  //     angleField: 'value',
  //     colorField: 'labelName',
  //     label: { text: 'value' },
  //     legend: { layout: 'grid' },
  //     tooltip: { title: 'labelName' },
  //     interaction: { elementHighlight: true },
  //     state: { inactive: { opacity: 0.5 } }
  //   });

  //   setPieConfig3({
  //     data: data?.graph3,
  //     angleField: 'value',
  //     colorField: 'labelName',
  //     label: { text: 'value' },
  //     legend: { layout: 'grid' },
  //     tooltip: { title: 'labelName' },
  //     interaction: { elementHighlight: true },
  //     state: { inactive: { opacity: 0.5 } }
  //   });

  //   setColumnConfig({
  //     data: data?.graph4,
  //     xField: 'labelName',
  //     yField: 'value',
  //     shapeField: 'column25D',
  //     style: { radiusTopLeft: 10, radiusTopRight: 10 }
  //   });

  //   setColumnConfig2({
  //     data: map(data?.graph2, (i) => ({ ...i, value: Math.round(i.value) })),
  //     xField: 'labelName',
  //     yField: 'value',
  //     shapeField: 'column25D',
  //     style: { radiusTopLeft: 10, radiusTopRight: 10 }
  //   });
  // };

  // useEffect(() => {
  //   if (allDashboardsQuery?.data) {
  //     configureGraphs(allDashboardsQuery.data);
  //   }
  // }, [allDashboardsQuery]);

  // useEffect(() => {
  //   if (dashboardsByAccountQuery?.data) {
  //     configureGraphs(dashboardsByAccountQuery.data);
  //   }
  // }, [dashboardsByAccountQuery]);

  // const handleAccountChange = (value: string) => {
  //   setAccountId(value);
  // };

  // const findAccountName = (id: string) => find(allAccountsQuery?.data?.data, (i) => i.id === id)?.name;

  return (
    <DashboardViewDiv>
      <Layout style={{ minHeight: '100vh' }}>
        <Layout className="site-layout">
          <Content>
            {/* <div className="header">
              <div style={{ marginBottom: 16 }}>
                <h3>
                  Account: <Select value={accountId} onChange={handleAccountChange} options={accountOptions} />
                </h3>
              </div>
            </div>

            {allDashboardsQuery.isLoading || dashboardsByAccountQuery.isLoading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Loading />
              </div>
            ) : (
              <Row gutter={16}>
                {!isEmpty(pieConfig?.data) && (
                  <Col span={12}>
                    <Card
                      title={<div className="text-base font-medium">Opportunity by Status</div>}
                      className="rounded-md mb-4"
                    >
                      <div className="graph">
                        <Pie height={300} {...pieConfig} />
                      </div>
                    </Card>
                  </Col>
                )}
                {!isEmpty(pieConfig3?.data) && (
                  <Col span={12}>
                    <Card
                      title={<div className="text-base font-medium">Offers by Status</div>}
                      className="rounded-md mb-4"
                    >
                      <div className="graph">
                        <Pie height={300} {...pieConfig3} />
                      </div>
                    </Card>
                  </Col>
                )}
                {!isEmpty(columnConfig?.data) && (
                  <Col span={12}>
                    <Card
                      title={<div className="text-base font-medium">Monthly Offer Progress</div>}
                      className="rounded-md mb-4"
                    >
                      <div className="graph">
                        <Column height={300} {...columnConfig} />
                      </div>
                    </Card>
                  </Col>
                )}
                {!isEmpty(columnConfig2?.data) && (
                  <Col span={12}>
                    <Card
                      title={<div className="text-base font-medium">Revenue by Month</div>}
                      className="rounded-md mb-4"
                    >
                      <div className="graph">
                        <Column height={300} {...columnConfig2} />
                      </div>
                    </Card>
                  </Col>
                )}
              </Row>
            )} */}
            <WorkshopOverview title="Dashboard" />
          </Content>
        </Layout>
      </Layout>
    </DashboardViewDiv>
  );
};

export default Customer360Dashboard;
