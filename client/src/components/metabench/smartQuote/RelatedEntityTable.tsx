'use client';

import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Upload } from 'antd';
import { map } from 'lodash';

import { getClauseMetadata } from '@/components/common/metadata/clm';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import { InfiniteScrollTable } from '@/components/custom/InfiniteScrollTable';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { PaginationControls } from '@/constants/enums';
import { useGetMetabenchObjByNameQuery } from '@/redux/actions';
import { SmartQuoteDetailTab, SmartQuoteFormType } from '@/types/metabench/smartQuote';
import { Mode } from '@/types/modal';

import { getNoteMetadata } from '../../common/metadata/metabench';

type Props = {
  clientData?: any;
  tab: string;
  renderMode?: 'client' | 'server';
  //serverData?: {columns: IMetadata[], tableRef?: InfiniteScrollTableRef, rowPromise: (page: number, searchString?: string) => any};
  serverData?: any;
  uploadProps?: any;
  onAddRelatedEntity: (tab: SmartQuoteDetailTab) => any; // eslint-disable-line
  onView?: (data: any, tab: SmartQuoteDetailTab) => any; // eslint-disable-line
  onEdit?: (data: any, tab: SmartQuoteDetailTab, mode: Mode) => any; // eslint-disable-line
  onDelete?: (data: any, tab: SmartQuoteDetailTab, mode: Mode) => any; // eslint-disable-line
};

const SmartQuoteRelatedEntityTable: React.FC<Props> = ({ ...props }) => {
  //const router = useRouter();
  const { clientData, tab, onAddRelatedEntity, renderMode = 'client', serverData, uploadProps } = props;

  const [allFields, setAllFields] = useState<any>([]);
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.clause,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const handleEdit = (id: string) => {
    const data = clientData?.rows.find((item: any) => item.id === id);
    if (data) {
      clientData?.onEdit(data, tab as SmartQuoteFormType, Mode.Edit);
    }
  };

  const handleDelete = (id: string) => {
    const data = clientData?.rows.find((item: any) => item.id === id);
    if (data) {
      clientData?.onDelete(data, tab as SmartQuoteFormType, Mode.Delete);
    }
  };

  const onAdd = () => {
    onAddRelatedEntity(tab as SmartQuoteDetailTab);
  };

  // useEffect(() => {
  //   setAllFields(() => {
  //     switch (tab) {
  //       /*  case SmartQuoteDetailTab.Qlines:
  //         return processLineItemCellRenders(); */
  //       case SmartQuoteDetailTab.Notes:
  //         return getNoteMetadata();
  //       case SmartQuoteDetailTab.TC:
  //         return getClauseMetadata({ entityDef: entityDefQuery?.data });
  //       /*  case SmartQuoteDetailTab.Attachments:
  //         return processAttachmentsCellRenders()  */
  //       default:
  //         return [];
  //     }
  //   });
  // }, [entityDefQuery, tab]);

  useEffect(() => {
    if (clientData?.rows) {
      setAllFields(() => {
        switch (tab) {
          case SmartQuoteDetailTab.Notes:
            return getNoteMetadata();
          case SmartQuoteDetailTab.TC:
            // eslint-disable-next-line no-case-declarations
            const tcMetaData: any = getClauseMetadata({ entityDef: entityDefQuery?.data });
            return map(tcMetaData, (i) => ({ ...i, name: i.name?.toLowerCase() }));
          default:
            return [];
        }
      });
    }
  }, [entityDefQuery, clientData?.rows, tab]);

  return (
    <>
      <Flex align="center" justify="flex-end" className="mb-2">
        {tab === SmartQuoteDetailTab.Attachments ? (
          <>
            <Upload {...uploadProps}>
              <Button icon={<PlusCircleOutlined />}> Add </Button>
            </Upload>
            {/* <Button icon={<ReloadOutlined />} onClick={serverData?.tableRef?.current?.refreshGrid}/> */}
          </>
        ) : (
          <Button icon={<PlusCircleOutlined />} onClick={onAdd}>
            Add
          </Button>
        )}
      </Flex>
      {renderMode === 'client' && (
        <>
          {' '}
          {clientData?.rows && clientData?.rows.length > 0 ? (
            <Table
              table={{
                columnDefs: mapTableColumns({
                  fields: allFields,
                  onView: clientData?.onView,
                  onEdit: handleEdit,
                  onDelete: handleDelete
                }),
                rowData: clientData?.rows
              }}
            />
          ) : (
            <Empty type="colorful" />
          )}
        </>
      )}
      {renderMode === 'server' && (
        <InfiniteScrollTable
          style={{ height: '500px', overflow: 'auto' }}
          table={{
            cacheBlockSize: PaginationControls.Size,
            columnDefs: serverData?.columns ?? [],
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
            paginationPromise: serverData?.rowPromise,
            searchString: ''
          }}
          ref={serverData?.tableRef}
        />
      )}
    </>
  );
};

export default SmartQuoteRelatedEntityTable;
