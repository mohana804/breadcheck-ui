'use client';
import React, { useEffect, useRef, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { Button, Flex } from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { filter, find, isString, keys, map, some } from 'lodash';
import styled from 'styled-components';

import JobCreateCatalogModal from '@/components/catalog/modal/JobCreateCatalogModal';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { JobStatus } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetAllJobsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSmartQuoteDataByTypeQuery,
  useGetSmartQuoteDetailsByTypeQuery
} from '@/redux/actions';
import { IMetadata } from '@/types/common';

import { getCatalogOntologyProductMetadata, mapRecordTreeData } from './helper';

// eslint-disable-next-line no-unused-vars
const IconButtonStyled = styled(Button)`
  width: 32px !important;
  height: 32px !important;
  padding: 4px 8px !important;
  border-radius: 6px;
  border: ${(props) => props.theme.antd.colorBorderBotChat};
  background: ${(props) => props.theme.antd.colorBackgroundBotChat};
  color: ${(props) => props.theme.antd.colorTextBase};
  padding-inline: revert !important;
`;

type Props = {
  accountId?: string;
  breadcrumb?: ItemType[];
  catalogId?: string;
  jobId: string;
  source?: string;
  datasetName?: string;
  onBack: any;
};

const initialJobDetailState = {
  failureCount: null,
  opportunitynumber_s: null,
  successCount: null,
  totalRecordsCount: null
};

// eslint-disable-next-line no-unused-vars
const dsMap: any = {
  'Catalog DataSet': {
    // apiName: 'catalogdataset_ds',
    apiName: 'catalog',
    ontName: 'CatalogOntology'
  },
  'NSC DataSet': {
    apiName: 'nscdataset_ds',
    ontName: 'NSC'
  }
};

interface QuoteRecord {
  [key: string]: any;
  parentId?: string;
  submissionId?: string;
  recordStatus?: string;
  status?: string;
}

interface RecordObjectsQuery2Data {
  results?: Array<{
    status: string | undefined;
    recordstatus: string | undefined;
    id: string;
    submissionid: string;
    rowindex?: number;
    rowdetails: any; // Could be array or object
  }>;
  totalRecords?: number;
}

// for catalog
// const dsAPIName = 'catalogdataset_ds';
// const ontologyName = 'CatalogOntology';

// for nsc
// const dsAPIName = 'nscdataset_ds';
// const ontologyName = 'NSC';

