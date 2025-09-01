/* eslint-disable react/no-children-prop */
/* eslint-disable no-unused-vars */
// eslint-disable-next-line no-unused-vars
'use client';
import React, { useState } from 'react';

import { Button, Flex, Tag, Tooltip, Upload } from 'antd';
import axios from 'axios';
import { each, map } from 'lodash';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaDownload, FaFileImport, FaRegArrowAltCircleRight } from 'react-icons/fa';
import { MdError } from 'react-icons/md';

import Loading from '@/components/common/loading/Loading';
import { getJobMetadata } from '@/components/common/metadata/metabench';
import RowActions from '@/components/common/table/RowAction';
import { InfiniteScrollTable } from '@/components/custom/InfiniteScrollTable';
import ShipmentTrackerJobLayout from '@/components/metabench/shipmentTracker/ShipmentTrackerJobLayout';
import { PaginationControls } from '@/constants/enums';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { metabench_uri } from '@/redux/actions';
import { IJobTableData } from '@/types/metabench/smartQuote';
import { convertDateToRenderWithTime } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';

const statusColorMap: any = {
  FAILURE: 'error',
  INPROGRESS: 'processing',
  SUCCESS: 'success'
};

const DatasetJobsList: React.FC = () => {
  let payload;
  const token = getLocalStorage('accessToken');
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showUpload, setShowUpload] = useState(false);

  const uploadprops = {
    accept: '.csv, .xls, .xlsx',
    action: `${metabench_uri}/files/importfile`,
    headers: {
      Authorization: `Bearer ${token}`
    },
    data: {
      metaData: JSON.stringify({
        objectName: 'Partner Shipment Tracker',
        objectType: 'DATASET',
        templateType: 'partnershipmenttracker'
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
            entity: 'File Upload',
            messageType: 'info',
            name: '',
            infoMessage: <>{info.file.response?.message}</>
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

  const paginationPromise = (page: number, searchString: string): any => {
    const token = getLocalStorage('accessToken');
    const url = `${metabench_uri}/jobs/all`;
    payload = {
      dataset: 'Partner Shipment Tracker',
      page,
      searchString,
      size: PaginationControls.Size
    };
    return fetch(url, {
      body: JSON.stringify(payload),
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

  const downloadErrorReport = async (row: any) => {
    const { name: fileName } = row;
    //This below one is for client side download
    /* setGridData((existingData) => ({ ...existingData, callExport: true }));
    setTimeout(() => setGridData((existingData) => ({ ...existingData, callExport: false })), 3000);
    return; */
    const token = getLocalStorage('accessToken');
    axios({
      data: {
        jobId: row.jobId,
        name,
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
        /* case 'jobId':
          cellParams.cellRenderer = (record: any) => (
            <a
              aria-hidden
              className=""
              onClick={() =>
                router.push(
                  `jobs/${record.data?.jobId}?id=${id}&name=${name}&jobId=${record.data.jobId}&submittedFileId=${record.data.id}&t=${record.data?.rowCount}&s=${record.data?.successCount}&f=${record.data?.failureCount}&jName=${record.data?.originalFileName}`
                )
              }
            >
              {record.data?.jobId}
            </a>
          );
          break; */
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
                <Tag color="default">Total:{record.data?.rowCount}</Tag>&nbsp;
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
    cols.push({
      headerName: 'actions',
      width: '300px',
      pinned: 'right',
      cellRendererSelector: (record: any) => {
        return {
          component: RowActions,
          params: {
            id: record.data?.id,
            onView: () => router.push(`jobs/${record.data?.id}`) /*, 
            onDelete: () => handleJobQuote(params.data), 
            onEdit: () => handleEditQuote(params.data)*/
          }
        };
      }
    });
    return cols;
  };

  return (
    <>
      <Flex justify="end">
        <Button type="default">
          <Upload {...uploadprops}>
            <FaFileImport /> Job Upload
          </Upload>
        </Button>
      </Flex>
      <ShipmentTrackerJobLayout
        /* outlineAction={{
          icon: (
            <Upload {...uploadprops}>
              <FaFileImport /> 
            </Upload>
          ),
          name: 'Job Upload'
        }} */
        detailName="Jobs"
        onBack={() => router.push('/dashboard/metabench/shipment-tracker/')}
        breadcrumb={[
          { title: 'Shipment Tracker Dashboard', href: '/dashboard/metabench/shipment-tracker/' },
          { title: 'Jobs' }
        ]}
      >
        <Flex vertical>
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
            }}
            extraParams={{
              paginationPromise,
              searchString: ''
            }}
          />
        </Flex>
      </ShipmentTrackerJobLayout>
      {showUpload && <Loading />}
    </>
  );
};

export default DatasetJobsList;
