'use client';
import React, { useRef } from 'react';

import { map } from 'lodash';
import { useRouter } from 'next/navigation';

import Loading from '@/components/common/loading/Loading';
import { getPOSSalesMetadata } from '@/components/common/metadata/metabench';
import RowActions from '@/components/common/table/RowAction';
import { InfiniteScrollTable, InfiniteScrollTableRef } from '@/components/custom/InfiniteScrollTable';
import POSJobLayout from '@/components/metabench/pos/POSJobLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { PaginationControls } from '@/constants/enums';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { metabench_uri, useGetMetabenchObjByNameQuery } from '@/redux/actions';
import { convertDateToRenderWithTime } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';
import '../../datasetdashboard.css';

const QuotesList: React.FC = () => {
  const router = useRouter();
  const token = getLocalStorage('accessToken');
  const tableRef = useRef<InfiniteScrollTableRef | null>(null);
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Common.pos,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const paginationPromise = (page: number): any => {
    const url = `${metabench_uri}/standard/pos?offset=${page * PaginationControls.Size}&limit=${PaginationControls.Size}`;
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

  const processCellRenders = () => {
    const cols = map(getPOSSalesMetadata({ entityDef: entityDefQuery?.data }), (fieldInfo) => {
      const cellParams: any = {};
      switch (fieldInfo.name) {
        /* case 'quotenumber':
            cellParams.cellRenderer = (record: any) => (
              <a aria-hidden className="" onClick={() => router.push(`sales/${record.data.id}`)}>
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
    });
    cols.push({
      headerName: 'actions',
      width: '300px',
      pinned: 'right',
      cellRendererSelector: (params: any) => {
        return {
          component: RowActions,
          params: {
            id: params.data?.id,
            onView: () => router.push(`sales/${params.data?.id}`)
          }
        };
      }
    });
    return cols;
  };

  return (
    <POSJobLayout
      breadcrumb={[
        { title: 'Workspace', href: '/dashboard/metabench/pos' },
        { title: 'Dashboard', href: '/dashboard/metabench/pos/sales-dashboard' },
        { title: 'Sales' }
      ]}
    >
      {entityDefQuery?.isSuccess ? (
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
    </POSJobLayout>
  );
};

export default QuotesList;
