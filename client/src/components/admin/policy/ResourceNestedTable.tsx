import React, { useEffect, useState } from 'react';

import { theme } from 'antd';
import styled from 'styled-components';

import { getNestedResourcesPolicyDetailMetadata } from '@/components/common/metadata/admin';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';

interface RowData {
  condition: string;
  value: string;
}

const ResourceNestedTable: React.FC<any> = ({ data }) => {
  const [rowData, setRowData] = useState<RowData[]>([]);
  const [allFieldsNestedTable, setAllFieldsNestedTable] = useState<any>([]);

  const StyledTable = styled.div`
    .ag-header-row {
      color: #6161ff;
    }

    .ag-row-last {
      border-bottom: none;
    }
  `;

  const { token: themeToken } = theme.useToken();

  useEffect(() => {
    setAllFieldsNestedTable(getNestedResourcesPolicyDetailMetadata());
  }, []);

  useEffect(() => {
    if (data?.conditions) {
      const formattedData = Object.keys(data.conditions).map((key) => ({
        condition: key.charAt(0).toUpperCase() + key.slice(1),
        value: data.conditions?.[key] ?? '--'
      }));
      setRowData(formattedData);
    }
  }, [data]);

  return (
    <div className="mx-4 p-2" style={{ borderInline: `1px solid ${themeToken.colorFillSecondary}` }}>
      <StyledTable>
        <Table
          table={{
            columnDefs: mapTableColumns({
              fields: allFieldsNestedTable
            }),
            rowData: rowData
          }}
        ></Table>
      </StyledTable>
    </div>
  );
};

export default ResourceNestedTable;