const CatalogJobDetail: React.FC<Props> = ({
  accountId,
  breadcrumb,
  catalogId,
  jobId,
  source,
  datasetName,
  onBack
}) => {
  const recordsRef = useRef<any[]>([]);
  const gridApiRef = useRef<GridApi | null>(null);
  // eslint-disable-next-line no-unused-vars
  const { bagData, setConfigedLineItem } = useCatalog();

  const [rowData, setRowData] = useState<any>();
  const [jobData, setJobData] = useState(initialJobDetailState);
  //const [showFilter, setShowFilter] = useState(true);
  const [pagination, setPagination] = useState({ page: 0, size: 20 });
  const [openedModal, setOpenedModal] = useState<'cfe-group' | 'cfe-creation' | 'create-catalog'>();
  const [disableButton, setDisableButton] = useState(false);

  const dsAPIName = 'catalog';
  const ontologyName = 'CatalogOntology';

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: ontologyName,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const allJobsQuery = useGetAllJobsQuery({
    pathName: ApiPathNames.Metabench.jobs_all,
    payload: {
      dataset: 'Catalog DataSet',
      page: pagination.page,
      size: pagination.size
    }
  });

  const recordDetailQuery = useGetSmartQuoteDetailsByTypeQuery({
    body: { submittedfileid: jobId },
    type: dsAPIName
  });

  const recordObjectsQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { submittedfileid: jobId },
      limit: pagination.size,
      offset: pagination.page,
      type: dsAPIName
    },
    { skip: datasetName !== 'Catalog DataSet' }
  );

  const recordObjectsQuery2 = useGetAllJobsQuery(
    {
      pathName: `standard/bomupload?offset=${pagination.page}&limit=${pagination.size}`,
      payload: { submissionid: jobId }
    },
    { skip: source === 'Catalog DataSet' }
  );

  console.log(recordObjectsQuery2, 'recordObjectsQuery2');

  useEffect(() => {
    if (allJobsQuery?.isSuccess) {
      const foundJob = find(allJobsQuery?.data?.results, (e) => e?.id === jobId);
      setDisableButton(foundJob && foundJob.status !== JobStatus.DATASET_LOADED);
    }
  }, [allJobsQuery, jobId]);

  useEffect(() => {
    if (recordObjectsQuery.isSuccess) {
      // convert number type string value to number type -> aggFunc - sum only work when value is a number
      let records = map(recordObjectsQuery.data?.results || [], (r) => {
        let updatedRecord = { ...r };
        for (let key in updatedRecord) {
          if (!isNaN(updatedRecord[key]) && !!updatedRecord[key]) {
            updatedRecord[key] = Number(updatedRecord[key]);
          }
        }
        return updatedRecord;
      });
      console.log(records);
      records = mapRecordTreeData(records);
      recordsRef.current = records;
      if (!rowData) setRowData(records);
      else gridApiRef.current?.setRowData(records);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordObjectsQuery]);

  useEffect(() => {
    if (recordDetailQuery.isSuccess) {
      setJobData(recordDetailQuery.data?.results?.[0]);
    }
  }, [recordDetailQuery]);

  // useEffect to handle recordObjectsQuery2 data for both quote and bom
  useEffect(() => {
    console.log('useEffect triggered:', {
      isSuccess: recordObjectsQuery2.isSuccess,
      datasetName,
      data: recordObjectsQuery2.data
    });

    if (
      recordObjectsQuery2.isSuccess &&
      (datasetName?.toLowerCase() === 'quote' || datasetName?.toLowerCase() === 'bom')
    ) {
      const data = recordObjectsQuery2.data as RecordObjectsQuery2Data;
      console.log('Raw API data:', data);

      // Sort records by rowIndex
      const sortedResults = [...(data?.results || [])].sort((a, b) => (a.rowindex || 0) - (b.rowindex || 0));
      console.log(
        'Sorted results by rowIndex:',
        sortedResults.map((r) => ({ id: r.id, rowindex: r.rowindex }))
      );

      if (datasetName?.toLowerCase() === 'quote') {
        // Handle Quote data (vertical grid with dimension values)
        const verticalData: QuoteRecord[] = [];

        // Collect all field names and their values across all records
        const fieldDataMap: { [fieldName: string]: string[] } = {};

        sortedResults.forEach((record) => {
          if (record.rowdetails && typeof record.rowdetails === 'string') {
            try {
              const parsedRowDetails = JSON.parse(record.rowdetails);
              console.log('Parsed rowdetails for record:', record.id, 'rowIndex:', record.rowindex, parsedRowDetails);

              if (Array.isArray(parsedRowDetails) && parsedRowDetails.length > 0) {
                // Look for the field name (headerName: "A")
                const fieldDetail = parsedRowDetails.find((d: any) => d.headerName === 'A');
                if (fieldDetail && fieldDetail.value) {
                  const fieldName = fieldDetail.value;

                  if (!fieldDataMap[fieldName]) {
                    fieldDataMap[fieldName] = [];
                  }

                  // Collect all values from headerName B, C, D, E, etc.
                  const valueDetails = parsedRowDetails.filter((d: any) => d.headerName !== 'A');
                  valueDetails.forEach((valueDetail: any) => {
                    if (valueDetail.value) {
                      fieldDataMap[fieldName].push(valueDetail.value);
                    }
                  });

                  console.log(`Quote field mapping: ${fieldName} = [${fieldDataMap[fieldName].join(', ')}]`);
                }
              }
            } catch (e) {
              console.log('Failed to parse rowdetails JSON:', e);
            }
          }
        });

        console.log('Complete field data map:', fieldDataMap);

        // Define dimension fields that should show multiple values
        const dimensionFields = ['Time Period', 'Start Date', 'End Date', 'Location'];

        // Convert to vertical grid format
        const fieldOrder = [
          'Name',
          'Serial Number',
          'Account',
          'Currency ISO',
          'Price List',
          'Quote Start Date',
          'Quote End Date',
          'Expiration Date',
          'Is Active',
          'Multi Dimension',
          'Price Profile',
          'Cost Profile',
          'Dimensions',
          'Time Period',
          'Start Date',
          'End Date',
          'Location'
        ];

        fieldOrder.forEach((fieldName) => {
          const rowObject: QuoteRecord = {
            field: fieldName,
            parentId: 'vertical',
            submissionId: jobId
          };

          if (fieldDataMap[fieldName]) {
            if (dimensionFields.includes(fieldName)) {
              // For dimension fields, show multiple values as separate columns
              fieldDataMap[fieldName].forEach((value, index) => {
                rowObject[`value_${index}`] = value;
              });
            } else {
              // For regular fields, show only the first/primary value
              rowObject['value'] = fieldDataMap[fieldName][0] || '';
            }
          } else {
            // Add empty value for fields that don't have data
            rowObject['value'] = '';
          }

          verticalData.push(rowObject);
        });

        console.log('Final vertical quote data:', verticalData);
        recordsRef.current = verticalData;
        setRowData(verticalData);
      } else if (datasetName?.toLowerCase() === 'bom') {
        // Handle BOM data (traditional horizontal table)
        const bomTableData: QuoteRecord[] = [];

        // First, collect all unique dimension combinations for column headers
        const dimensionHeaders = new Set<string>();

        sortedResults.forEach((record) => {
          if (record.rowdetails && typeof record.rowdetails === 'string') {
            try {
              const parsedRowDetails = JSON.parse(record.rowdetails);

              if (Array.isArray(parsedRowDetails)) {
                // Look for dimension data
                const dimensionDetail = parsedRowDetails.find((d: any) => d.headerName === 'dimension');
                if (dimensionDetail && dimensionDetail.value) {
                  try {
                    const dimensionData = JSON.parse(dimensionDetail.value);
                    if (Array.isArray(dimensionData)) {
                      dimensionData.forEach((dim: any) => {
                        if (dim.headerName) {
                          try {
                            const headerObj = JSON.parse(dim.headerName);
                            const dimensionKey = `${headerObj.location}_${headerObj.time}`;
                            dimensionHeaders.add(dimensionKey);
                          } catch (e) {
                            console.log('Failed to parse dimension header:', e);
                          }
                        }
                      });
                    }
                  } catch (e) {
                    console.log('Failed to parse dimension value:', e);
                  }
                }
              }
            } catch (e) {
              console.log('Failed to parse BOM rowdetails JSON:', e);
            }
          }
        });

        console.log('Dimension headers found:', Array.from(dimensionHeaders));

        // Process each record to create table rows
        sortedResults.forEach((record) => {
          if (record.rowdetails && typeof record.rowdetails === 'string') {
            try {
              const parsedRowDetails = JSON.parse(record.rowdetails);
              console.log('Parsed BOM rowdetails for record:', record.id, parsedRowDetails);

              if (Array.isArray(parsedRowDetails) && parsedRowDetails.length > 0) {
                const rowObject: QuoteRecord = {
                  parentId: record.id,
                  submissionId: record.submissionid,
                  rowIndex: record.rowindex,
                  recordStatus: record?.recordstatus,
                  status: record?.status
                };

                // Map basic fields
                parsedRowDetails.forEach((detail: any) => {
                  if (detail.headerName && detail.value && detail.headerName !== 'dimension') {
                    rowObject[detail.headerName] = detail.value;
                  }
                });

                // Handle dimension data
                const dimensionDetail = parsedRowDetails.find((d: any) => d.headerName === 'dimension');
                if (dimensionDetail && dimensionDetail.value) {
                  try {
                    const dimensionData = JSON.parse(dimensionDetail.value);
                    if (Array.isArray(dimensionData)) {
                      dimensionData.forEach((dim: any) => {
                        if (dim.headerName && dim.value) {
                          try {
                            const headerObj = JSON.parse(dim.headerName);
                            const dimensionKey = `${headerObj.location}_${headerObj.time}`;
                            rowObject[dimensionKey] = dim.value;
                          } catch (e) {
                            console.log('Failed to parse dimension header:', e);
                          }
                        }
                      });
                    }
                  } catch (e) {
                    console.log('Failed to parse dimension value:', e);
                  }
                }

                console.log('BOM row object:', rowObject);
                bomTableData.push(rowObject);
              }
            } catch (e) {
              console.log('Failed to parse BOM rowdetails JSON:', e);
            }
          }
        });

        console.log('Final BOM table data:', bomTableData);
        recordsRef.current = bomTableData;
        setRowData(bomTableData);
      }
    }
  }, [recordObjectsQuery2, datasetName, jobId]);

  // Function to generate vertical quote table column definitions
  const getVerticalQuoteColumnDefs = (data: QuoteRecord[]): any[] => {
    console.log('Generating vertical quote columns for data:', data);

    if (!data || data.length === 0) {
      console.log('No quote data available for column generation');
      return [];
    }

    // Get all unique value columns from the data
    const allValueColumns = new Set<string>();
    data.forEach((record: QuoteRecord) => {
      Object.keys(record).forEach((key: string) => {
        if (key.startsWith('value_') || key === 'value') {
          allValueColumns.add(key);
        }
      });
    });

    console.log('All value columns found:', Array.from(allValueColumns));

    // Create column definitions
    const columns: any[] = [
      {
        headerName: '',
        field: 'field',
        flex: 1,
        sortable: false,
        filter: false,
        resizable: true,
        cellStyle: () => ({ fontWeight: 'bold', backgroundColor: '#f5f5f5' }),
        pinned: 'left'
      }
    ];

    // Sort value columns to ensure proper order (value, value_0, value_1, etc.)
    const sortedValueColumns = Array.from(allValueColumns).sort((a, b) => {
      if (a === 'value') return -1; // 'value' comes first
      if (b === 'value') return 1;

      const aNum = parseInt(a.replace('value_', '')) || 0;
      const bNum = parseInt(b.replace('value_', '')) || 0;
      return aNum - bNum;
    });

    // Add columns for each value column
    sortedValueColumns.forEach((valueCol: string) => {
      const headerName = valueCol === 'value' ? '' : ''; // Remove numbered headers

      columns.push({
        headerName: headerName,
        field: valueCol,
        flex: 1,
        sortable: false,
        filter: false,
        resizable: true,
        cellRenderer: (params: { value: any }): string => {
          if (params.value === null || params.value === undefined || params.value === '') {
            return '';
          }

          // Handle boolean values
          if (params.value === 'true' || params.value === 'false') {
            return params.value === 'true' ? 'Yes' : 'No';
          }

          // Handle date values
          if (typeof params.value === 'string' && /^\d{2}-\d{2}-\d{4}$/.test(params.value)) {
            try {
              const [month, day, year] = params.value.split('-');
              return new Date(parseInt(year), parseInt(month) - 1, parseInt(day)).toLocaleDateString();
            } catch (e) {
              return params.value;
            }
          }

          return String(params.value);
        }
      });
    });

    console.log('Generated vertical quote columns:', columns);
    return columns;
  };

  // Function to generate BOM table column definitions
  const getBomColumnDefs = (data: QuoteRecord[]): any[] => {
    console.log('Generating BOM columns for data:', data);

    if (!data || data.length === 0) {
      console.log('No BOM data available for column generation');
      return [];
    }

    // Get all unique field names from the data
    const allFields = new Set<string>();
    data.forEach((record: QuoteRecord) => {
      Object.keys(record).forEach((key: string) => {
        if (!['parentId', 'submissionId', 'rowIndex', 'recordStatus', 'status'].includes(key)) {
          allFields.add(key);
        }
      });
    });

    console.log('All BOM fields found:', Array.from(allFields));

    // Separate basic fields from dimension fields
    const basicFields: string[] = [];
    const dimensionFields: string[] = [];

    Array.from(allFields).forEach((field) => {
      if (field.includes('_') && (field.includes('Core') || field.includes('Edge'))) {
        dimensionFields.push(field);
      } else {
        basicFields.push(field);
      }
    });

    console.log('Basic fields:', basicFields);
    console.log('Dimension fields:', dimensionFields);

    // Create column definitions
    const columns: any[] = [];

    // Define the order for common fields
    const fieldOrder = ['Action', 'CFE Code', 'Proposed Price', 'Quantity'];

    // Add ordered basic columns first
    fieldOrder.forEach((fieldName) => {
      if (basicFields.includes(fieldName)) {
        let width = 100;
        let pinned = undefined;

        // Set specific widths and pinning for certain fields
        if (fieldName === 'Action') {
          width = 100;
          pinned = 'left';
        } else if (fieldName === 'CFE Code') {
          width = 150;
          pinned = 'left';
        } else if (fieldName === 'Proposed Price') {
          width = 130;
        } else if (fieldName === 'Quantity') {
          width = 100;
        }

        columns.push({
          headerName: fieldName,
          field: fieldName,
          width: width,
          sortable: true,
          filter: true,
          resizable: true,
          pinned: pinned,
          headerClass: 'ag-header-cell-bold',
          cellStyle: fieldName === 'Quantity' ? { textAlign: 'center' } : undefined
        });
      }
    });

    // Add any remaining basic fields not in the predefined order
    basicFields.forEach((fieldName) => {
      if (!fieldOrder.includes(fieldName)) {
        columns.push({
          headerName: fieldName,
          field: fieldName,
          width: 120,
          sortable: true,
          filter: true,
          resizable: true,
          headerClass: 'ag-header-cell-bold'
        });
      }
    });

    // Sort dimension fields by time and location
    const sortedDimensionFields = dimensionFields.sort((a, b) => {
      const [aLocation, aTime] = a.split('_');
      const [bLocation, bTime] = b.split('_');

      // First sort by time, then by location
      if (aTime !== bTime) {
        return aTime.localeCompare(bTime);
      }
      return aLocation.localeCompare(bLocation);
    });

    // Group dimension columns by time (only if dimension fields exist)
    if (sortedDimensionFields.length > 0) {
      const dimensionGroups: { [time: string]: any[] } = {};
      sortedDimensionFields.forEach((field) => {
        const [location, time] = field.split('_');
        if (!dimensionGroups[time]) {
          dimensionGroups[time] = [];
        }

        dimensionGroups[time].push({
          headerName: location.replace(' ', ' '), // Clean up location name
          field: field,
          width: 80,
          sortable: true,
          filter: true,
          resizable: true,
          headerClass: 'ag-header-cell-center',
          cellStyle: { textAlign: 'center' },
          cellRenderer: (params: { value: any }): string => {
            return params.value || '0';
          }
        });
      });

      // Add dimensions column group
      const dimensionChildren: any[] = [];
      Object.keys(dimensionGroups)
        .sort()
        .forEach((time) => {
          dimensionChildren.push({
            headerName: time,
            headerClass: 'ag-header-group-cell-year',
            children: dimensionGroups[time]
          });
        });

      columns.push({
        headerName: 'Dimensions',
        headerClass: 'ag-header-group-cell-bold',
        children: dimensionChildren
      });
    }

    // Add ProductType column at the end if it exists
    if (basicFields.includes('ProductType')) {
      columns.push({
        headerName: 'ProductType',
        field: 'ProductType',
        width: 120,
        sortable: true,
        filter: true,
        resizable: true,
        headerClass: 'ag-header-cell-bold'
      });
    }

    console.log('Generated BOM columns with all fields:', columns);
    return columns;
  };
  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handleSearchText = (val: string) => {
    const prevList = recordsRef.current;
    gridApiRef.current?.setRowData(
      filter(prevList, (i) =>
        some(keys(i), (key) => isString(i[key]) && i[key]?.toLowerCase().includes(val.toLowerCase()))
      )
    );
  };
  // console.log({ source });

  return (
    <CommonPageLayout
      headingProps={{
        entityName: EntityNames.Common.pos,
        title: jobData?.opportunitynumber_s ?? 'Job Records',
        onBack,
        breadcrumb,
        buttons: [
          [
            <Button
              disabled={disableButton}
              key="create-catalog-button"
              type="primary"
              size="large"
              onClick={() => setOpenedModal('create-catalog')}
            >
              Create Catalog
            </Button>
          ]
        ]
      }}
    >
      <Flex className="h-full gap-2">
        {/* <ProductFilterSidebar
          show={showFilter}
          onHide={() => setShowFilter(false)}
          allProducts={recordsRef.current}
          sectionsFields={[
            'classificationl1_s',
            'classificationl2_s',
            // 'elementtype_s',
            'parent_s',
            'offertag_s',
            'tagforbilling_s',
            'testl2classfortest_s'
          ]}
          setFilteredProducts={setRowData}
        /> */}
        <div className="flex-1 h-full">
          {datasetName === 'Catalog DataSet' && (
            <Table
              loading={recordObjectsQuery.isFetching}
              table={{
                rowData: rowData,
                treeData: true,
                getDataPath: (data: any) => data.tree,
                autoGroupColumnDef: {
                  headerName: 'Description',
                  field: 'description_s'
                },
                columnDefs: mapTableColumns({
                  fields: getCatalogOntologyProductMetadata(entityDefQuery?.data).filter(
                    (f: IMetadata) => f.name !== 'description_s'
                  )
                }),
                rowSelection: 'multiple',
                groupSelectsChildren: true,
                rowMultiSelectWithClick: true,
                suppressRowClickSelection: true,
                onGridReady: (e) => (gridApiRef.current = e.api),
                onFirstDataRendered: (e) => e.api.setRowData(recordsRef.current)
              }}
              pagination={{
                total: recordObjectsQuery?.data?.totalRecords,
                size: 'small',
                current: pagination.page + 1,
                defaultPageSize: pagination.size,
                onChange: handlePaginationChange
              }}
              tableActionsProps={{
                hiddenDropdown: true,
                objectName: 'prodds',
                onReload: recordObjectsQuery.refetch,
                // onClickFilter: () => setShowFilter(true),
                onSearchValueChange: handleSearchText
              }}
            />
          )}
          {datasetName?.toLowerCase() === 'quote' && (
            <div>
              <Table
                loading={recordObjectsQuery2.isFetching}
                table={{
                  rowData: rowData,
                  columnDefs: getVerticalQuoteColumnDefs(rowData || []),
                  rowSelection: 'single',
                  rowMultiSelectWithClick: false,
                  suppressRowClickSelection: true,
                  onGridReady: (e: { api: GridApi }) => {
                    gridApiRef.current = e.api;
                  },
                  onFirstDataRendered: (e: { api: GridApi }) => {
                    e.api.setRowData(recordsRef.current);
                    e.api.sizeColumnsToFit();
                  },
                  defaultColDef: {
                    sortable: false,
                    filter: false,
                    resizable: true,
                    minWidth: 120
                  },
                  suppressNoRowsOverlay: false,
                  noRowsOverlayComponent: () => 'No data available',
                  onGridSizeChanged: (e: { api: GridApi }) => {
                    e.api.sizeColumnsToFit();
                  },
                  suppressCellFocus: true,
                  rowHeight: 40
                }}
              />
            </div>
          )}
          {datasetName?.toLowerCase() === 'bom' && (
            <div>
              <Table
                loading={recordObjectsQuery2.isFetching}
                table={{
                  rowData: rowData,
                  columnDefs: getBomColumnDefs(rowData || []),
                  rowSelection: 'multiple',
                  rowMultiSelectWithClick: true,
                  suppressRowClickSelection: true,
                  onGridReady: (e: { api: GridApi }) => {
                    gridApiRef.current = e.api;
                  },
                  onFirstDataRendered: (e: { api: GridApi }) => {
                    e.api.setRowData(recordsRef.current);
                    e.api.sizeColumnsToFit();
                  },
                  defaultColDef: {
                    sortable: true,
                    filter: true,
                    resizable: true,
                    minWidth: 80
                  },
                  suppressNoRowsOverlay: false,
                  noRowsOverlayComponent: () => 'No BOM data available',
                  onGridSizeChanged: (e: { api: GridApi }) => {
                    e.api.sizeColumnsToFit();
                  },
                  // Add header styling
                  headerHeight: 60,
                  groupHeaderHeight: 40,
                  // Improve header appearance
                  suppressMenuHide: true,
                  suppressColumnVirtualisation: false
                }}
                pagination={{
                  total: recordsRef.current?.length || 0,
                  size: 'small' as const,
                  current: pagination.page + 1,
                  defaultPageSize: pagination.size,
                  onChange: handlePaginationChange
                }}
                tableActionsProps={{
                  hiddenDropdown: true,
                  objectName: 'bom',
                  onReload: recordObjectsQuery2.refetch,
                  onSearchValueChange: handleSearchText
                }}
              />
            </div>
          )}
        </div>
      </Flex>
      {openedModal == 'create-catalog' && (
        <JobCreateCatalogModal
          accountId={accountId}
          catalogId={catalogId}
          jobId={jobId}
          source={source}
          open={openedModal == 'create-catalog'}
          onCancel={() => setOpenedModal(undefined)}
        />
      )}
    </CommonPageLayout>
  );
};

export default CatalogJobDetail;
