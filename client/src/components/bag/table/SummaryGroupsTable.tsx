import React, { useEffect, useState } from 'react';

import { AgGridReact } from 'ag-grid-react';
import { Flex } from 'antd';
import { each, isEmpty, map } from 'lodash';

import Button from '@/components/custom/Button';
import { useGetSelectOptionsQuery, useUpdateSummaryGroupsMutation } from '@/redux/actions';
import { mapSelectionValue } from '@/utils/selection';

const rowClass = 'row';
const headerClass = 'header-row';
const none = '--None--';

type Props = {
  configId?: string;
  summaryGroupsQuery: any;
  refetchBagData: () => any;
  onCloseModal: () => any;
};

const SummaryGroupTable: React.FC<Props> = ({ configId, summaryGroupsQuery, refetchBagData, onCloseModal }) => {
  const [adjustmentsList, setAdjustmentsList] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [isDirty, setIsDirty] = useState(false);

  const { data: selectionMap } = useGetSelectOptionsQuery({});
  const [updateSummaryGroups] = useUpdateSummaryGroupsMutation();

  useEffect(() => {
    if (!isEmpty(selectionMap)) {
      // Adjustment Value
      if (selectionMap?.summary_group_adjustment_type) {
        const adjustmentTypeMap: any = {};
        adjustmentTypeMap[none] = '';
        each(selectionMap.summary_group_adjustment_type, (item) => {
          adjustmentTypeMap[item.selectValue] = item.displayName;
        });
        setAdjustmentsList(adjustmentTypeMap);
      }
    }
  }, [selectionMap]);

  useEffect(() => {
    if (summaryGroupsQuery?.isSuccess && summaryGroupsQuery?.data?.length) {
      const output = summaryGroupsQuery?.data?.map((item: any) => {
        return {
          ...item,
          productConfigurationId: configId || item?.id
        };
      });
      setRowData(output);
    }
  }, [summaryGroupsQuery, configId]);

  const onSummaryGridReady = (params: any) => {
    params.api.sizeColumnsToFit();
  };

  const extractValues = (mappings: any) => {
    return Object.keys(mappings);
  };

  const discountTypes: string[] = extractValues(adjustmentsList);

  const lookupValue = (mappings: any, key: any) => {
    return mappings[key];
  };

  const lookupKey = (mappings: any, name: any) => {
    const keys = Object.keys(mappings);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (mappings[key] === name) {
        return key;
      }
    }
  };

  const onFinish = async () => {
    const summaryGroups = map(rowData, (eachRow: any) => {
      const adjustmentType = eachRow?.adjustmentType === none ? null : eachRow?.adjustmentType;
      return {
        ...eachRow,
        adjustmentType
      };
    });
    const payload = {
      summaryGroups
    };
    await updateSummaryGroups(payload);
    refetchBagData();
    setIsDirty(false);
    onCloseModal();
  };

  const onCellChange = () => {
    setIsDirty(true);
  };

  return (
    <div>
      <div className="ag-theme-custom">
        <div style={{ height: 165 * summaryGroupsQuery?.data?.length || 500 }}>
          <AgGridReact
            onCellValueChanged={onCellChange}
            defaultColDef={{
              filter: true,
              headerClass: headerClass,
              resizable: true,
              sortable: true
            }}
            editType="fullRow"
            stopEditingWhenCellsLoseFocus={true}
            onGridReady={onSummaryGridReady}
            columnDefs={[
              {
                field: 'sellingFrequency',
                cellRenderer: (params: any) => {
                  return (
                    <>
                      <span className="iconContainer"></span>
                      &nbsp; <b>{mapSelectionValue(selectionMap, params?.value)}</b>
                    </>
                  );
                }
              },
              {
                field: 'adjustmentType',
                editable: true,
                cellEditor: 'agSelectCellEditor',
                cellEditorParams: {
                  values: discountTypes
                },
                valueFormatter: (params) => {
                  return lookupValue(adjustmentsList, params.value);
                },
                valueParser: (params) => {
                  return lookupKey(adjustmentsList, params.newValue);
                }
              },
              {
                field: 'adjustmentValue',
                editable: true
              },
              {
                cellClass: 'cell-quantity',
                editable: false,
                field: 'totalNetPrice',
                headerName: 'Total Net Price'
              },
              {
                cellClass: 'cell-quantity',
                editable: false,
                field: 'adjustedNetPrice',
                headerName: 'Adjusted Net Price'
              },
              {
                cellRenderer: (params: any) => {
                  return mapSelectionValue(selectionMap, params?.value);
                },
                field: 'productType'
              }
            ]}
            rowClass={rowClass}
            rowData={rowData}
            pagination
            paginationPageSize={5}
          />
        </div>
        <Flex justify="flex-end" gap={8} className="mt-4">
          <Button onClick={() => onCloseModal()}>Cancel</Button>
          <Button disabled={!isDirty} onClick={onFinish}>
            Confirm
          </Button>
        </Flex>
      </div>
    </div>
  );
};

export default SummaryGroupTable;
