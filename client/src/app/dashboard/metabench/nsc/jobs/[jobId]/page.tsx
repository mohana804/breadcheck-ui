'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Flex, Tag } from 'antd';
import { filter, includes, map } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import TableActions from '@/components/common/page/TableActions';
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
import { convertDateToRenderWithTime } from '@/utils/dateUtils';

import CatalogDSFilter from './CatalogDSFilter';

import '../../datasetdashboard.css';

const dsAPIName = 'nscdataset_ds';
const ontologyName = 'NSC';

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
  const [showFilter, setShowFilter] = useState(false);
  const [pagination, setPagination] = useState({ page: 0, size: 100 });
  const [jobData, setJobData] = useState(initialJobDetailState);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: ontologyName,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const recordDetailQuery = useGetSmartQuoteDetailsByTypeQuery(
    { body: { submittedfileid: jobId }, type: dsAPIName },
    { skip: !jobId }
  );

  const recordObjectsQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { submittedfileid: jobId },
      limit: pagination.size,
      offset: pagination.page,
      type: dsAPIName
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

  const getNscOntologyProductMetadata = () => {
    console.log(entityDefQuery?.data?.fieldDefinitions);

    const columns: any[] = map(entityDefQuery?.data?.fieldDefinitions, (i) => {
      return {
        canFilter: true,
        cellClass: 'name-cell',
        checkbox: i.apiName === 'productid_s',
        name: i.apiName,
        type: FieldDataTypes.input,
        hide: !includes(
          [
            'productnumberssnrnokiacode_s',
            'productid_s',
            'position_s',
            'parentposition_s',
            'customermaterialnumber_s',
            'itemcategory_s',
            'quantity_s',
            'quantities_s'
          ],
          i.apiName
        ),
        isEditable: true,
        rules: [{ required: true }],
        isViewable: true,
        label: i.label,
        minWidth: i.apiName === 'productid_s' ? 260 : '',
        pinned: i.apiName === 'productid_s' ? 'left' : '',
        span: 12
      };
    });

    return columns;
  };

  const processCellRenders = () => {
    const cols = map(getNscOntologyProductMetadata(), (fieldInfo) => {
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
    setRowData(() => filter(prevList, (i) => i?.name_s?.toLowerCase()?.includes(val.toLowerCase())));
  };

  return (
    <POSJobLayout
      detailName={jobData?.opportunitynumber_s ?? 'Job Records'}
      onBack={router.back}
      breadcrumb={[
        { title: 'Workspace', href: '/dashboard/metabench/nsc' },
        { title: 'Jobs', href: '/dashboard/metabench/nsc/jobs' },
        { title: 'Job Records' }
      ]}
    >
      <TableActions
        objectName="dscatalog"
        onClickFilter={() => setShowFilter(true)}
        onReload={recordObjectsQuery.refetch}
        onSearchValueChange={handleSearchText}
        hiddenDropdown
      />
      <Flex gap={8} style={{ height: 'calc(100% - 53px)' }}>
        <CatalogDSFilter
          show={showFilter}
          onHide={() => setShowFilter(false)}
          allProducts={recordsRef.current}
          setFilteredProducts={setRowData}
          nameLabelMap={getFieldNameToLabelMap(entityDefQuery?.data)}
        />
        <div className="flex-1 h-full">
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
            // tableActionsProps={{
            //   hiddenDropdown: true,
            //   objectName: 'prodds',
            //   onReload: recordObjectsQuery.refetch,
            //   onSearchValueChange: handleSearchText
            // }}
          />
        </div>
      </Flex>
    </POSJobLayout>
  );
};

export default JobDetail;
