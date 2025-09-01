'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Button, Flex, Tabs, Tag, theme } from 'antd';
import { each, filter, includes, map, sortBy } from 'lodash';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import DetailRenderer from '@/components/common/DetailRenderer';
import TableActions from '@/components/common/page/TableActions';
import RowActions from '@/components/common/table/RowAction';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { useGetJobDetailQuery } from '@/redux/actions';
import { convertDateToRenderWithTime } from '@/utils/dateUtils';

import { getBoMMetadata, innerTableCols } from '../../common/metadata/metabench/bomMetadata';

import '@/app/dashboard/metabench/nsc/datasetdashboard.css';

const StyledDiv = styled.div`
  .ag-header {
    display: none;
  }
`;

const statusColorMap: any = {
  FAILURE: 'error',
  INPROGRESS: 'processing',
  SUCCESS: 'success'
};

type Props = {
  isMultiDimension: boolean;
  jobId: string;
  onBack?: () => any;
};
const BomJobDetail: React.FC<Props> = ({ isMultiDimension, jobId, onBack }) => {
  const router = useRouter();
  const { token } = theme.useToken();
  const recordsRef = useRef<any>(null);
  const [rowData, setRowData] = useState<any>([]);
  const [dimensionColumnData, setDimensionColumnData] = useState<any>([]);
  const [dimensionRowData, setDimensionRowData] = useState<any>({});
  const [dimensionColumn2Data, setDimensionColumn2Data] = useState<any>([]);
  const [dimensionRow2Data, setDimensionRow2Data] = useState<any>([]);
  // const [showFilter, setShowFilter] = useState(false);
  const [pagination, setPagination] = useState({ page: 0, size: 100 });
  const [currentTab, setCurrentTab] = useState<any>('bom');
  const [tabItems, setTabItems] = useState<any[]>([]);

  const jobDetailsQuery = useGetJobDetailQuery(
    {
      payload: { submissionId: jobId },
      limit: pagination.size,
      offset: pagination.page,
      pathName: ApiPathNames.Metabench.jobs_bom_detail
    },
    { skip: !jobId }
  );

  useEffect(() => {
    if (jobDetailsQuery.isSuccess) {
      let items = [{ id: 'bom', key: 'bom', label: 'BoM' }];
      if (isMultiDimension) {
        items.push({ id: 'dimensions', key: 'dimensions', label: 'Dimensions' });
      }
      setTabItems(items);

      let _rows: any[] = [];
      const bomSheetRows = filter(jobDetailsQuery.data?.results, (row) => row?.sheetname === 'BOM');
      each(bomSheetRows, (row) => {
        const details = row.rowdetails && JSON.parse(row.rowdetails);
        let _row: any = { createdby: row.createdby, createddate: row.createddate };
        let kvTags: any[] = [];
        each(details, (detail) => {
          if (includes(['Action', 'CFE Code', 'dimension', 'Quantity'], detail.headerName)) {
            _row[detail.headerName] = detail.value;
            if (detail.headerName === 'dimension') {
              let dimObjs: any[] = [];
              each(JSON.parse(detail.value), (dim) => {
                const header = JSON.parse(dim.headerName);
                dimObjs.push({ location: header?.location, time: header?.time, quantity: dim.value });
              });
              _row.dimension = dimObjs;
            }
          } else {
            kvTags.push({ label: detail.headerName, children: detail.value });
          }
        });
        _row.kvTags = kvTags;
        _rows.push(_row);
      });
      // console.log('_rows', _rows);
      recordsRef.current = _rows;
      setRowData(_rows);

      if (isMultiDimension) {
        const dimensionRows = sortBy(
          filter(jobDetailsQuery.data?.results, (row) => row?.sheetname === 'Dimension'),
          ['rowindex']
        );
        console.log(dimensionRows);
      }

      //processing dimension rows
      const dimensionRows = sortBy(
        filter(jobDetailsQuery.data?.results, (row) => row?.sheetname === 'Dimension'),
        ['rowindex']
      );
      const columns: any = [];
      let rowIndex1Data: any = {};
      let rowIndex2Data: any = [];
      each(dimensionRows, (row) => {
        console.log(JSON.parse(row?.rowdetails));
        const columnRowList = JSON.parse(row?.rowdetails);
        if (columnRowList?.[0]?.value) {
          if (!includes(['Location', 'Start Date', 'End Date', 'Time Period'], columnRowList[0]?.value)) {
            if (columnRowList[0]?.value !== 'Dimensions') {
              columns.push({
                cellClass: 'cell',
                name: columnRowList[0]?.value,
                type: FieldDataTypes.input,
                hide: false,
                isEditable: false,
                isViewable: true,
                label: columnRowList[0]?.value,
                span: 12
              });
              rowIndex1Data[columnRowList[0]?.value] = columnRowList[1]?.value;
            }
          } else {
            rowIndex2Data.push({
              field: columnRowList[0]?.value,
              l1: columnRowList[1]?.value,
              l2: columnRowList[2]?.value
            });
          }
        }
      });
      setDimensionColumnData(columns);
      setDimensionRowData(rowIndex1Data);
      setDimensionColumn2Data([
        {
          cellClass: 'cell',
          name: 'field',
          type: FieldDataTypes.input,
          hide: false,
          isEditable: false,
          isViewable: true,
          label: '',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'l1',
          type: FieldDataTypes.input,
          hide: false,
          isEditable: false,
          isViewable: true,
          label: '',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'l2',
          type: FieldDataTypes.input,
          hide: false,
          isEditable: false,
          isViewable: true,
          label: '',
          span: 12
        }
      ]);
      setDimensionRow2Data(rowIndex2Data);
    }
  }, [isMultiDimension, jobDetailsQuery]);

  const getMetadata = () => {
    const columns: any[] = getBoMMetadata({ isMultiDimension });
    return columns;
  };

  const processCellRenders = () => {
    const cols = map(getMetadata(), (fieldInfo) => {
      const cellParams: any = {};
      switch (fieldInfo.name) {
        case 'Action':
          cellParams.cellRenderer = (record: any) => <Tag color={statusColorMap.INPROGRESS}>{record.data?.Action}</Tag>;
          break;
        case 'createddate':
          cellParams.cellRenderer = (record: any) => convertDateToRenderWithTime(record.data?.createddate);
          break;
        case 'status':
          cellParams.cellRenderer = (record: any) => (
            <Tag color={statusColorMap?.[record.data?.status]}>{record.data?.status}</Tag>
          );
          break;
      }
      return {
        ...cellParams,
        ...fieldInfo,
        field: fieldInfo.name,
        tooltipField: fieldInfo.name,
        headerName: fieldInfo.label
      };
    });
    cols.push({
      headerName: 'actions',
      width: '300px',
      pinned: 'right',
      cellRendererSelector: (record: any) => {
        return {
          component: RowActions,
          params: {
            id: record.data?.id,
            onView: () => router.push(`${jobId}/${record.data?.id}`) /*, 
            onDelete: () => handleJobQuote(params.data), 
            onEdit: () => handleEditQuote(params.data)*/
          }
        };
      }
    });
    return cols;
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handleSearchText = (val: string) => {
    const prevList = recordsRef.current;
    setRowData(() => filter(prevList, (i) => i?.name_s?.toLowerCase()?.includes(val.toLowerCase())));
  };

  const detailCellRenderer: React.FC<{ rowData: any }> = ({ rowData }) => {
    // console.log(rowData);
    return (
      <div className="px-3 h-[300px]">
        <Table
          loading={false}
          table={{
            columnDefs: mapTableColumns({ fields: innerTableCols }),
            rowData: rowData?.dimension
          }}
        />
      </div>
    );
  };

  return (
    <>
      <TableActions
        objectName="dscatalog"
        // onClickFilter={() => setShowFilter(true)}
        onReload={jobDetailsQuery.refetch}
        onSearchValueChange={handleSearchText}
        hiddenDropdown
        leftActions={
          <Button onClick={onBack} type="primary">
            Back to Jobs
          </Button>
        }
      />
      <div>
        {/* <CatalogDSFilter
          show={showFilter}
          onHide={() => setShowFilter(false)}
          allProducts={recordsRef.current}
          setFilteredProducts={setRowData}
        /> */}
        <Tabs
          className="w-[436px] [&_.ant-tabs-nav]:m-0"
          size="small"
          activeKey={currentTab}
          onChange={(key: any) => setCurrentTab(key)}
          items={tabItems}
        />
        {currentTab == 'bom' && (
          <div className="flex-1 h-full">
            <Table
              loading={jobDetailsQuery.isFetching}
              table={{
                detailCellRenderer: detailCellRenderer,
                detailCellRendererParams: (params: any) => ({ rowData: params.data }),
                masterDetail: isMultiDimension,
                columnDefs: mapTableColumns({
                  fields: processCellRenders()
                  // onView:  (id: string) => router.push(`jobs/${id}`)
                }),
                rowData
              }}
              pagination={{
                total: jobDetailsQuery?.data?.totalRecords,
                size: 'small',
                current: pagination.page + 1,
                defaultPageSize: pagination.size,
                onChange: handlePaginationChange
              }}
            />
          </div>
        )}
        {currentTab == 'dimensions' && (
          <Flex className="w-full items-end gap-2 mb-2">
            <div className="flex-1">
              <Text style={{ color: token.colorTextLabel, padding: '16px 0', display: 'inline-block' }}>
                Information
              </Text>
              <DetailRenderer
                items={dimensionColumnData}
                numCols={2}
                objectDetail={dimensionRowData}
                selectionMap={{}}
              />
              <Text style={{ color: token.colorTextLabel, padding: '16px 0', display: 'inline-block' }}>
                Dimensions
              </Text>
              <StyledDiv>
                <Table
                  loading={jobDetailsQuery.isFetching}
                  table={{
                    columnDefs: mapTableColumns({
                      fields: dimensionColumn2Data
                    }),
                    rowData: dimensionRow2Data
                  }}
                />
              </StyledDiv>
            </div>
          </Flex>
        )}
      </div>
    </>
  );
};

export default BomJobDetail;
