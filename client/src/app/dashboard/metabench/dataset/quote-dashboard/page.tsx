/* eslint-disable no-unused-vars */
'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Button, Col, Layout, Row, Skeleton, Tooltip } from 'antd';
import { isEmpty, map } from 'lodash';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { CiCircleList } from 'react-icons/ci';
import { RiDashboardFill } from 'react-icons/ri';

import Loading from '@/components/common/loading/Loading';
import { getSmartQuoteHeaderMetadata } from '@/components/common/metadata/metabench';
import RowActions from '@/components/common/table/RowAction';
import { InfiniteScrollTable, InfiniteScrollTableRef } from '@/components/custom/InfiniteScrollTable';
import SmartQuoteHeaderLayout from '@/components/metabench/smartQuote/SmartQuoteHeaderLayout';
import { PaginationControls } from '@/constants/enums';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { metabench_uri, useGetAllCrmObjectsQuery, useGetSmartQuoteWorkspaceDashboardQuery } from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IQuoteHeaderTableData, SmartQuoteFormType } from '@/types/metabench/smartQuote';
import { Mode } from '@/types/modal';
import { convertDateToRenderWithTime } from '@/utils/dateUtils';
import '../datasetdashboard.css';
import { getLocalStorage } from '@/utils/localStorage';

const Column = dynamic(() => import('@ant-design/plots').then((mod) => mod.Column), {
  ssr: false
});
const Pie = dynamic(() => import('@ant-design/plots').then((mod) => mod.Pie), {
  ssr: false
});

