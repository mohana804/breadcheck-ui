'use client';
import React, { useEffect, useState } from 'react';

import { TableOutlined } from '@ant-design/icons';
import { Flex, Modal, Tabs } from 'antd';

import { getJobFallOutColumns } from '@/components/common/metadata/metabench';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { useGetFalloutDataQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { DatasetJobFalloutLayoutType } from '@/types/dataset/dataset';

type Props = {
  id: String;
  fromBom?: boolean;
  onClose: () => any;
  datasetName?: string;
};

const JobFallOutTable: React.FC<Props> = ({ id, fromBom, onClose, datasetName = 'Catalog DataSet' }) => {
  const [summaryRowData, setSummaryRowData] = useState<any[]>([]);
  const [groupRowData, setGroupRowData] = useState<any[]>([]);
  //const [pagination, setPagination] = useState({ page: 0, size: 20 });
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [layoutType, setLayoutType] = useState<DatasetJobFalloutLayoutType>(DatasetJobFalloutLayoutType.Summary);

  const {
    data: allFallOuts,
    refetch,
    isFetching
  } = useGetFalloutDataQuery(
    {
      id,
      fromBom,
      ...(datasetName !== 'Catalog DataSet' && {
        fromBom: true,
        objectName: datasetName?.toLowerCase() === 'quote' ? 'Dimension' : 'BOM'
      })
    },
    { skip: !id }
  );

  useEffect(() => {
    if (allFallOuts) {
      setSummaryRowData(allFallOuts?.falloutSummary);
      setGroupRowData(allFallOuts?.groupFallouts);
    }
  }, [allFallOuts]);

  const handleRefetch = () => {
    refetch();
  };

  // const handlePaginationChange = (page: number, size: number) => {
  //   setPagination({ page: page - 1, size });
  //   setSelectedRows([]);
  // };

  // const handleSearchFilter = (options: any) => {
  //   if (allFallOuts?.results) {
  //     setRowData(
  //       () =>
  //         allFallOuts?.results ??
  //         [].filter((item: any) => {
  //           for (const key in options) {
  //             if (options[key] !== undefined) {
  //               const filterValue = options[key]?.toString().toLowerCase();
  //               const itemValue = item[key]?.toString().toLowerCase();
  //               if (!itemValue?.includes(filterValue)) {
  //                 return false;
  //               }
  //             }
  //           }
  //           return true;
  //         })
  //     );
  //   }
  // };

  const handleSearchText = (val: string) => {
    if (allFallOuts) {
      setSummaryRowData(
        allFallOuts?.falloutSummary?.filter((item: any) =>
          item?.errorMessage?.toLowerCase().includes(val.toLowerCase())
        )
      );
    }
  };

  const fields: IMetadata[] = [
    { name: 'count', minWidth: 20, isViewable: true, pinned: 'left', isEditable: false },
    { name: 'message', isViewable: true, isEditable: false }
  ];

  return (
    <Modal width="70%" open title="Fall outs" onCancel={onClose} footer={null}>
      <Flex vertical className="h-full">
        <div>
          <TableActions
            objectName="jobs"
            onReload={handleRefetch}
            //onFilter={handleSearchFilter}
            numBulkItems={selectedRows.length}
            onSearchValueChange={handleSearchText}
            leftActions={
              <Tabs
                className="w-[436px] [&_.ant-tabs-nav]:m-0"
                size="small"
                onChange={(key) => setLayoutType(key as DatasetJobFalloutLayoutType)}
                items={Object.keys(DatasetJobFalloutLayoutType).map((layout) => ({
                  id: layout,
                  key: layout,
                  label: layout,
                  icon: <TableOutlined />
                }))}
              />
            }
            hiddenDropdown
          />
        </div>
        <div className="h-full flex-1">
          {layoutType === DatasetJobFalloutLayoutType.Summary && (
            <Table
              loading={isFetching}
              table={{
                rowData: summaryRowData,
                columnDefs: mapTableColumns({
                  fields: getJobFallOutColumns()
                }),
                rowSelection: 'multiple',
                rowMultiSelectWithClick: true,
                suppressRowClickSelection: true,
                onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
              }}
              // pagination={{
              //   total: size(allFallOuts),
              //   size: 'small',
              //   defaultPageSize: pagination.size,
              //   onChange: handlePaginationChange
              // }}
            />
          )}
          {layoutType === DatasetJobFalloutLayoutType.Group && (
            <Table
              loading={isFetching}
              table={{
                rowData: groupRowData,
                columnDefs: mapTableColumns({
                  fields
                }),
                rowSelection: 'multiple',
                rowMultiSelectWithClick: true,
                suppressRowClickSelection: true,
                onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
              }}
              // pagination={{
              //   total: size(allFallOuts),
              //   size: 'small',
              //   defaultPageSize: pagination.size,
              //   onChange: handlePaginationChange
              // }}
            />
          )}
        </div>
      </Flex>
    </Modal>
  );
};

export default JobFallOutTable;
