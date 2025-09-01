'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Flex, Upload } from 'antd';
import axios from 'axios';
import { filter, isString, keys, some } from 'lodash';
import { useRouter } from 'next/navigation';
import { FaFileImport } from 'react-icons/fa';

import JobFallOutTable from '@/components/catalog/import/JobFallOutTable';
import Loading from '@/components/common/loading/Loading';
import { getJobMetadata } from '@/components/common/metadata/metabench';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import ProductFilterSidebar from '@/components/setup/product/ProductFilterSidebar';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { metabench_uri, useGetAllJobsQuery } from '@/redux/actions';
import { getLocalStorage } from '@/utils/localStorage';

const SIWorkspace: React.FC = () => {
  const token = getLocalStorage('accessToken');
  const router = useRouter();

  const jobsRef = useRef<any>([]);
  const [rowData, setRowData] = useState<any[]>([]);
  const [showFilter, setShowFilter] = useState(true);
  const [isUploadingJob, setIsUploadingJob] = useState<boolean>(false);
  const [pagination, setPagination] = useState({ page: 0, size: 20 });
  const [fallOutId, setFallOutId] = useState(null);

  const dsName = 'SI DataSet';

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
      // console.log(info);
      setIsUploadingJob(true);
      if (info.file.status !== 'uploading') {
        //console.log(info.file, info.fileList);
      }
      if (info.file.status === 'done') {
        setIsUploadingJob(false);
        if (info.file.response?.status === 'SUCCESS') {
          dispatchResponseMessage({
            response: '',
            entity: 'File Upload',
            messageType: 'info',
            name: '',
            infoMessage: <>{info.file.response?.message}</>
          });
          allJobsQuery.refetch();
          return;
        }
      } else if (info.file.status === 'error') {
        setIsUploadingJob(false);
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

  // eslint-disable-next-line no-unused-vars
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

  const handleSearchText = (val: string) => {
    const prevList = jobsRef.current;
    setRowData(
      filter(prevList, (i) =>
        some(keys(i), (key) => isString(i[key]) && i[key]?.toLowerCase().includes(val.toLowerCase()))
      )
    );
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  return (
    <CommonPageLayout
      headingProps={{
        title: 'SI Data',
        onBack: () => router.push('/dashboard/import'),
        breadcrumb: [{ title: 'Import', href: '/dashboard/import' }, { title: 'SI Data' }],
        buttons: [
          <Upload {...uploadprops} key="import">
            <Button size="large" icon={<FaFileImport />}>
              Import SI
            </Button>
          </Upload>
        ]
      }}
    >
      <Flex gap={8} className="h-full">
        <ProductFilterSidebar
          show={showFilter}
          onHide={() => setShowFilter(false)}
          allProducts={jobsRef.current}
          sectionsFields={['status', 'version', 'createdBy']}
          setFilteredProducts={setRowData}
        />
        <div className="flex-1 h-full">
          <Table
            loading={allJobsQuery.isFetching}
            table={{
              columnDefs: mapTableColumns({
                fields: getJobMetadata(downloadErrorReport, setFallOutId),
                onView: (id: string) => router.push(`si/${id}`)
              }),
              rowData
            }}
            tableActionsProps={{
              objectName: 'si',
              onReload: allJobsQuery.refetch,
              onClickFilter: () => setShowFilter((prev) => !prev),
              onSearchValueChange: handleSearchText
            }}
            pagination={{
              total: allJobsQuery?.data?.totalRecords,
              size: 'small',
              current: pagination.page + 1,
              defaultPageSize: pagination.size,
              onChange: handlePaginationChange
            }}
          />
        </div>
      </Flex>
      {isUploadingJob && <Loading />}
      {fallOutId && <JobFallOutTable id={fallOutId} onClose={() => setFallOutId(null)} />}
    </CommonPageLayout>
  );
};

export default SIWorkspace;
