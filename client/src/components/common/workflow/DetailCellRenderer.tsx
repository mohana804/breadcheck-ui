import React from 'react';

import { Table, theme, Tooltip } from 'antd';
import styled from 'styled-components';

import Card from '@/components/workflow/custom/Card';
import { THEME } from '@/theme';
import { HistoryStatusType } from '@/types/workflow/workflow';
import { calculateDifferenceTime } from '@/utils/commonUtils';

const ActionTable = ({ data }: any) => {
  const { token } = theme.useToken();

  const StyledTable = styled(Table)`
    .ant-table-tbody {
      background-color: ${(props) => props.theme.mode === THEME.LIGHT && 'white !important'};
    }

    .ant-table-thead > tr > th {
      min-width: 150px;
      text-align: center;
    }

    .ant-table-thead > tr > th:nth-child(n + 3) {
      text-align: center;
    }

    .ant-table-tbody > tr > td {
      padding: 8px;
    }

    .success-status {
      color: ${token.colorSuccess};
    }

    .fail-status {
      color: ${token.colorError};
    }
  `;

  const aData = data.details.map((action: any, index: number) => ({
    title: `#${index + 1} ${action.displayName}`,
    dataIndex: action.duration,
    fixed: false,
    width: 150,
    render: () => {
      return (
        <Card bordered={true} className={`action ${action.status.toLowerCase()}`}>
          <Tooltip title={action.note}>
            {calculateDifferenceTime(new Date(action.startTime), new Date(action.endTime))}
            <div hidden={action.status !== HistoryStatusType.FAILED}>Failed</div>
          </Tooltip>
        </Card>
      );
    }
  }));

  return (
    <StyledTable
      tableLayout="fixed"
      style={{ width: data.details.length * 150 }}
      columns={aData}
      dataSource={[data]}
      pagination={false}
      scroll={{ x: 200 }}
    />
  );
};

export default ActionTable;