const QuoteDashboard: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams?.get('id');
  const tableRef = useRef<InfiniteScrollTableRef | null>(null);
  const [mode, setMode] = useState<Mode>();
  const [editedData, setEditedData] = useState<IQuoteHeaderTableData>();

  const smartQuoteWorkspaceDashboard = useGetSmartQuoteWorkspaceDashboardQuery({});
  const allAccountsQuery: any = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allOpportunitiesQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 });

  const [columnLineConfig, setColumnLineConfig] = useState({});
  const [pieConfig, setPieConfig] = useState({});
  const [columnLine3dConfig, setColumnLine3dConfig] = useState({});

  useEffect(() => {
    setColumnLineConfig({
      data: smartQuoteWorkspaceDashboard?.data?.barchart1,
      xField: 'labelName',
      yField: 'value',
      shapeField: 'column25D',

      style: {
        fill: ({ color }: any) => color,
        maxWidth: 30,
        radiusTopLeft: 10,
        radiusTopRight: 10
      },
      axis: {
        x: {
          //labelFormatter: (v: any) => `${v?.substr(0, 5)}...`
        }
      }
    });

    setPieConfig({
      data: smartQuoteWorkspaceDashboard?.data?.details,
      angleField: 'value',
      colorField: 'labelName',
      label: {
        text: 'value'
      },
      //legend: false,
      legend: {
        layout: 'grid'
      },
      tooltip: {
        title: 'labelName'
      },
      interaction: {
        elementHighlight: true
      },
      state: {
        inactive: { opacity: 0.5 }
      },
      style: {
        fill: ({ color }: any) => color,
        maxWidth: 50,
        radiusTopLeft: 10,
        radiusTopRight: 10
      }
    });

    setColumnLine3dConfig({
      data: smartQuoteWorkspaceDashboard?.data?.barchart2,
      xField: 'labelName',
      yField: 'value',
      shapeField: 'column25D',
      style: {
        fill: ({ color }: any) => color,
        //maxWidth: 10,
        radiusTopLeft: 10,
        radiusTopRight: 10
      }
    });
  }, [smartQuoteWorkspaceDashboard]);

  const actions = (
    <>
      <span>
        <Tooltip color="black" title="Offers Dashboard">
          <Button
            className="action"
            icon={<RiDashboardFill style={{ fontSize: '15px' }} />}
            shape="circle"
            onClick={() => router.push(`quote-dashboard?id=${id}`)}
            title="Offers Dashboard"
          />
        </Tooltip>
      </span>
      <span>
        <Tooltip color="black" title="View Jobs">
          <Button
            className="action"
            icon={<CiCircleList style={{ fontSize: '15px' }} />}
            shape="circle"
            title="View Job"
          />
        </Tooltip>
      </span>
    </>
  );

  const paginationPromise = (page: number, searchString: string): any => {
    const token = getLocalStorage('accessToken');
    const url = `${metabench_uri}/standard/smartquoteheader?offset=${page}&limit=${PaginationControls.Size}`;
    return fetch(url, {
      body: JSON.stringify({}),
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'POST'
    })
      .then((result) => result.json())
      .then((rowData) => {
        return {
          data: rowData?.data?.results,
          totalRecords: rowData?.data?.totalRecords
        };
      })
      .catch((err) =>
        dispatchResponseMessage({
          response: '',
          entity: '',
          messageType: 'error',
          name: '',
          errorMessage: <>{err?.message}</>
        })
      );
  };

  const handleEditQuote = (row: any) => {
    setMode(Mode.Edit);
    setEditedData(row);
  };
  const handleDeleteQuote = (row: any) => {
    setMode(Mode.Delete);
    setEditedData(row);
  };

  const processCellRenders = () => {
    const cols = map(
      getSmartQuoteHeaderMetadata({
        accountOptions: allAccountsQuery?.data?.data,
        opportunityOptions: allOpportunitiesQuery?.data?.data
      }),
      (fieldInfo) => {
        const cellParams: any = {};
        switch (fieldInfo.name) {
          /* case 'quotenumber':
            cellParams.cellRenderer = (record: any) => (
              <a href="" aria-hidden className="" onClick={() => router.push(`quotes/${record.data.id}}`)}>
                {record.data?.quotenumber}
              </a>
            );
            break; */
          case 'createddate':
            cellParams.cellRenderer = (record: any) => convertDateToRenderWithTime(record.data?.createdDate);
            break;
        }
        return {
          ...cellParams,
          ...fieldInfo,
          field: fieldInfo.name,
          tooltipField: fieldInfo.name,
          headerName: fieldInfo.label
        };
      }
    );
    cols.push({
      headerName: 'actions',
      width: '300px',
      pinned: 'right',
      cellRendererSelector: (params: any) => {
        return {
          component: RowActions,
          params: {
            id: params.data?.id,
            onView: () => router.push(`quote-dashboard/quotes/${params.data?.id}`),
            onDelete: () => handleDeleteQuote(params.data),
            onEdit: () => handleEditQuote(params.data)
          }
        };
      }
    });
    return cols;
  };

  const handleRefetch = () => {
    tableRef.current?.refreshGrid();
  };

  const onClickQuoteListHandler = () => router.push('quote-dashboard/quotes');

  return (
    <SmartQuoteHeaderLayout
      mode={mode}
      editedData={editedData}
      actions={{
        primaryItem: {
          name: 'Quotes',
          icon: <CiCircleList />,
          action: onClickQuoteListHandler
        }
      }}
      onCloseModal={() => setMode(undefined)}
      onRefetchData={handleRefetch}
      openedFormType={SmartQuoteFormType.Header}
      breadcrumb={[
        { title: 'Jobs Workspace', href: '/dashboard/metabench/dataset' },
        { title: 'Smart Quote Workspace' }
      ]}
      title="Smart Quote Workspace"
    >
      <div className="dataset-dashboard h-full">
        <Row>
          <Col span={5}>
            <div className="item todayTotal">
              <div className="title">
                <div className="stat-label">
                  <b>Todays Count</b>
                </div>
                {smartQuoteWorkspaceDashboard.isLoading && <Skeleton.Button active={true} size="large" />}
                {smartQuoteWorkspaceDashboard.isSuccess && (
                  <h4>{smartQuoteWorkspaceDashboard?.data?.cardsCount?.todayQuotesCount}</h4>
                )}
              </div>

              <div className="icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="121" height="26" viewBox="0 0 121 26" fill="none">
                  <path
                    d="M2.81443 7.59999H0.5L0.5 26L120.5 26V9.84021L117.028 15.4402L115.649 17.6802H114.032L110.798 15.4402L108.534 17.6802L101.743 17.6804L98.1858 15.4403L96.2454 12.0797L93.4212 13.7602L90.8753 15.4402L90.0803 18L88.4633 17.6802H86.4779L82.7748 9.84021L81.6176 12.0802L79.7661 9.84021L78.3774 13.7602L74.6743 7.04021L72.5913 9.84021H68.6568L64.4908 4.24022L61.945 7.04021L58.5922 5.36L54.5069 9.83999L51.8803 2L49.9794 9.83999L37.2994 13.2L35.6793 10.96H34.0592L30.3561 7.59999H26.653L25.2644 10.96L19.7098 4.23999L17.3953 13.2L16.2381 9.83999H13.6922L11.3778 2L9.06339 8.71999L7.90617 5.36H4.89741L2.81443 7.59999Z"
                    fill="url(#paint0_linear_4015_1774)"
                    fill-opacity="0.16"
                  />
                  <path
                    d="M0.5 7.59999H2.81443L4.89741 5.36H7.90617L9.06339 8.71999L11.3778 2L13.6922 9.83999H16.2381L17.3953 13.2L19.7098 4.23999L25.2644 10.96L26.653 7.59999H30.3561L34.0592 10.96H35.6793L37.2994 13.2L49.9794 9.83999L51.8803 2L54.5069 9.83999L58.5922 5.36L61.945 7.04021L64.4908 4.24022L68.6568 9.8402H72.5913L74.6743 7.04021L78.3774 13.7602L79.7661 9.8402L81.6176 12.0802L82.7748 9.8402L86.4779 17.6802H88.4633L90.0803 18L90.8753 15.4402L93.4212 13.7602L96.2454 12.0797L98.1858 15.4403L101.743 17.6804L108.534 17.6802L110.798 15.4402L114.032 17.6802H115.649L117.028 15.4402L120.5 9.8402"
                    stroke="#52C41A"
                    stroke-linecap="round"
                  />
                  <defs>
                    <linearGradient
                      id="paint0_linear_4015_1774"
                      x1="60.5"
                      y1="26"
                      x2="60.5"
                      y2="2"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stop-color="#F6FFED" />
                      <stop offset="0.809892" stop-color="#52C41A" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </Col>
          <Col span={5} offset={1}>
            <div className="item success">
              <div className="title">
                <div className="stat-label">
                  <b>Last 30 Days Count</b>
                </div>
                {smartQuoteWorkspaceDashboard.isLoading && <Skeleton.Button active={true} size="large" />}
                {smartQuoteWorkspaceDashboard.isSuccess && (
                  <h4>{smartQuoteWorkspaceDashboard?.data?.cardsCount?.last30DaysQuotesCount}</h4>
                )}
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" width="121" height="26" viewBox="0 0 121 26" fill="none">
                <path
                  d="M3.31443 7.59999H1L1 26L121 26V20L117.528 15.4402L116.149 17.6802H114.532L111.298 15.4402L109.034 17.6802L102.243 17.6804L98.6858 15.4403L96.7454 12.0797L93.9212 13.7602L91.3753 15.4402L90.5803 18L88.9633 17.6802H86.9779L83.2748 9.84021L82.1176 12.0802L80.2661 9.84021L78.8774 13.7602L75.1743 7.04021L73.0913 9.84021H69.1568L64.9908 4.24022L62.445 7.04021L59.0922 5.36L55.0069 9.83999L52.3803 2L50.4794 9.83999L37.7994 13.2L36.1793 10.96H34.5592L30.8561 7.59999H27.153L25.7644 10.96L20.2098 4.23999L17.8953 13.2L16.7381 9.83999H14.1922L11.8778 2L9.56339 8.71999L8.40617 5.36H5.39741L3.31443 7.59999Z"
                  fill="url(#paint0_linear_4015_14288)"
                  fill-opacity="0.16"
                />
                <path
                  d="M1 7.6H3.31443L5.39741 5.36001H8.40617L9.56339 8.72L11.8778 2.00001L14.1922 9.84H16.7381L17.8953 13.2L20.2098 4.24L25.7644 10.96L27.153 7.6H30.8561L34.5592 10.96H36.1793L37.7994 13.2L50.4794 9.84L52.3803 2.00001L55.0069 9.84L59.0922 5.36001L62.4449 7.04022L64.9908 4.24023L69.1568 9.84021H73.0913L75.1743 7.04022L78.8774 13.7602L80.266 9.84021L82.1176 12.0802L83.2748 9.84021L86.9779 17.6802H88.9633L90.5803 18L91.3753 15.4402L93.9212 13.7602L96.7454 12.0797L98.6858 15.4403L102.243 17.6804L109.034 17.6802L111.298 15.4402L114.532 17.6802H116.149L117.528 15.4402L120.231 20"
                  stroke="#FF3D57"
                  stroke-linecap="round"
                />
                <defs>
                  <linearGradient
                    id="paint0_linear_4015_14288"
                    x1="61"
                    y1="26"
                    x2="61"
                    y2="2"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stop-color="#FFECEE" />
                    <stop offset="0.809892" stop-color="#FF3D57" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </Col>
          <Col span={5} offset={1}>
            <div className="item failure">
              <div className="title">
                <div className="stat-label">
                  <b>Approved Quotes</b>
                </div>
                {smartQuoteWorkspaceDashboard.isLoading && <Skeleton.Button active={true} size="large" />}
                {smartQuoteWorkspaceDashboard.isSuccess && (
                  <h4>{smartQuoteWorkspaceDashboard?.data?.cardsCount?.approvedQuotesCount}</h4>
                )}
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" width="121" height="26" viewBox="0 0 121 26" fill="none">
                <path
                  d="M118.186 7.59999H120.5V26L0.499983 26V20L3.97164 15.4402L5.3509 17.6802H6.96789L10.2018 15.4402L12.4656 17.6802L19.2569 17.6804L22.8142 15.4403L24.7546 12.0797L27.5788 13.7602L30.1247 15.4402L30.9197 18L32.5367 17.6802H34.5221L38.2252 9.84021L39.3824 12.0802L41.2339 9.84021L42.6226 13.7602L46.3257 7.04021L48.4087 9.84021H52.3432L56.5092 4.24022L59.055 7.04021L62.4078 5.36L66.4931 9.83999L69.1197 2L71.0206 9.83999L83.7006 13.2L85.3207 10.96H86.9408L90.6439 7.59999H94.347L95.7356 10.96L101.29 4.23999L103.605 13.2L104.762 9.83999H107.308L109.622 2L111.937 8.71999L113.094 5.36H116.103L118.186 7.59999Z"
                  fill="url(#paint0_linear_4015_14306)"
                  fill-opacity="0.16"
                />
                <path
                  d="M120.5 7.59999H118.186L116.103 5.36H113.094L111.937 8.71999L109.622 2L107.308 9.83999H104.762L103.605 13.2L101.29 4.23999L95.7356 10.96L94.347 7.59999H90.6439L86.9408 10.96H85.3207L83.7006 13.2L71.0206 9.83999L69.1197 2L66.4931 9.83999L62.4078 5.36L59.0551 7.04021L56.5092 4.24022L52.3432 9.84021H48.4087L46.3257 7.04021L42.6226 13.7602L41.234 9.84021L39.3824 12.0802L38.2252 9.84021L34.5221 17.6802H32.5367L30.9197 18L30.1247 15.4402L27.5788 13.7602L24.7546 12.0797L22.8142 15.4403L19.2569 17.6804L12.4656 17.6802L10.2018 15.4402L6.9679 17.6802H5.35093L3.97166 15.4402L1.26924 20"
                  stroke="#6161FF"
                  stroke-linecap="round"
                />
                <defs>
                  <linearGradient
                    id="paint0_linear_4015_14306"
                    x1="60.5"
                    y1="26"
                    x2="60.5"
                    y2="2"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stop-color="#EFEFFF" />
                    <stop offset="0.809892" stop-color="#6161FF" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </Col>
          <Col span={5} offset={1}>
            <div className="item total">
              <div className="title">
                <div className="stat-label">
                  <b>Waiting for Approval</b>
                </div>
                {smartQuoteWorkspaceDashboard.isLoading && <Skeleton.Button active={true} size="large" />}
                {smartQuoteWorkspaceDashboard.isSuccess && (
                  <h4>{smartQuoteWorkspaceDashboard?.data?.cardsCount?.awaitingApprovalQuotesCount}</h4>
                )}
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" width="122" height="26" viewBox="0 0 122 26" fill="none">
                <path
                  d="M118.686 7.59999H121V26L0.999983 26V9.84021L4.47164 15.4402L5.8509 17.6802H7.46789L10.7018 15.4402L12.9656 17.6802L19.7569 17.6804L23.3142 15.4403L25.2546 12.0797L28.0788 13.7602L30.6247 15.4402L31.4197 18L33.0367 17.6802H35.0221L38.7252 9.84021L39.8824 12.0802L41.7339 9.84021L43.1226 13.7602L46.8257 7.04021L48.9087 9.84021H52.8432L57.0092 4.24022L59.555 7.04021L62.9078 5.36L66.9931 9.83999L69.6197 2L71.5206 9.83999L84.2006 13.2L85.8207 10.96H87.4408L91.1439 7.59999H94.847L96.2356 10.96L101.79 4.23999L104.105 13.2L105.262 9.83999H107.808L110.122 2L112.437 8.71999L113.594 5.36H116.603L118.686 7.59999Z"
                  fill="url(#paint0_linear_4016_14319)"
                  fill-opacity="0.16"
                />
                <path
                  d="M121 7.59999H118.686L116.603 5.36H113.594L112.437 8.71999L110.122 2L107.808 9.83999H105.262L104.105 13.2L101.79 4.23999L96.2356 10.96L94.847 7.59999H91.1439L87.4408 10.96H85.8207L84.2006 13.2L71.5206 9.83999L69.6197 2L66.9931 9.83999L62.9078 5.36L59.555 7.04021L57.0092 4.24022L52.8432 9.8402H48.9087L46.8257 7.04021L43.1226 13.7602L41.7339 9.8402L39.8824 12.0802L38.7252 9.8402L35.0221 17.6802H33.0367L31.4197 18L30.6247 15.4402L28.0788 13.7602L25.2546 12.0797L23.3142 15.4403L19.7569 17.6804L12.9656 17.6802L10.7018 15.4402L7.46788 17.6802H5.85091L4.47164 15.4402L0.999987 9.8402"
                  stroke="#FFCA00"
                  stroke-linecap="round"
                />
                <defs>
                  <linearGradient
                    id="paint0_linear_4016_14319"
                    x1="61"
                    y1="26"
                    x2="61"
                    y2="2"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stop-color="#FFFAE6" />
                    <stop offset="0.809892" stop-color="#FFCA00" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </Col>
        </Row>

        <Row>
          {!isEmpty(columnLineConfig) && (
            <Col span={11}>
              {' '}
              <b className="graph-heading">Last 10 Days of Smart Quote Summary</b>
              <div className="graph">
                <Column height={300} {...columnLineConfig} />
              </div>
            </Col>
          )}
          {!isEmpty(pieConfig) && (
            <Col span={11} offset={1}>
              <b className="graph-heading">Smart Quote Summary by Opportunity</b>
              <div className="graph">
                <Pie height={300} {...pieConfig} />
              </div>
            </Col>
          )}
        </Row>
        <Row>
          {!isEmpty(columnLine3dConfig) && (
            <Col span={11}>
              {' '}
              <b className="graph-heading">Last 10 Days of Smart Quote Summary</b>
              <div className="graph">
                <Column height={300} {...columnLine3dConfig} />
              </div>
            </Col>
          )}
          {!isEmpty(pieConfig) && (
            <Col span={11} offset={1}>
              <b className="graph-heading">Smart Quote Summary by Opportunity</b>
              <div className="graph">
                <Pie height={300} {...pieConfig} />
              </div>
            </Col>
          )}
        </Row>

        <Row>
          <Col span={24}>
            {allAccountsQuery?.isSuccess && allOpportunitiesQuery?.isSuccess ? (
              <InfiniteScrollTable
                style={{ height: '500px', overflow: 'auto' }}
                table={{
                  cacheBlockSize: PaginationControls.Size,
                  columnDefs: processCellRenders(),
                  pagination: false,
                  paginationAutoPageSize: false,
                  paginationPageSize: PaginationControls.Size,
                  rowModelType: 'infinite',
                  getRowId: (params: any) => params.data.id,
                  rowSelection: 'multiple',
                  rowMultiSelectWithClick: true,
                  suppressRowClickSelection: true
                  //onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
                }}
                extraParams={{
                  paginationPromise,
                  searchString: ''
                }}
                ref={tableRef}
              />
            ) : (
              <Loading />
            )}
          </Col>
        </Row>
      </div>
    </SmartQuoteHeaderLayout>
  );
};

export default QuoteDashboard;
