import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import { useRouter } from 'next/navigation';

import ErrorResult from '@/components/common/ErrorResult';
import { getTemplateMetadata } from '@/components/common/metadata/template';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import useFilterTemplate from '@/hooks/useFilterTemplate';
import usePermissions from '@/hooks/usePermissions';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { template_types } from '@/types/api';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { ITemplate } from '@/types/template';

type Props = {
  triggerRefetch?: number;
  setModalState: React.Dispatch<React.SetStateAction<{ mode: Mode; data?: ITemplate } | undefined>>;
};

const TemplateList: React.FC<Props> = ({ triggerRefetch, setModalState }) => {
  const router = useRouter();
  const { entityPermission } = usePermissions(EntityNames.Clm.contract);

  const [allFields, setAllFields] = useState<any>([]);
  const [rowData, setRowData] = useState<ITemplate[]>([]);
  const [selectedRows, setSelectedRows] = useState<ITemplate[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Template.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const {
    filter,
    filterConfig,
    data: filteredData,
    error: filterError,
    isLoading: filtering
  } = useFilterTemplate({ type: template_types.contract });

  useEffect(() => {
    if (triggerRefetch && triggerRefetch > 0) {
      filter();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerRefetch]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(getTemplateMetadata({ entityDef: entityDefQuery?.data }));
    }
  }, [entityDefQuery]);

  useEffect(() => {
    setRowData(filteredData ? filteredData?.data : []);
  }, [filteredData]);

  const handleSearchText = (val: string) => {
    filter({
      ...filterConfig,
      options: { ...filterConfig.options, templateName: val === '' ? undefined : val },
      page: 0
    });
  };

  const handleSearchFilter = (options: any) => {
    filter({ ...filterConfig, options: { ...filterConfig.options, ...options }, page: 0 });
  };

  const handleOpenModal = (id: string, type: Mode) => {
    const editedCT = rowData.find((item) => item.id === id);
    if (editedCT) {
      setModalState({ mode: type, data: editedCT });
    }
  };

  const handlePaginationChange = (page: number, size: number) => {
    filter({ ...filterConfig, page: page - 1, size });
    setSelectedRows([]);
  };

  const handleView = (id: string) => {
    router.push(`/dashboard/template/${id}`);
  };

  return (
    <>
      {!!filterError && (
        <ErrorResult error={JSON.stringify(filterError)} errorMessage="Error while fetching Templates data!" />
      )}
      {!filterError && (
        <Flex className="h-full">
          <Table
            loading={filtering}
            table={{
              rowData: rowData,
              columnDefs: mapTableColumns({
                fields: allFields,
                selectionMap: selectOptionsQuery?.data,
                onView: handleView,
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
              numBulkItems: selectedRows.length,
              objectName: EntityNames.Template.contract,
              onFilter: handleSearchFilter,
              onReload: filter,
              onSearchValueChange: handleSearchText
            }}
            pagination={{
              total: filteredData?.totalElements,
              size: 'small',
              current: filteredData?.currentPage,
              defaultPageSize: 10,
              onChange: handlePaginationChange
            }}
          />
        </Flex>
      )}
    </>
  );
};

export default TemplateList;
