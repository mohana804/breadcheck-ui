'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Button, Flex, Tag, Tooltip, Upload } from 'antd';
import axios from 'axios';
import { filter, map } from 'lodash';
import { useRouter } from 'next/navigation';
import { FaFileImport } from 'react-icons/fa';
import { MdError } from 'react-icons/md';

import Loading from '@/components/common/loading/Loading';
import { getJobMetadata } from '@/components/common/metadata/metabench';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import POSJobLayout from '@/components/metabench/pos/POSJobLayout';
import { ApiPathNames } from '@/constants/entity';
import { WorkshopCatalogType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { metabench_uri, useGetAllJobsQuery } from '@/redux/actions';
import { convertDateToRenderWithTime } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';

const statusColorMap: any = {
  FAILURE: 'error',
  INPROGRESS: 'processing',
  SUCCESS: 'success'
};

const dsName = WorkshopCatalogType.NSCDataSet;

const DatasetJobsList: React.FC = () => {
  const jobsRef = useRef<any>(null);
  const token = getLocalStorage('accessToken');
  const router = useRouter();
  const [showUpload, setShowUpload] = useState(false);
  const [rowData, setRowData] = useState<any>([]);
  const [pagination, setPagination] = useState({ page: 0, size: 20 });
  const allJobsQuery = useGetAllJobsQuery({
    pathName: ApiPathNames.Metabench.jobs_all,
    payload: {
      dataset: dsName,
      page: pagination.page,
      size: pagination.size
    }
  });

  useEffect(() => {
    if (allJobsQuery.isSuccess) {
      jobsRef.current = allJobsQuery.data?.results;
      setRowData(allJobsQuery.data?.results);
    }
  }, [allJobsQuery]);

  const uploadprops = {
    accept: '.csv, .xls, .xlsx',
    action: `${metabench_uri}/files/importfile`,
    headers: {
      Authorization: `Bearer ${token}`
    },
    data: {
      metaData: JSON.stringify({
        objectName: dsName,
        objectType: 'DATASET',
        templateType: dsName
      })
    },
    name: 'file',
    onChange(info: any) {
      setShowUpload(true);
      if (info.file.status !== 'uploading') {
        //console.log(info.file, info.fileList);
      }
      if (info.file.status === 'done') {
        setShowUpload(false);
        if (info.file.response?.status === 'SUCCESS') {
          dispatchResponseMessage({
            response: '',
            entity: '',
            messageType: 'success',
            name: '',
            successMessage: <>{info.file.response?.message}</>
          });
          //onRefresh();
          return;
        }
      } else if (info.file.status === 'error') {
        setShowUpload(false);
        dispatchResponseMessage({
          response: '',
          entity: '',
          messageType: 'error',
          name: '',
          errorMessage: <>{`${info.file?.response?.data ?? 'File upload failed!'}`}</>
        });
      }
    },
    showUploadList: false
  };

  const downloadErrorReport = async (row: any) => {
    const { name: fileName } = row;
    const token = getLocalStorage('accessToken');
    axios({
      data: {
        jobId: row.jobId,
        name: dsName,
        submittedFileId: row.id
      },
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'POST',
      responseType: 'blob',
      url: `${metabench_uri}/datasets/export`
    }).then((response: any) => {
      //For Xlsx
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
    });
  };

  const processCellRenders = () => {
    const cols = map(getJobMetadata(), (fieldInfo) => {
      const cellParams: any = {};
      switch (fieldInfo.name) {
        case 'action':
          cellParams.cellRenderer = (record: any) => (
            <>
              {record?.data?.failureCount === 0 && (
                <Tooltip color="black" title="Success">
                  <Button
                    icon={
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path
                          d="M8.87316 11.9895C8.88819 12.0087 8.9074 12.0243 8.92933 12.035C8.95126 12.0456 8.97533 12.0512 8.99972 12.0512C9.02411 12.0512 9.04819 12.0456 9.07011 12.035C9.09204 12.0243 9.11125 12.0087 9.12628 11.9895L11.3763 9.14289C11.4587 9.03842 11.3843 8.88373 11.2497 8.88373H9.76111V2.08552C9.76111 1.99713 9.68878 1.9248 9.60039 1.9248H8.39503C8.30664 1.9248 8.23432 1.99713 8.23432 2.08552V8.88172H6.74972C6.61512 8.88172 6.54079 9.03641 6.62316 9.14088L8.87316 11.9895ZM16.3524 11.2864H15.147C15.0587 11.2864 14.9863 11.3587 14.9863 11.4471V14.5409H3.01311V11.4471C3.01311 11.3587 2.94079 11.2864 2.8524 11.2864H1.64704C1.55865 11.2864 1.48633 11.3587 1.48633 11.4471V15.4248C1.48633 15.7804 1.7736 16.0677 2.12919 16.0677H15.8703C16.2258 16.0677 16.5131 15.7804 16.5131 15.4248V11.4471C16.5131 11.3587 16.4408 11.2864 16.3524 11.2864Z"
                          fill="black"
                          fill-opacity="0.88"
                        />
                      </svg>
                    }
                    onClick={() => downloadErrorReport(record.data)}
                  />
                </Tooltip>
              )}
              {record?.data?.failureCount > 0 && (
                <>
                  <Tooltip color="black" title="Failure">
                    <Button
                      icon={
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
                          <path
                            d="M8.87316 11.9895C8.88819 12.0087 8.9074 12.0243 8.92933 12.035C8.95126 12.0456 8.97533 12.0512 8.99972 12.0512C9.02411 12.0512 9.04819 12.0456 9.07011 12.035C9.09204 12.0243 9.11125 12.0087 9.12628 11.9895L11.3763 9.14289C11.4587 9.03842 11.3843 8.88373 11.2497 8.88373H9.76111V2.08552C9.76111 1.99713 9.68878 1.9248 9.60039 1.9248H8.39503C8.30664 1.9248 8.23432 1.99713 8.23432 2.08552V8.88172H6.74972C6.61512 8.88172 6.54079 9.03641 6.62316 9.14088L8.87316 11.9895ZM16.3524 11.2864H15.147C15.0587 11.2864 14.9863 11.3587 14.9863 11.4471V14.5409H3.01311V11.4471C3.01311 11.3587 2.94079 11.2864 2.8524 11.2864H1.64704C1.55865 11.2864 1.48633 11.3587 1.48633 11.4471V15.4248C1.48633 15.7804 1.7736 16.0677 2.12919 16.0677H15.8703C16.2258 16.0677 16.5131 15.7804 16.5131 15.4248V11.4471C16.5131 11.3587 16.4408 11.2864 16.3524 11.2864Z"
                            fill="black"
                            fill-opacity="0.88"
                          />
                        </svg>
                      }
                      onClick={() => downloadErrorReport(record.data)}
                    />
                  </Tooltip>
                  &nbsp;&nbsp;&nbsp;
                  <Tooltip color="black" title="Fall out">
                    <MdError
                      color="#e33d7a "
                      size="1.2rem"
                      onClick={() => downloadErrorReport(record.data)}
                      style={{ cursor: 'pointer' }}
                    />
                  </Tooltip>
                </>
              )}
            </>
          );
          break;
        case 'createdDate':
          cellParams.cellRenderer = (record: any) => convertDateToRenderWithTime(record.data?.createdDate);
          break;
        case 'status':
          cellParams.cellRenderer = (record: any) => (
            <Tag color={statusColorMap?.[record.data?.status]}>{record.data?.status}</Tag>
          );
          break;
        case 'recordStatus':
          cellParams.cellRenderer = (record: any) => (
            <>
              <Tooltip color="black" title="Total">
                <Tag color="default">Total:{+record.data?.successCount + record.data?.failureCount}</Tag>&nbsp;
              </Tooltip>
              <Tooltip color="black" title="Success">
                <Tag color="success">#{record.data?.successCount}</Tag> &nbsp;
              </Tooltip>
              <Tooltip color="black" title="Failure">
                <Tag color="error">#{record.data?.failureCount}</Tag>&nbsp;
              </Tooltip>
            </>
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
    return cols;
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handleSearchText = (val: string) => {
    const prevList = jobsRef.current;
    setRowData(() => filter(prevList, (i) => i?.name.toLowerCase().includes(val.toLowerCase())));
  };

  return (
    <>
      <Flex justify="end">
        <Button type="default">
          <Upload {...uploadprops}>
            <FaFileImport /> Import NSC Catalog
          </Upload>
        </Button>
      </Flex>
      <POSJobLayout
        detailName="Jobs"
        onBack={() => router.push('/dashboard/metabench/nsc')}
        breadcrumb={[{ title: 'Workspace', href: '/dashboard/metabench/nsc' }, { title: 'Jobs' }]}
      >
        <Table
          loading={allJobsQuery.isFetching}
          table={{
            columnDefs: mapTableColumns({
              fields: processCellRenders(),
              onView: (id: string) => router.push(`jobs/${id}`)
            }),
            rowData
          }}
          pagination={{
            total: allJobsQuery?.data?.totalRecords,
            size: 'small',
            current: pagination.page + 1,
            defaultPageSize: pagination.size,
            onChange: handlePaginationChange
          }}
          tableActionsProps={{
            hiddenDropdown: true,
            objectName: 'prodds',
            onReload: allJobsQuery.refetch,
            onSearchValueChange: handleSearchText
          }}
        />
      </POSJobLayout>
      {showUpload && <Loading />}
    </>
  );
};

export default DatasetJobsList;
