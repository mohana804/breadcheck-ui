import { useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';

import { getContractMetadata } from '@/components/common/metadata/clm';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import useFilterClm from '@/hooks/useFilterClm';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { clm_types } from '@/types/api';

export const ContractTable = () => {
  const router = useRouter();

  const [rowData, setRowData] = useState<any>([]);
  const [allFields, setAllFields] = useState<any>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const {
    data: filteredData,
    isLoading: filtering,
    filter,
    filterConfig
  } = useFilterClm({ type: clm_types.contracts });
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  useEffect(() => {
    setRowData(filteredData ? filteredData.data : []);
  }, [filteredData]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(getContractMetadata({ entityDef: entityDefQuery?.data }));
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
          onView: (id: string) => router.push(`contract/${id}`)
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
