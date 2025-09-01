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
import { useGetClmObjectQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { THEME } from '@/theme';
import { IClause } from '@/types/clm';
import { Mode } from '@/types/modal';

const StyledCard = styled(Card)`
  background-color: ${(props) => props.theme.antd.colorBackground} !important;
  box-shadow: ${(props) =>
    props.theme.mode === THEME.DARK ? '0px 10px 20px 0px #FFFFFF0F' : '0px 10px 20px 0px #0000000F'};
`;

type Props = {
  ref?: any;
  setModalState: React.Dispatch<React.SetStateAction<{ mode: Mode; data?: any } | undefined>>;
};

const ExpiringContractsTable = forwardRef((props: Props, ref: React.Ref<any>) => {
  const { setModalState } = props;
  const router = useRouter();

  const [allFields, setAllFields] = useState<any>([]);
  const [rowData, setRowData] = useState<IClause[]>([]);
  const [selectedRows, setSelectedRows] = useState<IClause[]>([]);
  // eslint-disable-next-line no-unused-vars
  const [pagination, setPagination] = useState({ page: 0, size: 5 });

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.clause,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const filteredData = useGetClmObjectQuery({ pathName: `${ApiPathNames.Clm.contracts_expiring}?page=0&size=5` });

  const handleRefetch = () => {
    filteredData?.refetch();
  };

  useImperativeHandle(ref, () => {
    return {
      tableName: 'ExpiringContractsTable',
      refetchFilter: handleRefetch
    };
  });

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(getRecentContractsMetadata({ entityDef: entityDefQuery?.data }));
    }
  }, [entityDefQuery]);

  useEffect(() => {
    setRowData(filteredData ? filteredData?.data?.content : []);
  }, [filteredData]);

  const handleOpenModal = (id: string, type: Mode) => {
    const editedData = rowData.find((item) => item.id === id);
    if (editedData) {
      setModalState({ mode: type, data: editedData });
    }
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
    setSelectedRows([]);
  };

  return (
    <>
      <StyledCard className="w-full">
        {!!filteredData?.isError && (
          <ErrorResult
            error={JSON.stringify(filteredData?.isError)}
            errorMessage="Error while fetching Clauses data!"
          />
        )}
        {!filteredData?.isError && (
          <Flex vertical className="h-[436px]">
            <Table
              loading={filteredData?.isFetching}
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
                title: 'Recent Contracts',
                numBulkItems: selectedRows.length,
                objectName: EntityNames.Clm.contract,
                onReload: filteredData?.refetch
              }}
              pagination={{
                total: filteredData?.data?.content?.totalElements,
                size: 'small',
                current: filteredData?.data?.content?.currentPage,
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

ExpiringContractsTable.displayName = 'ExpiringContractsTable';

export default ExpiringContractsTable;
