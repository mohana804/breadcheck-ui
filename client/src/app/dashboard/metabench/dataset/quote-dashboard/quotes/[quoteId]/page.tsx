'use client';
/* eslint-disable no-unused-vars */
import React, { useEffect, useRef, useState } from 'react';

import { PlusCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button, Flex, Segmented, Skeleton, Tag, Tooltip, Upload, theme } from 'antd';
import { SegmentedValue } from 'antd/es/segmented';
import axios from 'axios';
import { filter, includes, isElement, isEmpty, map, size } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaFileDownload } from 'react-icons/fa';
import { GrDocumentPdf } from 'react-icons/gr';
import { MdError } from 'react-icons/md';
import { useDispatch } from 'react-redux';

import DetailRenderer from '@/components/common/DetailRenderer';
import Loading from '@/components/common/loading/Loading';
import {
  getJobMetadata,
  getSmartQuoteHeaderMetadata,
  getSmartQuoteLineItemsMetadata
} from '@/components/common/metadata/metabench';
import ScrollSpy from '@/components/common/ScrollSpy';
import RowActions from '@/components/common/table/RowAction';
import Empty from '@/components/custom/Empty';
import { InfiniteScrollTable, InfiniteScrollTableRef } from '@/components/custom/InfiniteScrollTable';
import { Title } from '@/components/custom/Typography';
import SmartQuoteRelatedEntityTable from '@/components/metabench/smartQuote/RelatedEntityTable';
import SmartQuoteHeaderLayout from '@/components/metabench/smartQuote/SmartQuoteHeaderLayout';
import { ApiPathNames } from '@/constants/entity';
import { PaginationControls } from '@/constants/enums';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  metabench_uri,
  useGetAllCrmObjectsQuery,
  useGetSmartQuoteDetailsByTypeQuery,
  useGetSmartQuoteRelatedListByTypeQuery
} from '@/redux/actions';
import clmAPI from '@/redux/actions/clmAPI';
import { crm_types } from '@/types/api';
import { IQuoteHeaderTableData, SmartQuoteDetailTab, SmartQuoteFormType } from '@/types/metabench/smartQuote';
import { Mode } from '@/types/modal';
import { convertDateToRenderWithTime } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';

type Props = { params: Params };

const fieldSetData: any = {
  Basic: [
    'quotenumber',
    'projectname',
    'createddate',
    'opportunityname',
    'opportunitynumber',
    'pricebookname',
    'fpqno',
    'accountname',
    'contractnumber',
    'qtycontractnumber',
    'adjamount',
    'quoteexpirydate',
    'quoteexpirydays',
    'quotemultiple',
    'linenotes',
    'totalnetprice',
    'status',
    'isselfapprovalrequired',
    'approvername'
  ],
  // eslint-disable-next-line sort-keys
  Customer: [
    'customerlegalentityname',
    'customerrequestorname',
    'customeremail',
    'customerfax',
    'customeraddress',
    'custproductcode',
    'customerrequestorname',
    'customerphone',
    'customeraddressline1',
    'customeraddressline2',
    'requestor',
    'customerfax',
    'reqemailaddress',
    'customerteam',
    'customercode',
    'legalentity'
  ],
  Reqestor: ['issuername', 'issuerid', 'issueremail', 'issuerfax', 'issuerphone']
};

const statusColorMap: any = {
  FAILURE: 'error',
  INPROGRESS: 'processing',
  SUCCESS: 'success'
};

