'use client';
import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

import { Card, Flex } from 'antd';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import ErrorResult from '@/components/common/ErrorResult';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import { getContractOpportunitiesMetadata } from '@/components/common/workshop/opportunities';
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

const OpportunitiesTable = forwardRef((props: Props, ref: React.Ref<any>) => {
  const { searchValue, setModalState } = props;
  const router = useRouter();
  const [allFields, setAllFields] = useState<any>([]);
  const [rowData, setRowData] = useState<IClause[]>([]);
  const [selectedRows, setSelectedRows] = useState<IClause[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.clause,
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

  useImperativeHandle(ref, () => ({
    tableName: 'OpportunitiesTable',
    refetchFilter: filter
  }));

  useEffect(() => {
    filter({ ...filterConfig, options: { ...filterConfig.options, opportunityName: searchValue || '' } });
    // eslint-disable-next-line
  }, [searchValue]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(getContractOpportunitiesMetadata({ entityDef: entityDefQuery?.data }));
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
                title: 'Opportunities',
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

OpportunitiesTable.displayName = 'OpportunitiesTable';

export default OpportunitiesTable;
