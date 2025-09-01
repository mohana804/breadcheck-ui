import { useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';

import { getAccountMetadata } from '@/components/common/metadata/crm';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import useFilterCrm from '@/hooks/useFilterCrm';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { crm_types } from '@/types/api';

export const AccountTable = () => {
  const router = useRouter();

  const [rowData, setRowData] = useState<any>([]);
  const [allFields, setAllFields] = useState<any>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const { filter, filterConfig, data: filteredData, isLoading: filtering } = useFilterCrm({ type: crm_types.accounts });
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Crm.account,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  useEffect(() => {
    setRowData(filteredData ? filteredData.data : []);
  }, [filteredData]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(getAccountMetadata({ entityDef: entityDefQuery?.data }));
    }
  }, [entityDefQuery]);

  const handlePaginationChange = (page: number, size: number) => {
    filter({ ...filterConfig, page: page - 1, size });
  };

  return (
    <Table
      loading={filtering}
      table={{
        rowData: rowData,
        columnDefs: mapTableColumns({
          fields: allFields,
          selectionMap: selectOptionsQuery?.data,
          onView: (id: string) => router.push(`account/${id}`)
        }),
        overviewWidth: '390px'
      }}
      pagination={{
        total: filteredData?.totalElements,
        size: 'small',
        current: filteredData?.currentPage,
        defaultPageSize: filterConfig.size,
        onChange: handlePaginationChange
      }}
    />
  );
};
