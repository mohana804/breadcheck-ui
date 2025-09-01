'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Tag } from 'antd';
import { filter, map } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import RowActions from '@/components/common/table/RowAction';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import POSJobLayout from '@/components/metabench/pos/POSJobLayout';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import {
  useGetMetabenchObjByNameQuery,
  useGetSmartQuoteDataByTypeQuery,
  useGetSmartQuoteDetailsByTypeQuery
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { convertDateToRenderWithTime } from '@/utils/dateUtils';

import '../../datasetdashboard.css';

type Props = { params: Params };

const statusColorMap: any = {
  FAILURE: 'error',
  INPROGRESS: 'processing',
  SUCCESS: 'success'
};

const initialJobDetailState = {
  failureCount: null,
  opportunitynumber_s: null,
  successCount: null,
  totalRecordsCount: null
};

const JobDetail: React.FC<Props> = ({ params }) => {
  const { jobId } = params;
  const router = useRouter();
  const recordsRef = useRef<any>(null);
  const [rowData, setRowData] = useState<any>([]);
  const [pagination, setPagination] = useState({ page: 0, size: 20 });
  const [jobData, setJobData] = useState(initialJobDetailState);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: 'Product Ontology',
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const recordDetailQuery = useGetSmartQuoteDetailsByTypeQuery(
    { body: { submittedfileid: jobId }, type: 'productds_ds' },
    { skip: !jobId }
  );

  const recordObjectsQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { submittedfileid: jobId },
      limit: pagination.size,
      offset: pagination.page,
      type: 'productds_ds'
    },
    { skip: !jobId }
  );

  useEffect(() => {
    if (recordObjectsQuery.isSuccess) {
      recordsRef.current = recordObjectsQuery.data?.results;
      setRowData(recordObjectsQuery.data?.results);
    }
  }, [recordObjectsQuery]);

  useEffect(() => {
    if (recordDetailQuery.isSuccess) {
      setJobData(recordDetailQuery.data?.results?.[0]);
    }
  }, [recordDetailQuery]);

  const getPosOntologyProductMetadata = (entityDef: any) => {
    const nameLabelMap = getFieldNameToLabelMap(entityDef);

    const cols: IMetadata[] = [
      {
        canFilter: true,
        cellClass: 'name-cell',
        checkbox: true,
        name: 'productid_s',
        type: FieldDataTypes.input,
        hide: false,
        isEditable: true,
        rules: [{ required: true }],
        isViewable: true,
        label: nameLabelMap?.get('productid_s'),
        minWidth: 260,
        pinned: 'left',
        span: 12
      },
      {
        canFilter: true,
        cellClass: 'cell',
        name: 'quantity_s',
        type: FieldDataTypes.inputNumber,
        hide: false,
        isEditable: true,
        rules: [{ required: true }],
        isViewable: true,
        label: nameLabelMap?.get('quantity_s'),
        span: 12
      },
      {
        cellClass: 'cell',
        name: 'currency_s',
        type: FieldDataTypes.input,
        hide: false,
        isEditable: false,
        isViewable: true,
        label: nameLabelMap?.get('currency_s'),
        minWidth: 150,
        span: 12
      },
      {
        cellClass: 'cell',
        name: 'cfe_s',
        type: FieldDataTypes.input,
        hide: false,
        isEditable: false,
        isViewable: true,
        label: 'CFE',
        minWidth: 150,
        span: 12
      },
      {
        cellClass: 'cell',
        name: 'productnumberssnrnokiacode_s',
        type: FieldDataTypes.input,
        hide: false,
        isEditable: false,
        isViewable: true,
        label: 'Product Number Nokia Code',
        minWidth: 150,
        span: 12
      },
      {
        cellClass: 'cell',
        name: 'cutype_s',
        type: FieldDataTypes.input,
        hide: false,
        isEditable: false,
        isViewable: true,
        label: 'Cu Type',
        minWidth: 150,
        span: 12
      },
      {
        cellClass: 'cell',
        name: 'custatus_s',
        type: FieldDataTypes.input,
        hide: false,
        isEditable: false,
        isViewable: true,
        label: 'Cu Satus',
        minWidth: 150,
        span: 12
      },
      {
        cellClass: 'cell',
        name: 'productdescription_s',
        type: FieldDataTypes.textArea,
        hide: true,
        isEditable: true,
        isViewable: true,
        label: 'Product Description',
        span: 24
      }
    ];
    return cols;
  };

  const processCellRenders = () => {
    const cols = map(getPosOntologyProductMetadata(entityDefQuery?.data), (fieldInfo) => {
      const cellParams: any = {};
      switch (fieldInfo.name) {
        case 'opportunitynumber_s':
          cellParams.cellRenderer = (record: any) => (
            <Tag color={statusColorMap.INPROGRESS}>{record.data?.opportunitynumber_s}</Tag>
          );
          break;
        case 'createddate':
          cellParams.cellRenderer = (record: any) => convertDateToRenderWithTime(record.data?.createdDate);
          break;
        case 'status':
          cellParams.cellRenderer = (record: any) => (
            <Tag color={statusColorMap?.[record.data?.status]}>{record.data?.status}</Tag>
          );
          break;
      }
      return {
        ...cellParams,
        ...fieldInfo,
        field: fieldInfo.name,
        tooltipField: fieldInfo.name,
        headerName: fieldInfo.label
      };
    });
    cols.push({
      headerName: 'actions',
      width: '300px',
      pinned: 'right',
      cellRendererSelector: (record: any) => {
        return {
          component: RowActions,
          params: {
            id: record.data?.id,
            onView: () => router.push(`${jobId}/${record.data?.id}`) /*, 
            onDelete: () => handleJobQuote(params.data), 
            onEdit: () => handleEditQuote(params.data)*/
          }
        };
      }
    });
    return cols;
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handleSearchText = (val: string) => {
    const prevList = recordsRef.current;
    setRowData(() => filter(prevList, (i) => i?.productid_s.toLowerCase().includes(val.toLowerCase())));
  };

  return (
    <POSJobLayout
      detailName={jobData?.opportunitynumber_s ?? 'Job Records'}
      onBack={router.back}
      breadcrumb={[
        { title: 'Workspace', href: '/dashboard/metabench/pos' },
        { title: 'Jobs', href: '/dashboard/metabench/pos/jobs' },
        { title: 'Job Records' }
      ]}
      // primaryAction={{
      //   name: 'View Group Records',
      //   action: () => isSetCfeGroupModalVisible(true)
      // }}
    >
      {/* <Row>
        <Col span={7}>
          <div className="item todayTotal">
            <div className="title">
              <div className="stat-label">
                <b>Success Jobs</b>
              </div>
              <h4>
                {recordDetailQuery.isLoading ? <Skeleton.Button active={true} size="large" /> : jobData?.successCount}
              </h4>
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
        <Col span={7} offset={1}>
          <div className="item success">
            <div className="title">
              <div className="stat-label">
                <b>Failed Jobs</b>
              </div>
              <h4>
                {recordDetailQuery.isLoading ? <Skeleton.Button active={true} size="large" /> : jobData?.failureCount}
              </h4>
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
        <Col span={7} offset={1}>
          <div className="item total">
            <div className="title">
              <div className="stat-label">
                <b>Total Jobs</b>
              </div>
              <h4>
                {recordDetailQuery.isLoading ? (
                  <Skeleton.Button active={true} size="large" />
                ) : (
                  jobData?.totalRecordsCount
                )}
              </h4>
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
      <Row style={{ marginTop: '1rem' }}>
        <Col span={24}>
          
            <Table
          loading={recordObjectsQuery.isFetching}
          table={{
            columnDefs: mapTableColumns({
              fields: processCellRenders(),
              //onView:  (id: string) => router.push(`jobs/${id}`)
            }),
            rowData
          }}
          pagination={{
            total: recordObjectsQuery?.data?.totalRecords,
            size: 'small',
            current: pagination.page + 1,
            defaultPageSize: pagination.size,
            onChange: handlePaginationChange
          }}
          tableActionsProps={{
            hiddenDropdown: true,
            objectName: 'prodds',
            onReload: recordObjectsQuery.refetch,
            onSearchValueChange: handleSearchText
          }}
        />
        </Col>
      </Row> */}
      <Table
        loading={recordObjectsQuery.isFetching}
        table={{
          columnDefs: mapTableColumns({
            fields: processCellRenders()
            //onView:  (id: string) => router.push(`jobs/${id}`)
          }),
          rowData
        }}
        pagination={{
          total: recordObjectsQuery?.data?.totalRecords,
          size: 'small',
          current: pagination.page + 1,
          defaultPageSize: pagination.size,
          onChange: handlePaginationChange
        }}
        tableActionsProps={{
          hiddenDropdown: true,
          objectName: 'prodds',
          onReload: recordObjectsQuery.refetch,
          onSearchValueChange: handleSearchText
        }}
      />
      {/* {isCfeGroupModalVisible && <JobCFEModal open onClose={() => isSetCfeGroupModalVisible(false)} entityId={jobId} />} */}
    </POSJobLayout>
  );
};

export default JobDetail;
