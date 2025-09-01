'use client';
import React, { useRef, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { map } from 'lodash';
import { useRouter } from 'next/navigation';

import Loading from '@/components/common/loading/Loading';
import { getSmartQuoteHeaderMetadata } from '@/components/common/metadata/metabench';
import RowActions from '@/components/common/table/RowAction';
import { InfiniteScrollTable, InfiniteScrollTableRef } from '@/components/custom/InfiniteScrollTable';
import SmartQuoteHeaderLayout from '@/components/metabench/smartQuote/SmartQuoteHeaderLayout';
import { PaginationControls } from '@/constants/enums';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { metabench_uri, useGetAllCrmObjectsQuery } from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IQuoteHeaderTableData, SmartQuoteFormType } from '@/types/metabench/smartQuote';
import { Mode } from '@/types/modal';
import { convertDateToRenderWithTime } from '@/utils/dateUtils';
import '../../datasetdashboard.css';
import { getLocalStorage } from '@/utils/localStorage';

const QuotesList: React.FC = () => {
  const router = useRouter();
  const token = getLocalStorage('accessToken');
  const tableRef = useRef<InfiniteScrollTableRef | null>(null);
  const [mode, setMode] = useState<Mode>();
  const [editedData, setEditedData] = useState<IQuoteHeaderTableData>();
  const [formType, setFormType] = useState<SmartQuoteFormType>(SmartQuoteFormType.Header);

  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allOpportunitiesQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 });

  const paginationPromise = (page: number): any => {
    const url = `${metabench_uri}/standard/smartquoteheader?offset=${page * PaginationControls.Size}&limit=${PaginationControls.Size}`;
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
    setFormType(SmartQuoteFormType.Header);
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
              <a aria-hidden className="" onClick={() => router.push(`quotes/${record.data.id}`)}>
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
            onView: () => router.push(`quotes/${params.data?.id}`),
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

  return (
    <SmartQuoteHeaderLayout
      actions={{
        primaryItem: {
          name: 'Manual Creation',
          icon: <PlusOutlined />
        },
        outlineItem: {
          name: 'Create via Opportunity',
          icon: <PlusOutlined />
        }
      }}
      mode={mode}
      editedData={editedData}
      onCloseModal={() => setMode(undefined)}
      onRefetchData={handleRefetch}
      openedFormType={formType}
      breadcrumb={[
        { title: 'Jobs Workspace', href: '/dashboard/metabench/dataset' },
        { title: 'Smart Quote Workspace', href: '/dashboard/metabench/dataset/quote-dashboard' },
        { title: 'Quotes' }
      ]}
      title="Smart Quotes"
    >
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
    </SmartQuoteHeaderLayout>
  );
};

export default QuotesList;
