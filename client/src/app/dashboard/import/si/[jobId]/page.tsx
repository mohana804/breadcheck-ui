'use client';
import React, { useEffect, useRef, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { Button, Flex } from 'antd';
import { filter, find, isString, keys, map, some } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import JobCreateSiModal from '@/components/catalog/modal/JobCreateSiModal';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import ProductFilterSidebar from '@/components/setup/product/ProductFilterSidebar';
import { JobStatus } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import {
  useGetAllJobsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSmartQuoteDataByTypeQuery,
  useGetSmartQuoteDetailsByTypeQuery
} from '@/redux/actions';

import { getSIMetadata } from './helper';

type Props = { params: Params };

const initialJobDetailState = {
  failureCount: null,
  opportunitynumber_s: null,
  successCount: null,
  totalRecordsCount: null
};

const dsAPIName = 'sidataset_ds';
const ontologyName = 'SIOntology';

const JobDetail: React.FC<Props> = ({ params }) => {
  const { jobId } = params;
  const router = useRouter();
  const recordsRef = useRef<any[]>([]);
  const gridApiRef = useRef<GridApi | null>(null);

  const [rowData, setRowData] = useState<any>();
  const [jobData, setJobData] = useState(initialJobDetailState);
  const [showFilter, setShowFilter] = useState(true);
  const [pagination, setPagination] = useState({ page: 0, size: 20 });
  const [openedModal, setOpenedModal] = useState(false);
  const [disableButton, setDisableButton] = useState(false);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: ontologyName,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const allJobsQuery = useGetAllJobsQuery({
    pathName: ApiPathNames.Metabench.jobs_all,
    payload: {
      dataset: 'SI DataSet',
      page: pagination.page,
      size: pagination.size
    }
  });

  const recordDetailQuery = useGetSmartQuoteDetailsByTypeQuery({
    body: { submittedfileid: jobId },
    type: dsAPIName
  });

  const recordObjectsQuery = useGetSmartQuoteDataByTypeQuery({
    body: { submittedfileid: jobId },
    limit: pagination.size,
    offset: pagination.page,
    type: dsAPIName
  });

  useEffect(() => {
    if (allJobsQuery?.isSuccess) {
      const foundJob = find(allJobsQuery?.data?.results, (e) => e?.id === jobId);
      setDisableButton(foundJob?.status !== JobStatus.DATASET_LOADED);
    }
  }, [allJobsQuery, jobId]);

  useEffect(() => {
    if (recordObjectsQuery.isSuccess) {
      // convert number type string value to number type -> aggFunc - sum only work when value is a number
      let records = map(recordObjectsQuery.data?.results || [], (r) => {
        let updatedRecord = { ...r };
        for (let key in updatedRecord) {
          if (!isNaN(updatedRecord[key]) && !!updatedRecord[key]) {
            updatedRecord[key] = Number(updatedRecord[key]);
          }
        }
        return updatedRecord;
      });
      // console.log(records);

      recordsRef.current = records;
      if (!rowData) setRowData(records);
      else gridApiRef.current?.setRowData(records);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordObjectsQuery]);

  useEffect(() => {
    if (recordDetailQuery.isSuccess) {
      setJobData(recordDetailQuery.data?.results?.[0]);
    }
  }, [recordDetailQuery]);

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handleSearchText = (val: string) => {
    const prevList = recordsRef.current;
    gridApiRef.current?.setRowData(
      filter(prevList, (i) =>
        some(keys(i), (key) => isString(i[key]) && i[key]?.toLowerCase().includes(val.toLowerCase()))
      )
    );
  };

  const onCancel = () => {
    allJobsQuery.refetch();
    setOpenedModal(false);
  };

  return (
    <CommonPageLayout
      headingProps={{
        entityName: EntityNames.Common.pos,
        title: jobData?.opportunitynumber_s ?? 'Job Records',
        onBack: () => router.push(`/dashboard/import/si`),
        breadcrumb: [
          { title: 'Import', href: '/dashboard/import' },
          { title: 'SI', href: `/dashboard/import/si` },
          { title: 'Job Records' }
        ],
        buttons: [
          <Button
            disabled={disableButton}
            key="create-catalog-button"
            type="primary"
            size="large"
            onClick={() => setOpenedModal(true)}
          >
            Create SIs
          </Button>
        ]
      }}
    >
      <Flex className="h-full gap-2">
        <ProductFilterSidebar
          show={showFilter}
          onHide={() => setShowFilter(false)}
          allProducts={recordsRef.current}
          sectionsFields={[
            'l1code_s',
            'l2code_s',
            // 'elementtype_s',
            'l3bgcode_s',
            'l4bg1code_s',
            'l5bg2code_s',
            'l6bg3code_s',
            'status_s',
            'isexist_s'
          ]}
          setFilteredProducts={setRowData}
        />
        <div className="flex-1 h-full">
          <Table
            loading={recordObjectsQuery.isFetching}
            table={{
              rowData: rowData,
              columnDefs: mapTableColumns({
                fields: getSIMetadata(entityDefQuery?.data),
                onView: (id: string) => router.push(`/dashboard/import/si/${jobId}/${id}`)
              }),
              suppressRowClickSelection: true,
              onGridReady: (e) => (gridApiRef.current = e.api),
              onFirstDataRendered: (e) => e.api.setRowData(recordsRef.current)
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
              // onClickFilter: () => setShowFilter(true),
              onSearchValueChange: handleSearchText
            }}
          />
        </div>
      </Flex>
      {openedModal && <JobCreateSiModal jobId={jobId} open={openedModal} onCancel={onCancel} />}
    </CommonPageLayout>
  );
};

export default JobDetail;
