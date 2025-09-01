import React, { useEffect, useRef, useState } from 'react';

import { Flex } from 'antd';
import { map, startCase } from 'lodash';
import { useRouter } from 'next/navigation';

import { ApiPathNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import useFilterCrm from '@/hooks/useFilterCrm';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteCrmObjectByIdMutation,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

import CrmLayout from './CrmLayout';
import {
  getAccountMetadata,
  getCampaignMetadata,
  getContactMetadata,
  getLeadMetadata,
  getOppMetadata
} from '../common/metadata/crm';
import { mapTableColumns } from '../common/table/tableHelper';
import Table from '../custom/Table';

type Props = {
  renderType: CrmRenderType;
  routeName: string;
  entityName: string;
  filterCrmType: string;
};

const CrmListPage: React.FC<Props> = ({ routeName, renderType, entityName, filterCrmType }) => {
  const router = useRouter();

  const [rowData, setRowData] = useState<any[]>([]);
  const [metadata, setMetadata] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const paginationRef = useRef({ total: 100, current: 1 });

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: entityName,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [deleteCrmEntity] = useDeleteCrmObjectByIdMutation();
  const { entityPermission } = usePermissions(entityName);

  const {
    filter,
    filterConfig,
    refetch,
    data: filteredData,
    error: filterError,
    isLoading: filtering
  } = useFilterCrm({ type: filterCrmType });

  useEffect(() => {
    const metadataMap: Record<string, IMetadata[]> = {
      [CrmRenderType.Account]: getAccountMetadata({ entityDef: entityDefQuery.data }),
      [CrmRenderType.Campaign]: getCampaignMetadata({ entityDef: entityDefQuery.data }),
      [CrmRenderType.Contact]: getContactMetadata({ entityDef: entityDefQuery.data }),
      [CrmRenderType.Lead]: getLeadMetadata({ entityDef: entityDefQuery.data }),
      [CrmRenderType.Opportunity]: getOppMetadata({ entityDef: entityDefQuery.data })
    };
    setMetadata(metadataMap[renderType]);
  }, [renderType, entityDefQuery]);

  useEffect(() => {
    if (filteredData) {
      paginationRef.current = { total: filteredData.totalElements, current: filteredData.currentPage };
    }

    if (renderType == CrmRenderType.Lead) {
      const mapped = map(filteredData?.data, (lead) => {
        return { ...lead, name: `${lead?.firstName} ${lead?.lastName}` };
      });
      setRowData(mapped);
    } else {
      setRowData(filteredData?.data);
    }
    // console.log('Filtered data:', filteredData); // Debug API response
  }, [filteredData, renderType]);

  const handleSearchText = (val: string) => {
    // console.log('Search text:', val);
    filter({ ...filterConfig, options: { name: val === '' ? undefined : val }, page: 0 });
  };

  const handleSearchFilter = (options: any) => {
    // console.log('Filter options:', options);
    // Construct payload for API
    const payload = {
      ...(options.accountId && { accountId: options.accountId }),
      isActive: true
    };
    // console.log('API filter payload:', payload);
    filter({ ...filterConfig, options: payload, page: 0 });
  };

  const handleReload = () => {
    // console.log('Reloading data');
    refetch();
  };

  const handleExecuteBulkAction = async (action: string) => {
    if (action === 'delete') {
      const promises = selectedRows.map((item) => {
        const payload = {
          page: filterConfig.page,
          size: filterConfig.size,
          id: item?.id,
          entityType: filterCrmType,
          isRelatedEntity: false
        };
        return deleteCrmEntity(payload);
      });
      await Promise.all(promises);
      handleReload();
      setSelectedRows([]);
    }
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({ mode, data: id ? rowData.find((item: any) => item.id === id) : undefined });
  };

  const handlePaginationChange = (page: number, size: number) => {
    // console.log('Pagination change:', { page, size });
    filter({ ...filterConfig, page: page - 1, size });
    setSelectedRows([]);
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <CrmLayout
      headingProps={{ title: startCase(renderType), entityName: entityName }}
      error={filterError}
      onReload={handleReload}
      modalState={modalState ? { ...modalState, entity: renderType } : undefined}
      onCloseModal={handleCloseModal}
      onAddCrmEntity={() => handleOpenModal(Mode.Create)}
    >
      <Flex vertical className="h-full">
        <Table
          loading={filtering || !filteredData}
          table={{
            rowData: rowData,
            columnDefs: mapTableColumns({
              fields: metadata,
              selectionMap: selectOptionsQuery?.data,
              onView: (id: string) => router.push(`${routeName}/${id}`),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                onEdit: (id: string) => handleOpenModal(Mode.Edit, id)
              }),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.DELETE) && {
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
            onReload: handleReload,
            objectName: entityName,
            numBulkItems: selectedRows.length,
            onSearchValueChange: handleSearchText,
            onExecuteBulkActions: handleExecuteBulkAction
          }}
          pagination={{
            size: 'small',
            defaultPageSize: 20,
            ...paginationRef.current,
            onChange: handlePaginationChange
          }}
        />
      </Flex>
    </CrmLayout>
  );
};

export default CrmListPage;
