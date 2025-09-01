import React, { useState } from 'react';

import { Column } from '@ant-design/plots';
import { Modal } from 'antd';

const ReportModal = ({ showReport, handleCloseModal }: any) => {
  const [selectedData, setSelectedData] = useState<any>(null);

  const data = [
    { name: 'No of offer created', value: 120 },
    { name: 'No of offer based on life cycle', value: 95 },
    { name: 'No of offer converted per month', value: 75 },
    { name: 'Total amount of offer converted per month', value: 150 },
    { name: 'Total Number of offer created per account', value: 130 },
    { name: 'Total value of offer converted per account', value: 110 }
  ];

  const config = {
    data,
    xField: 'name',
    yField: 'value',
    colorField: 'name',
    columnWidthRatio: 0.6,
    label: false,
    axis: {
      x: {
        label: false
      }
    },
    interactions: [{ type: 'element-active' }],
    onReady: (plot: any) => {
      plot.chart.on('element:dblclick', (event: any) => {
        const clickedData = event.data?.data;
        if (clickedData) {
          setSelectedData(clickedData);
        }
      });
    }
  };

  return (
    <>
      {showReport && (
        <Modal width="90%" open title={'Report'} onCancel={handleCloseModal} footer={null}>
          <Column {...config} />
        </Modal>
      )}

      {selectedData && (
        <Modal width="50%" open title={'Detail'} onCancel={() => setSelectedData(null)} footer={null}>
          <p>
            <strong>Name:</strong> {selectedData.name}
          </p>
          <p>
            <strong>Value:</strong> {selectedData.value}
          </p>
        </Modal>
      )}
    </>
  );
};

export default ReportModal;
