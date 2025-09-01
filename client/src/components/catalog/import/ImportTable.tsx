'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Flex, Upload } from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import axios from 'axios';
import { filter, isString, keys, some } from 'lodash';
import { useRouter } from 'next/navigation';
import { FaFileImport } from 'react-icons/fa';

import Loading from '@/components/common/loading/Loading';
import { getJobMetadata } from '@/components/common/metadata/metabench';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import ProductFilterSidebar from '@/components/setup/product/ProductFilterSidebar';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { metabench_uri, useGetAllJobsQuery } from '@/redux/actions';
import { getLocalStorage } from '@/utils/localStorage';

import CatalogJobDetail from './CatalogJobDetail';
import JobFallOutTable from './JobFallOutTable';
import NSCJobDetail from './NSCJobDetail';

type Props = {
  accountId?: string;
  breadcrumb?: ItemType[];
  catalogId?: string;
  layoutType: string | null;
  referenceId?: string;
  source?: string;
  onBack: () => any;
};

const ImportTable: React.FC<Props> = ({
  accountId,
  breadcrumb = [],
  catalogId,
  layoutType,
  referenceId,
  source = 'catalog',
  onBack
}) => {
  const token = getLocalStorage('accessToken');
  const router = useRouter();
  const jobsRef = useRef<any>([]);
  // for Catalog
  const dsName = layoutType;
  // for NSC
  // const dsName = 'NSC DataSet';

  const [rowData, setRowData] = useState<any[]>([]);
  const [showFilter, setShowFilter] = useState(true);
  const [isUploadingJob, setIsUploadingJob] = useState<boolean>(false);
  const [pagination, setPagination] = useState({ page: 0, size: 20 });
  const [fallOutId, setFallOutId] = useState(null);
  const [viewType, setViewType] = useState<'List' | 'Detail'>('List');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [uploadPayload] = useState<any>(
    source === 'quote'
      ? { objectName: 'BOM', objectType: 'DATASET' }
      : {
          objectName: dsName,
          objectType: 'DATASET',
          referenceId: source == 'catalog-detail' ? referenceId : accountId,
          templateType: dsName
        }
  );

  const allJobsQuery = useGetAllJobsQuery(
    {
      pathName: ApiPathNames.Metabench.jobs_all,
      payload: {
        ...(source !== 'quote' && { dataset: dsName }),
        ...(source !== 'quote' && { referenceId: source === 'catalog-detail' ? catalogId : accountId }),
        page: pagination.page,
        size: pagination.size
      }
    },
    { skip: source === 'quote' }
  );

  const allQuoteJobsQuery = useGetAllJobsQuery(
    {
      pathName: `${ApiPathNames.Metabench.jobs_bom}/all`,
      payload: {
        page: pagination.page,
        size: pagination.size
      }
    },
    { skip: source !== 'quote' }
  );

  useEffect(() => {
    if (allJobsQuery.isSuccess) {
      jobsRef.current = allJobsQuery.data?.results;
      setRowData(allJobsQuery.data?.results);
    }
  }, [allJobsQuery]);

  // STEP 1: Helper function to flatten hierarchical data for tree structure
  const flattenQuoteData = (data: any): any[] => {
    const flattened: any[] = [];

    data.forEach((item: any) => {
      // Add parent/group row
      flattened.push({
        id: item.referenceid,
        name: item.name || `Demo${item.referenceid?.substring(0, 8)}`,
        fileName: item.name || `Demo${item.referenceid?.substring(0, 8)}`,
        datasetName: 'Quote Group',
        version: '--',
        status: item.overallstatus || '--',
        lastModifiedDate: item.lastmodifieddate,
        createdBy: '--',
        jobId: '--',
        isParent: true,
        tree: [item.referenceid] // Tree path for parent
      });

      // Add child rows (file submissions)
      if (item.fileSubmissions && item.fileSubmissions.length > 0) {
        item.fileSubmissions.forEach((fileSubmission: any) => {
          flattened.push({
            id: fileSubmission.id,
            name: fileSubmission.originalFileName || fileSubmission.name,
            fileName: fileSubmission.originalFileName || fileSubmission.name,
            datasetName: fileSubmission.datasetName,
            version: fileSubmission.version,
            status: fileSubmission.status,
            lastModifiedDate: fileSubmission.lastModifiedDate,
            createdBy: fileSubmission.createdBy,
            jobId: fileSubmission.jobId,
            successCount: fileSubmission.successCount,
            failureCount: fileSubmission.failureCount,
            rowCount: fileSubmission.rowCount,
            originalFileName: fileSubmission.originalFileName,
            updatedFileName: fileSubmission.updatedFileName,
            referenceId: fileSubmission.referenceId,
            isParent: false,
            tree: [item.referenceid, fileSubmission.id] // Tree path for child
          });
        });
      }
    });

    return flattened;
  };

  const getConditionalJobMetadata = (downloadErrorReport: any, setFallOutId: any) => {
    const originalFields = getJobMetadata(downloadErrorReport, setFallOutId);

    return originalFields.map((field: any) => {
      // For Action column - show only for child rows
      if (field.name === 'action') {
        return {
          ...field,
          cellRenderer: (params: any) => {
            if (params.data?.isParent) {
              return ''; // Return empty string for parent rows
            }
            // Show original action renderer for child rows
            return field.cellRenderer ? field.cellRenderer(params) : params.value;
          }
        };
      }

      // For Record Status column - show only for child rows
      if (field.name === 'recordStatus') {
        return {
          ...field,
          cellRenderer: (params: any) => {
            if (params.data?.isParent) {
              return ''; // Return empty string for parent rows
            }
            // Show original renderer for child rows
            return field.cellRenderer ? field.cellRenderer(params) : params.value;
          }
        };
      }

      return field;
    });
  };

  // STEP 3: Update useEffect to use flattened data
  useEffect(() => {
    if (allQuoteJobsQuery.isSuccess) {
      const rawData: any = allQuoteJobsQuery.data?.results || [];
      const processedData = source === 'quote' ? flattenQuoteData(rawData) : rawData;
      jobsRef.current = processedData;
      setRowData(processedData);
    }
  }, [allQuoteJobsQuery, source]);

  const uploadprops = {
    accept: '.csv, .xls, .xlsx',
    action: `${metabench_uri}/files/importfile`,
    headers: {
      Authorization: `Bearer ${token}`
    },
    data: {
      metaData: JSON.stringify(uploadPayload)
    },
    name: 'file',
    onChange(info: any) {
      console.log(info);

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
            infoMessage: <>{info.file?.response?.message}</>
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
    <>
      {viewType === 'List' && (
        <CommonPageLayout
          headingProps={{
            title: layoutType || '',
            onBack,
            breadcrumb,
            buttons: [
              <Upload {...uploadprops} key="import">
                <Button size="large" icon={<FaFileImport />}>
                  Import Catalog
                </Button>
              </Upload>
            ]
          }}
        >
          <TableActions
            objectName="catalog"
            {...(source !== 'quote' && { onClickFilter: () => setShowFilter((prev) => !prev) })}
            onReload={allJobsQuery.refetch}
            onSearchValueChange={handleSearchText}
          />
          <Flex gap={8} style={{ height: 'calc(100% - 50px)' }}>
            {source !== 'quote' && (
              <ProductFilterSidebar
                show={showFilter}
                onHide={() => setShowFilter(false)}
                allProducts={jobsRef.current}
                sectionsFields={['status', 'version', 'createdBy']}
                setFilteredProducts={setRowData}
              />
            )}
            <div className="flex-1 h-full">
              <Table
                loading={allJobsQuery.isFetching || allQuoteJobsQuery.isFetching}
                table={{
                  columnDefs: mapTableColumns({
                    // Use conditional metadata that hides Action/Record Status for parents but shows for children
                    fields:
                      source === 'quote'
                        ? getConditionalJobMetadata(downloadErrorReport, setFallOutId)
                        : getJobMetadata(downloadErrorReport, setFallOutId),
                    onView: (id: string) => {
                      if (source === 'catalog') {
                        router.push(`catalog/${id}`);
                      } else if (source === 'nsc') {
                        router.push(`nsc/${id}`);
                      } else {
                        setViewType('Detail');
                        setSelectedJobId(id);
                      }
                    },
                    hideActions: (params: any) => {
                      if (source === 'quote' && params.data?.isParent) {
                        return ['onView', 'onEdit', 'onDelete'];
                      }
                      return [];
                    }
                  }),
                  rowData,
                  ...(source === 'quote' && {
                    treeData: true,
                    animateRows: true,
                    getDataPath: (data: any) => data.tree,
                    autoGroupColumnDef: {
                      headerName: 'File Name / Group',
                      field: 'fileName',
                      pinned: 'left',
                      minWidth: 300,
                      cellRendererParams: {
                        suppressCount: false,
                        checkbox: false
                      }
                    },
                    groupDefaultExpanded: 0,
                    rowSelection: 'multiple',
                    groupSelectsChildren: true,
                    suppressRowClickSelection: true
                  })
                }}
                pagination={{
                  total: source === 'quote' ? allQuoteJobsQuery.data?.total : allJobsQuery.data?.total,
                  size: 'small',
                  current: pagination.page + 1,
                  defaultPageSize: pagination.size,
                  onChange: handlePaginationChange
                }}
              />
            </div>
          </Flex>
          {isUploadingJob && <Loading />}
          {fallOutId && (
            <JobFallOutTable
              id={fallOutId}
              onClose={() => setFallOutId(null)}
              datasetName={rowData.find((job) => job.id === fallOutId)?.datasetName}
            />
          )}
        </CommonPageLayout>
      )}
      {viewType === 'Detail' && source !== 'quote' && accountId && (
        <>
          {layoutType === 'Catalog DataSet' && (
            <CatalogJobDetail
              accountId={accountId}
              catalogId={catalogId}
              jobId={selectedJobId}
              onBack={() => setViewType('List')}
              source={source}
            />
          )}
          {layoutType === 'NSC DataSet' && (
            <NSCJobDetail
              accountId={accountId}
              jobId={selectedJobId}
              onBack={() => setViewType('List')}
              source={source}
            />
          )}
        </>
      )}
      {viewType === 'Detail' && source === 'quote' && (
        <>
          {layoutType === 'Catalog DataSet' && (
            <CatalogJobDetail
              accountId={accountId}
              catalogId={catalogId}
              jobId={selectedJobId}
              source={source}
              datasetName={rowData.find((job) => job.id === selectedJobId)?.datasetName}
              onBack={() => setViewType('List')}
            />
          )}
          {layoutType === 'NSC DataSet' && (
            <NSCJobDetail
              accountId={accountId}
              jobId={selectedJobId}
              onBack={() => setViewType('List')}
              source={source}
            />
          )}
        </>
      )}
    </>
  );
};

export default ImportTable;
