import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import { filter, some, startCase, uniqBy } from 'lodash';
import { useRouter } from 'next/navigation';

import { ApiPathNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

import MetabenchLayout from './MetabenchLayout';
import { getObjectMetadata } from '../common/metadata/metabench';
import { getSelectionMetadata } from '../common/metadata/metabench/selectionMetadata';
import { getCurrencyMetadata, getExchangeRateMetadata } from '../common/metadata/setup/currency';
import { mapTableColumns } from '../common/table/tableHelper';
import Table from '../custom/Table';

type AllObjectQuery = {
  data?: any[];
  error?: unknown;
  isLoading: boolean;
  isFetching: boolean;
  isSuccess: boolean;
  isError: boolean;
  refetch: () => void;
  status: 'uninitialized' | 'pending' | 'fulfilled' | 'rejected';
};

type Props = {
  allObjectQuery: AllObjectQuery;
  renderType: MetabenchRenderType;
  routeName: string;
  entityName: string;
  pathName: string;
  getAllPathName: string;
};
const MetabenchListPage: React.FC<Props> = ({
  allObjectQuery,
  routeName,
  renderType,
  entityName,
  pathName,
  getAllPathName
}) => {
  const router = useRouter();
  const { entityPermission } = usePermissions(entityName);

  const [rowData, setRowData] = useState<any[]>([]);
  const [metadata, setMetadata] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  // const paginationRef = useRef({ total: 100, current: 1 });

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: entityName,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    const metadataMap: Record<string, IMetadata[]> = {
      [MetabenchRenderType.Currency]: getCurrencyMetadata({
        entityDef: entityDefQuery.data,
        selectionMap: selectOptionsQuery.data
      }),
      [MetabenchRenderType.CurrencyExchangeRate]: getExchangeRateMetadata({
        entityDef: entityDefQuery.data
      }),
      [MetabenchRenderType.SelectionMetadata]: getSelectionMetadata({}),
      [MetabenchRenderType.Standard]: getObjectMetadata({})
    };
    setMetadata(metadataMap[renderType]);
  }, [renderType, entityDefQuery, selectOptionsQuery]);

  useEffect(() => {
    if (allObjectQuery.isSuccess) {
      setRowData(uniqBy(allObjectQuery.data || [], 'id'));
    }
  }, [allObjectQuery]);

  const handleSearchText = (val: string) => {
    if (allObjectQuery.data) {
      const checkedFields = ['name', 'displayName', 'currencyIsoCode', 'baseCurrencyIsoCode', 'targetCurrencyIsoCode'];
      setRowData(
        filter(allObjectQuery.data, (item) =>
          some(checkedFields, (f) => (item[f] as string)?.toLowerCase().includes(val.toLowerCase()))
        )
      );
    }
  };

  const handleSearchFilter = (options: any) => {
    if (allObjectQuery.data) {
      setRowData(
        () =>
          allObjectQuery.data ??
          [].filter((item: any) => {
            for (const key in options) {
              if (options[key] !== undefined) {
                const filterValue = options[key]?.toString().toLowerCase();
                const itemValue = item[key]?.toString().toLowerCase();
                if (!itemValue.includes(filterValue)) {
                  return false;
                }
              }
            }
            return true;
          })
      );
    }
  };

  const handleExecuteBulkAction = async (action: string) => {
    if (action === 'delete') {
      //
    }
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({ mode, data: id ? rowData.find((item: any) => item.id === id) : undefined });
  };

  const handleCloseModal = () => setModalState(undefined);
  return (
    <MetabenchLayout
      error={allObjectQuery.error}
      pathName={pathName}
      getAllPathName={getAllPathName}
      onReload={allObjectQuery.refetch}
      headingProps={{ title: startCase(renderType), entityName: entityName }}
      modalState={modalState ? { ...modalState, entity: renderType } : undefined}
      onCloseModal={handleCloseModal}
      onAddMetabenchEntity={
        !([MetabenchRenderType.Standard] as string[]).includes(renderType)
          ? () => handleOpenModal(Mode.Create)
          : undefined
      }
    >
      <Flex vertical className="h-full">
        <Table
          loading={allObjectQuery.isFetching}
          table={{
            rowData: rowData,
            columnDefs: mapTableColumns({
              fields: metadata,
              selectionMap: selectOptionsQuery?.data,
              onView: (id: string) => router.push(`${routeName}/${id}`),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                onEdit: (id: string) => handleOpenModal(Mode.Edit, id)
              }),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.DELETE) &&
                !([MetabenchRenderType.SelectionMetadata, MetabenchRenderType.Standard] as string[]).includes(
                  renderType
                ) && {
                  onDelete: (id: string) => handleOpenModal(Mode.Delete, id)
                })
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true,
            onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
          }}
          tableActionsProps={{
            onFilter: handleSearchFilter,
            onReload: allObjectQuery.refetch,
            objectName: entityName,
            numBulkItems: selectedRows.length,
            onSearchValueChange: handleSearchText,
            onExecuteBulkActions: handleExecuteBulkAction
          }}
          // pagination={{
          //   size: 'small',
          //   defaultPageSize: 10,
          //   ...paginationRef.current
          // }}
        />
      </Flex>
    </MetabenchLayout>
  );
};

export default MetabenchListPage;