const QuoteDetail: React.FC<Props> = ({ params }) => {
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const { quoteId } = params;
  const router = useRouter();
  const lineItemsTableRef = useRef<InfiniteScrollTableRef | null>(null);
  const attachementsTableRef = useRef<InfiniteScrollTableRef | null>(null);
  const { token: themeToken } = theme.useToken();
  const [quoteDetail, setQuoteDetail] = useState<any>(null);
  const [allFields, setAllFields] = useState<any>([]);
  const [metaDeta, setMetaData] = useState<any>([]);
  const [tab, setTab] = useState<SmartQuoteDetailTab>(SmartQuoteDetailTab.Binformation);
  const [mode, setMode] = useState<Mode>();
  const [formType, setFormType] = useState<SmartQuoteFormType>(SmartQuoteFormType.Header);
  const [editedData, setEditedData] = useState<IQuoteHeaderTableData>();
  const [clientSideTableData, setClientSideTableData] = useState<any>();
  const [showUpload, setShowUpload] = useState(false);
  const [latestSubmittedFileId, setLatestSubmittedFileId] = useState<any>(quoteId);
  const quotesDetailQuery = useGetSmartQuoteDetailsByTypeQuery(
    { body: { id: quoteId }, type: 'smartquoteheader' },
    { skip: !quoteId }
  );
  const notesByRefIdQuery = useGetSmartQuoteRelatedListByTypeQuery(
    { body: { referenceId: quoteId }, type: 'note' },
    { skip: !quoteId }
  );

  const entityClausesQuery = useGetSmartQuoteRelatedListByTypeQuery(
    { body: { entityId: quoteId }, type: 'entityclauseassociation' },
    { skip: !quoteId }
  );

  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allOpportunitiesQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 });

  useEffect(() => {
    if (quotesDetailQuery.isSuccess) {
      setQuoteDetail(quotesDetailQuery?.data?.results?.[0]);
    }
  }, [quotesDetailQuery]);

  /* useEffect(() => {
    if (entityClausesQuery.isSuccess) {
      if (tab === SmartQuoteDetailTab.TC) {
        setClientSideTableData(entityClausesQuery?.data);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityClausesQuery]);

  useEffect(() => {
    if (notesByRefIdQuery.isSuccess) {
      if (tab === SmartQuoteDetailTab.Notes) {
        setRelatedData(notesByRefIdQuery?.data);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notesByRefIdQuery]); */

  useEffect(() => {
    if (allAccountsQuery?.isSuccess && allOpportunitiesQuery?.isSuccess) {
      const metadata: any[] = getSmartQuoteHeaderMetadata({
        accountOptions: allAccountsQuery.data?.data,
        opportunityOptions: allOpportunitiesQuery.data?.data
      });
      setMetaData(metadata);
      setAllFields(filter(metadata, (field) => includes(fieldSetData[SmartQuoteDetailTab.Binformation], field.name)));
    }
  }, [allAccountsQuery, allOpportunitiesQuery]);

  /* const handleChangeTab = (value: any) => {
    setTab(value as SmartQuoteDetailTab);
    let type = SmartQuoteFormType.Header;
    switch (value) {
      case SmartQuoteDetailTab.Binformation:
      case SmartQuoteDetailTab.Cinformation:
      case SmartQuoteDetailTab.Rinformation:
        type = SmartQuoteFormType.Header;
        break;
      case SmartQuoteDetailTab.Qlines:
        type = SmartQuoteFormType.LineItem;
        break;
      case SmartQuoteDetailTab.Notes:
        type = SmartQuoteFormType.Note;
        setRelatedData(notesByRefIdQuery?.data);
        break;
      case SmartQuoteDetailTab.TC:
        type = SmartQuoteFormType.TC;
        setRelatedData(entityClausesQuery?.data);
        break;
    }
    setFormType(type);
    setAllFields(filter(metaDeta, (field) => includes(fieldSetData[value], field.name)));
  }; */

  const getFieldBySection = (name: string) => {
    return filter(metaDeta, (field) => includes(fieldSetData[name], field.name));
  };

  const handleEditLineItem = (row: any) => {
    setMode(Mode.Edit);
    setFormType(SmartQuoteFormType.LineItem);
    setEditedData(row);
  };
  const handleDeleteLineItem = (row: any) => {
    setMode(Mode.Delete);
    setFormType(SmartQuoteFormType.LineItem);
    setEditedData(row);
  };

  const getLineItemCellRenders = () => {
    const cols = map(getSmartQuoteLineItemsMetadata(), (fieldInfo) => {
      const cellParams: any = {};
      /* switch (fieldInfo.name) {
        case 'linenumber':
          cellParams.cellRenderer = (record: any) => (
            <a
              aria-hidden
              className=""
              onClick={() => router.push(`quotes/${record.data?.id}/${record.data?.linenumber}`)}
            >
              {record.data?.linenumber}
            </a>
          );
          break;
      } */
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
      cellRendererSelector: (params: any) => {
        return {
          component: RowActions,
          params: {
            id: params.data?.linenumber,
            onView: () => router.push(`${quoteId}/lineitem/${params.data?.id}`),
            onDelete: () => handleDeleteLineItem(params?.data),
            onEdit: () => handleEditLineItem(params?.data)
          }
        };
      }
    });
    return cols;
  };

  const lineItemsRowPromise = (page: number, searchString?: string): any => {
    const token = getLocalStorage('accessToken');
    const url = `${metabench_uri}/standard/smartquotelineitem?offset=${page * PaginationControls.Size}&limit=${PaginationControls.Size}`;
    const payload = {
      smartquoteheader_id: quoteId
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
        const rows = rowData.data.results;
        return {
          data: rows,
          totalRecords: rowData.data.totalRecords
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

  const attachmentsRowPromise = (page: number, searchString?: string): any => {
    const token = getLocalStorage('accessToken');
    const url = `${metabench_uri}/submittedfiles/list`;
    const payload = {
      smartQuoteId: quoteDetail?.id,
      ...(latestSubmittedFileId !== quoteId && { smartQuoteFileId: latestSubmittedFileId }) // added this to aviod latestSubmittedFileId when we open exisiting data quote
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
        const rows = rowData.data;
        console.log(rowData);

        return {
          data: rows,
          totalRecords: size(rowData.data)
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
    if (row.jobId) {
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
    } else {
      const url = row.blodStorageUrl;
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
    }
  };

  const getAttachmentsCellRenders = () => {
    return map(getJobMetadata(), (fieldInfo) => {
      const cellParams: any = {};
      switch (fieldInfo.name) {
        case 'jobId':
          cellParams.cellRenderer = (record: any) => (
            <a
              aria-hidden
              className=""
              onClick={() =>
                router.push(
                  `jobs/${record.data?.jobId}?id=${record.data.id}&name=${name}&jobId=${record.data.jobId}&submittedFileId=${record.data.id}&t=${record.data?.rowCount}&s=${record.data?.successCount}&f=${record.data?.failureCount}&jName=${record.data?.originalFileName}`
                )
              }
            >
              {record.data?.jobId ?? 'Manual'}
            </a>
          );
          break;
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
  };

  const handleAdd = (tab: SmartQuoteDetailTab) => {
    setMode(Mode.Create);
    setFormType(tab as any);
    setEditedData(undefined);
  };

  const handleClientRowView = (id: string, tab: SmartQuoteDetailTab) => router.push('notedetail');

  const handleClientRowEdit = (data: any, tab: SmartQuoteDetailTab, mode: Mode) => {
    if (data) {
      setMode(Mode.Edit);
      setEditedData(data);
      setFormType(tab as any);
    }
  };

  const handleClientRowDelete = (id: string, tab: SmartQuoteDetailTab, mode: Mode) => {
    const data = clientSideTableData.find((item: any) => item.id === id);
    if (data) {
      setMode(Mode.Delete);
      setEditedData(data);
      setFormType(tab as any);
    }
  };

  const refreshHeaderAndLines = () => {
    lineItemsTableRef.current?.refreshGrid();
    quotesDetailQuery.refetch();
  };

  const handleRefetch = (formType: SmartQuoteFormType): any => {
    let refreshFn = refreshHeaderAndLines;
    switch (formType) {
      case SmartQuoteFormType.Note:
        refreshFn = notesByRefIdQuery.refetch;
        break;
      case SmartQuoteFormType.TC:
        refreshFn = entityClausesQuery.refetch;
        break;
    }
    return refreshFn;
  };

  const uploadProps = {
    accept: '.csv, .xls, .xlsx',
    action: `${metabench_uri}/files/importfile`,
    headers: {
      Authorization: `Bearer ${getLocalStorage('accessToken')}`
    },
    data: {
      metaData: JSON.stringify({
        type: 'Attachment',
        smartQuoteId: quoteId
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
        setLatestSubmittedFileId(info.file.response?.data);

        if (info.file.response?.status === 'SUCCESS') {
          dispatchResponseMessage({
            response: '',
            entity: 'File Upload',
            messageType: 'info',
            name: '',
            infoMessage: <>{info.file.response?.message}</>
          });
          setTimeout(() => {
            attachementsTableRef.current?.refreshGrid?.();
            quotesDetailQuery.refetch();
          }, 1000);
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

  const handleQuoteHeaderEdit = () => {
    setEditedData(quoteDetail);
    setMode(Mode.Edit);
  };
  const handleQuoteHeaderDelete = () => {
    setMode(Mode.Delete);
  };

  const onDocGenClick = async () => {
    //eQuote document generation
    try {
      const generateDocRef = dispatch(
        clmAPI.endpoints.postDocGenObject.initiate({
          pathName: ApiPathNames.DocGen.pdf,
          requestBody: {
            recordData: {
              //"childDataset": map(childDatasets, cds => cds.name),
              id: quoteId
              //"parentDataset": datasetName
            },
            templateType: 'SMART QUOTE'
          }
        })
      );
      await generateDocRef;
      //generateDocRef?.unsubscribe();
      quotesDetailQuery.refetch();
      dispatchResponseMessage({
        response: '',
        entity: 'Smart Quote',
        messageType: 'info',
        name: '',
        infoMessage: <>Smart quote document generation is in progress.</>
      });
    } catch (err: any) {
      dispatchResponseMessage({
        response: '',
        entity: 'Smart Quote',
        messageType: 'error',
        name: '',
        errorMessage: <>{err?.message}</>
      });
    }
  };

  return (
    <>
      {!isEmpty(quoteDetail) && (
        <SmartQuoteHeaderLayout
          mode={mode}
          detailName={quoteDetail?.quotenumber}
          editedData={editedData} //quoteDetail
          onCloseModal={() => setMode(undefined)}
          openedFormType={formType}
          onClickEdit={handleQuoteHeaderEdit}
          onClickDelete={handleQuoteHeaderDelete}
          onRefetchData={handleRefetch}
          breadcrumb={[
            { title: 'Jobs Workspace', href: '/dashboard/metabench/dataset' },
            { title: 'Smart Quote Workspace', href: '/dashboard/metabench/dataset/quote-dashboard' },
            { title: 'Quotes', href: '/dashboard/metabench/dataset/quote-dashboard/quotes' },
            { title: quoteDetail?.quotenumber }
          ]}
          lineItemData={{
            getRenderedRows: () => lineItemsTableRef.current?.gridApi?.getDisplayedRowCount() ?? 0,
            quoteId
          }}
          title={quoteDetail?.quotenumber}
          quote={quoteDetail}
        >
          <Flex vertical gap={themeToken.padding} className="h-full">
            <ScrollSpy
              initialSection={searchParams.get('tab')}
              sections={[
                'Basic',
                'Customer',
                'Reqestor',
                SmartQuoteDetailTab.Qlines,
                SmartQuoteDetailTab.Attachments,
                SmartQuoteDetailTab.TC,
                SmartQuoteDetailTab.Notes
              ]}
              titles={[
                'Basic',
                'Customer',
                'Reqestor',
                SmartQuoteDetailTab.Qlines,
                latestSubmittedFileId ? SmartQuoteDetailTab.Attachments : SmartQuoteDetailTab.Attachments,
                SmartQuoteDetailTab.TC,
                SmartQuoteDetailTab.Notes
              ]}
            >
              {/* <Flex align="center" justify="space-between">
          <Title>Details</Title>
          {!includes(
            [
              SmartQuoteDetailTab.Binformation,
              SmartQuoteDetailTab.Cinformation,
              SmartQuoteDetailTab.Rinformation,
              SmartQuoteDetailTab.Attachments
            ],
            tab
          ) && (
            <Button icon={<PlusCircleOutlined />} onClick={handleAdd}>
              Add
            </Button>
          )}
          {tab === SmartQuoteDetailTab.Attachments && (
            <Upload {...uploadprops}>
              <Button icon={<PlusCircleOutlined />}> Add </Button>
            </Upload>
          )}
        </Flex> */}
              {[
                <>
                  <Flex justify="end" gap={8}>
                    {quoteDetail?.documenturl && (
                      <a href={quoteDetail.documenturl} download>
                        <Button icon={<FaFileDownload />}>Download Doc</Button>
                      </a>
                    )}
                    <Button onClick={onDocGenClick} icon={<GrDocumentPdf />}>
                      Genarate Doc
                    </Button>
                  </Flex>
                  <DetailRenderer
                    items={getFieldBySection('Basic')}
                    numCols={3}
                    objectDetail={quoteDetail}
                    selectionMap={{}}
                  />
                </>,
                <>
                  <DetailRenderer
                    items={getFieldBySection('Customer')}
                    numCols={3}
                    objectDetail={quoteDetail}
                    selectionMap={{}}
                  />
                </>,
                <>
                  <DetailRenderer
                    items={getFieldBySection('Reqestor')}
                    numCols={3}
                    objectDetail={quoteDetail}
                    selectionMap={{}}
                  />
                </>,
                <>
                  <SmartQuoteRelatedEntityTable
                    onAddRelatedEntity={handleAdd}
                    renderMode="server"
                    serverData={{
                      columns: getLineItemCellRenders(),
                      tableRef: lineItemsTableRef,
                      rowPromise: lineItemsRowPromise
                    }}
                    tab={SmartQuoteDetailTab.Qlines}
                  />
                </>,
                <>
                  {latestSubmittedFileId ? (
                    <SmartQuoteRelatedEntityTable
                      onAddRelatedEntity={handleAdd}
                      renderMode="server"
                      serverData={{
                        columns: getAttachmentsCellRenders(),
                        tableRef: attachementsTableRef,
                        rowPromise: attachmentsRowPromise
                      }}
                      tab={SmartQuoteDetailTab.Attachments}
                      uploadProps={uploadProps}
                    />
                  ) : (
                    <>
                      <Flex justify="end">
                        <Upload {...uploadProps}>
                          <Button icon={<PlusCircleOutlined />}> Add </Button>
                        </Upload>
                      </Flex>
                      <Empty type="colorful" />
                    </>
                  )}
                </>,
                <>
                  <SmartQuoteRelatedEntityTable
                    onAddRelatedEntity={handleAdd}
                    clientData={{
                      rows: entityClausesQuery?.data,
                      onView: handleClientRowView,
                      onEdit: handleClientRowEdit,
                      onDelete: handleClientRowDelete
                    }}
                    renderMode="client"
                    tab={SmartQuoteDetailTab.TC}
                  />
                </>,
                <>
                  <SmartQuoteRelatedEntityTable
                    onAddRelatedEntity={handleAdd}
                    clientData={{
                      rows: notesByRefIdQuery?.data,
                      onView: handleClientRowView,
                      onEdit: handleClientRowEdit,
                      onDelete: handleClientRowDelete
                    }}
                    renderMode="client"
                    tab={SmartQuoteDetailTab.Notes}
                  />
                </>
              ]}
            </ScrollSpy>
          </Flex>
          <></>
          {showUpload && <Loading />}
        </SmartQuoteHeaderLayout>
      )}
      {quotesDetailQuery.isLoading && <Loading />}
    </>
  );
};

export default QuoteDetail;
