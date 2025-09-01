'use client';
import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

import { Card, Flex } from 'antd';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import ErrorResult from '@/components/common/ErrorResult';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import { getRecentContractsMetadata } from '@/components/common/workshop/recentContracts';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import useFilterClm from '@/hooks/useFilterClm';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { THEME } from '@/theme';
import { clm_types } from '@/types/api';
import { IClause } from '@/types/clm';
import { Mode } from '@/types/modal';

const StyledCard = styled(Card)`
  background-color: ${(props) => props.theme.antd.colorBackground} !important;
  box-shadow: ${(props) =>
    props.theme.mode === THEME.DARK ? '0px 10px 20px 0px #FFFFFF0F' : '0px 10px 20px 0px #0000000F'};
`;

type Props = {
  ref?: any;
  searchValue?: string;
  setModalState: React.Dispatch<React.SetStateAction<{ mode: Mode; data?: any } | undefined>>;
};

const ActiveContractsTable = forwardRef((props: Props, ref: React.Ref<any>) => {
  const { searchValue, setModalState } = props;
  const router = useRouter();
  const [allFields, setAllFields] = useState<any>([]);
  const [rowData, setRowData] = useState<IClause[]>([]);
  const [selectedRows, setSelectedRows] = useState<IClause[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const {
    filter,
    refetch,
    filterConfig,
    data: filteredData,
    error: filterError,
    isLoading: filtering
  } = useFilterClm({ type: clm_types.contracts });

  useEffect(() => {
    filter({ ...filterConfig, options: { ...filterConfig.options, name: searchValue || '' } });
    // eslint-disable-next-line
  }, [searchValue]);

  useImperativeHandle(ref, () => ({
    tableName: 'ActiveContractsTable',
    refetchFilter: filter
  }));

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(getRecentContractsMetadata({ entityDef: entityDefQuery?.data }));
    }
  }, [entityDefQuery]);

  useEffect(() => {
    setRowData(filteredData ? filteredData.data : []);
  }, [filteredData]);

  const handleOpenModal = (id: string, type: Mode) => {
    const editedData = rowData.find((item) => item.id === id);
    if (editedData) {
      setModalState({ mode: type, data: editedData });
    }
  };

  const handlePaginationChange = (page: number, size: number) => {
    filter({ ...filterConfig, page: page - 1, size });
    setSelectedRows([]);
  };

  return (
    <>
      <StyledCard className="w-full">
        {!!filterError && (
          <ErrorResult error={JSON.stringify(filterError)} errorMessage="Error while fetching Clauses data!" />
        )}
        {!filterError && (
          <Flex vertical className="h-[436px]">
            <Table
              loading={filtering}
              table={{
                rowData: rowData,
                columnDefs: mapTableColumns({
                  fields: allFields,
                  selectionMap: selectOptionsQuery?.data,
                  onView: (id: string) => router.push(`clm/contract/${id}`),
                  onEdit: (id: string) => handleOpenModal(id, Mode.Edit),
                  onDelete: (id: string) => handleOpenModal(id, Mode.Delete)
                }),
                rowSelection: 'multiple',
                rowMultiSelectWithClick: true,
                suppressRowClickSelection: true,
                onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
              }}
              tableActionsProps={{
                title: 'Active Contracts',
                numBulkItems: selectedRows.length,
                objectName: EntityNames.Clm.contract,
                onReload: refetch
              }}
              pagination={{
                total: filteredData?.totalElements,
                size: 'small',
                current: filteredData?.currentPage,
                defaultPageSize: 5,
                pageSizeOptions: [5, 10, 20, 50, 100],
                onChange: handlePaginationChange
              }}
            />
          </Flex>
        )}
      </StyledCard>
    </>
  );
});

ActiveContractsTable.displayName = 'ActiveContractsTable';

export default ActiveContractsTable;
