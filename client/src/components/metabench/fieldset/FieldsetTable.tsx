'use client';
import React, { useRef } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { GridApi } from 'ag-grid-community';
import { FirstDataRenderedEvent } from 'ag-grid-community';
import { IRowNode } from 'ag-grid-community';
import { Button, Flex } from 'antd';
import { find, isEmpty, map } from 'lodash';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { FieldDataTypes } from '@/constants/app';

type Props = {
  entityType: string;
  existingData?: any;
  rowData?: any;
  selectedRows?: any;
  selectedObjectKey?: string | undefined;
  // eslint-disable-next-line no-unused-vars
  onClickSaveHanlder: (key: string, rows: any) => void;
  modalSelectedRowData: any[];
};

const FieldsetTable: React.FC<Props> = ({
  rowData,
  selectedObjectKey,
  onClickSaveHanlder,
  modalSelectedRowData = []
}) => {
  const gridRef = useRef<GridApi | null>(null);

  return (
    <>
      <Button
        key="addCrmEntityButton"
        size="large"
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => {
          if (selectedObjectKey) {
            onClickSaveHanlder(selectedObjectKey, gridRef.current?.getSelectedRows());
          } else {
            console.error('selectedObjectKey is undefined');
          }
        }}
      >
        Save
      </Button>
      <Flex vertical className="h-full">
        <Table
          table={{
            rowData: map(rowData?.properties, (value, key) => ({
              name: key,
              ...value
            })),
            columnDefs: mapTableColumns({
              fields: [
                {
                  name: 'name',
                  type: FieldDataTypes.text,
                  checkboxSelection: true,
                  headerCheckboxSelection: true,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  minWidth: 210
                },
                {
                  name: 'type',
                  type: FieldDataTypes.text,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  minWidth: 210
                }
              ]
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true,
            onGridReady: (params) => (gridRef.current = params.api),
            onFirstDataRendered: (params: FirstDataRenderedEvent<any>) => {
              params.api.forEachNode((node: IRowNode) => {
                const findItem = find(modalSelectedRowData, (i) => i.name === node.data.name);
                node.setSelected(!isEmpty(findItem));
              });
            }
          }}
        />
      </Flex>
    </>
  );
};

export default FieldsetTable;
