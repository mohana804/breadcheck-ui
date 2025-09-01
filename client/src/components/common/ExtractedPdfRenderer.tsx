import React, { useEffect, useState } from 'react';

import { Col, Row } from 'antd';
import { isEmpty, map, startCase } from 'lodash';

import { ParsedPdfType } from '@/types/qPilot';

import Table from '../custom/Table';
import { Text, Title } from '../custom/Typography';

type Props = {
  parsedPdf: ParsedPdfType;
  dataTable?: any;
  setDataTable?: (newData: any) => void; // eslint-disable-line
};

const ExtractedPdfRenderer: React.FC<Props> = ({ dataTable, parsedPdf, setDataTable }) => {
  const [rowData, setRowData] = useState<any[]>([]);

  const formatTablePayload = (data: any[]) => {
    if (!data || data.length === 0) return { headers: [], rows: [] };

    const headers = Object.keys(data[0]);
    const rows = data.map((item) => headers.map((header) => item[header] || ''));

    return { headers, rows };
  };

  useEffect(() => {
    if (isEmpty(dataTable)) {
      const formattedData = parsedPdf?.table?.rows?.map((row) =>
        Object.fromEntries(parsedPdf?.table?.headers.map((header, index) => [header, row[index] || '']))
      );
      setRowData(formattedData);
      setDataTable?.({ ...formatTablePayload(formattedData), orthers: parsedPdf?.table?.others });
    } else {
      const formattedData = dataTable?.rows?.map((row: any) =>
        Object.fromEntries(dataTable?.headers.map((header: any, index: number) => [header, row[index] || '']))
      );
      setRowData(formattedData);
    }
    // eslint-disable-next-line
  }, [parsedPdf, dataTable]);

  const handleCellValueChange = (params: any) => {
    const updatedData = [...rowData];
    updatedData[params.node.rowIndex] = {
      ...updatedData[params.node.rowIndex],
      [params.colDef.field]: params.newValue
    };
    setRowData(updatedData);
    setDataTable?.({ ...formatTablePayload(updatedData), orthers: parsedPdf?.table?.others });
  };

  return (
    <>
      <Title className="mb-2">Vendor: {parsedPdf?.vendor}</Title>
      <div className="ag-theme-alpine mb-3" style={{ height: 400, width: '100%' }}>
        <Table
          table={{
            columnDefs: map(parsedPdf?.table?.headers, (h) => ({ field: h, editable: true })),
            rowData: rowData,
            onCellValueChanged: handleCellValueChange,
            suppressRowHoverHighlight: true,
            defaultColDef: { flex: 0 }
          }}
        />
      </div>

      <Title className="mb-2">Other Information</Title>
      {map(parsedPdf?.table?.others, (val, name) => (
        <Row key={name}>
          <Col span={10} className="border border-solid border-neutral-400 p-2 bg-neutral-300">
            <Text strong>{startCase(name)}</Text>
          </Col>
          <Col span={14} className="border border-solid border-neutral-400 p-2">
            <Text>{val || 'No value'}</Text>
          </Col>
        </Row>
      ))}
    </>
  );
};

export default ExtractedPdfRenderer;
