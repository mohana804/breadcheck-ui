import React, { useEffect, useRef, useState } from 'react';

import { Flex, Tabs, Upload } from 'antd';
import axios from 'axios';
import { filter, isString, keys, some } from 'lodash';
import { FaFileExport, FaFileImport } from 'react-icons/fa';

import JobFallOutTable from '@/components/catalog/import/JobFallOutTable';
import Loading from '@/components/common/loading/Loading';
import { getJobMetadata } from '@/components/common/metadata/metabench';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import BomJobDetail from '@/components/cpq/quote/BoMJobDetail';
import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import ProductFilterSidebar from '@/components/setup/product/ProductFilterSidebar';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { metabench_uri, useGetAllJobsQuery } from '@/redux/actions';
import { getLocalStorage } from '@/utils/localStorage';

type Props = {
  quoteId: string;
  isMultiDimension: boolean;
  onCancel: () => any;
};

const BoMModal: React.FC<Props> = ({ quoteId, isMultiDimension, onCancel }) => {
  const token = getLocalStorage('accessToken');
  const jobsRef = useRef<any>([]);

  const [rowData, setRowData] = useState<any[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const [isUploadingBoM, setIsUploadingBoM] = useState<boolean>(false);
  const [pagination, setPagination] = useState({ page: 0, size: 20 });
  const [fallOutId, setFallOutId] = useState(null);
  const [displayJobDetail, setDisplayJobDetail] = useState<boolean>(false);
  const [currentJobId, setCurrentJobId] = useState('');
  const [tab, setTab] = useState<'CFE' | 'BoM'>('BoM');
  const dsName = 'Catalog DataSet';

  const allJobsQuery = useGetAllJobsQuery({
    pathName: ApiPathNames.Metabench.jobs_all,
    payload: {
      dataset: dsName,
      referenceId: quoteId,
      page: pagination.page,
      size: pagination.size
    }
  });

  useEffect(() => {
    if (allJobsQuery.isSuccess) {
      // Filter by current tab
      const _rowData = filter(allJobsQuery.data?.results, (item) => item.datasetName == dsName);
      jobsRef.current = _rowData;
      setRowData(_rowData);
    }
  }, [allJobsQuery, tab]);

  const uploadprops = {
    accept: '.csv, .xls, .xlsx',
    action: `${metabench_uri}/files/importfile`,
    headers: {
      Authorization: `Bearer ${token}`
    },
    data: {
      metaData: JSON.stringify({
        objectName: dsName,
        referenceId: quoteId,
        objectType: 'DATASET',
        templateType: dsName
      })
    },
    name: 'file',
    onChange(info: any) {
      setIsUploadingBoM(true);
      if (info.file.status !== 'uploading') {
        //console.log(info.file, info.fileList);
      }
      if (info.file.status === 'done') {
        setIsUploadingBoM(false);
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
        setIsUploadingBoM(false);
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

  const onDownloadTemplateClick = () => {
    axios({
      data: { recordData: { id: quoteId }, templateType: 'QUOTE' },
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'POST',
      responseType: 'blob',
      url: `${process.env.NEXT_PUBLIC_DOCGEN_URI}/generate/bomTemplate/excel`
    }).then((response) => {
      // For Xlsx
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${dsName}.xlsx`);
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

  const onView = (id: string) => {
    setDisplayJobDetail(true);
    setCurrentJobId(id);
  };

  return (
    <Modal width="85%" open={true} onCancel={onCancel} title={`BoM`} footer={null}>
      <div style={{ height: 'calc(100vh - 190px)' }}>
        {displayJobDetail && (
          <BomJobDetail
            jobId={currentJobId}
            isMultiDimension={isMultiDimension}
            onBack={() => setDisplayJobDetail(false)}
          />
        )}
        {!displayJobDetail && (
          <div style={{ height: 'calc(100vh - 190px)' }}>
            <Flex gap={8} style={{ height: 'calc(100% )' }}>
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
                      onView: (id: string) => onView(id)
                    }),
                    rowData
                  }}
                  tableActionsProps={{
                    objectName: 'catalog',
                    onClickFilter: () => setShowFilter((prev) => !prev),
                    onReload: allJobsQuery.refetch,
                    onSearchValueChange: handleSearchText,
                    hiddenDropdown: true,
                    rightActions: [
                      <Upload {...uploadprops} key="import-bom">
                        <Button icon={<FaFileImport />}>Import BoM</Button>
                      </Upload>,
                      <Button icon={<FaFileExport />} onClick={onDownloadTemplateClick} key="download-bom-template">
                        Download Template
                      </Button>
                    ],
                    leftActions: (
                      <Tabs
                        className="[&_.ant-tabs-nav]:m-0 mt-2"
                        size="small"
                        activeKey={tab}
                        onChange={(key) => setTab(key as 'CFE' | 'BoM')}
                        items={['BoM'].map((t) => ({ id: t, key: t, label: t }))}
                      />
                    )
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
            {isUploadingBoM && <Loading />}
            {fallOutId && <JobFallOutTable id={fallOutId} fromBom={true} onClose={() => setFallOutId(null)} />}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default BoMModal;
