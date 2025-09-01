import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import { isEmpty, omit } from 'lodash';
import { useRouter } from 'next/navigation';

import ErrorResult from '@/components/common/ErrorResult';
import { getClauseMetadata } from '@/components/common/metadata/clm';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteClauseByIdMutation,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  usePostClmObjectMutation
} from '@/redux/actions';
import { IClause } from '@/types/clm';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

type Props = {
  triggerRefetch?: number;
  setModalState: React.Dispatch<React.SetStateAction<{ mode: Mode; data?: IClause } | undefined>>;
  setTriggerRefetch?: React.Dispatch<React.SetStateAction<number>>;
};
const ClauseListPage: React.FC<Props> = ({ triggerRefetch, setModalState, setTriggerRefetch }) => {
  const router = useRouter();
  const { entityPermission } = usePermissions(EntityNames.Clm.clause);

  const [allFields, setAllFields] = useState<any>([]);
  const [selectedRows, setSelectedRows] = useState<IClause[]>([]);
  const [allClauses, setAllClauses] = useState<any>();
  const [filterOptions, setFilterOptions] = useState<any>({ page: 0, size: 20 });

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.clause,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [deleteClause] = useDeleteClauseByIdMutation();
  const [filterClause, { data: allClauseResponse, isLoading, error }] = usePostClmObjectMutation();

  useEffect(() => {
    const clonedFilterOptions = { ...filterOptions };
    const payload = Object.fromEntries(
      Object.entries({ ...omit(clonedFilterOptions, 'page', 'size') }).filter(
        // eslint-disable-next-line no-unused-vars
        ([_, value]) => !!value && !isEmpty(value)
      )
    );
    filterClause({
      pathName: `${ApiPathNames.Clm.clauses_filter}?page=${filterOptions.page}&size=${filterOptions.size}&sort=string`,
      requestBody: { isActive: true, ...payload }
    });
  }, [filterClause, filterOptions, triggerRefetch]);

  useEffect(() => {
    if (allClauseResponse) {
      setAllClauses(allClauseResponse.data);
    }
  }, [allClauseResponse, triggerRefetch]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(getClauseMetadata({ entityDef: entityDefQuery?.data }));
    }
  }, [entityDefQuery]);

  const handleRefetch = () => {
    setTriggerRefetch?.((prev) => prev + 1);
  };

  const handleExecuteBulkAction = async (action: string) => {
    if (action === 'delete') {
      const promises = selectedRows.map((item) => {
        return deleteClause(item?.id);
      });
      await Promise.all(promises);
      setSelectedRows([]);
    }
  };

  const handleOpenModal = (id: string, type: Mode) => {
    const editedClause = allClauses?.content?.find((item: any) => item.id === id);
    if (editedClause) {
      setModalState({ mode: type, data: editedClause });
    }
  };

  const handlePaginationChange = (page: number, size: number) => {
    setFilterOptions((prev: any) => ({ ...prev, page: page - 1, size }));
  };

  return (
    <>
      {!!error && <ErrorResult error={JSON.stringify(error)} errorMessage="Error while fetching Clauses data!" />}
      {!error && (
        <Flex className="h-full">
          <Table
            loading={isLoading}
            table={{
              rowData: allClauses?.content,
              columnDefs: mapTableColumns({
                fields: allFields,
                selectionMap: selectOptionsQuery?.data,
                onView: (id: string) => router.push(`clause/${id}`),
                ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                  onEdit: (id: string) => handleOpenModal(id, Mode.Edit)
                }),
                ...(entityPermission?.permissionTypes?.includes(PermissionType.DELETE) && {
                  onDelete: (id: string) => handleOpenModal(id, Mode.Delete)
                })
              }),
              rowSelection: 'multiple',
              rowMultiSelectWithClick: true,
              suppressRowClickSelection: true,
              onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
            }}
            tableActionsProps={{
              onFilter: (options: any) => setFilterOptions((prev: any) => ({ ...prev, ...options })),
              onSearchValueChange: (val) => setFilterOptions((prev: any) => ({ ...prev, clauseName: val || '' })),
              onReload: handleRefetch,
              objectName: EntityNames.Clm.clause,
              numBulkItems: selectedRows.length,
              onExecuteBulkActions: handleExecuteBulkAction
            }}
            pagination={{
              total: allClauses?.totalElements,
              size: 'small',
              current: filterOptions?.currentPage,
              defaultPageSize: filterOptions.size,
              onChange: handlePaginationChange
            }}
          />
        </Flex>
      )}
    </>
  );
};

export default ClauseListPage;
