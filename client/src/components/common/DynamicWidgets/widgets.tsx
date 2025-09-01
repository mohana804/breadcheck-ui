import React from 'react';

import { Bar, Pie, Line } from '@ant-design/charts';
import { Card, Flex, Tag } from 'antd';
import { styled } from 'styled-components';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Text, Title } from '@/components/custom/Typography';

const StyledCard = styled(Card)`
  background-color: ${(props) => props.theme.antd.colorBackground} !important;
  box-shadow: ${(props) => `0px 10px 20px 0px ${props.theme.antd.colorBoxShadow}`};
`;

const StyledActivityCard = styled(Card)`
  background-color: ${(props) => props.theme.antd.colorBackground} !important;
  box-shadow: ${(props) => `0px 10px 20px 0px ${props.theme.antd.colorBoxShadow}`};
  border-radius: 12px;

  .ant-card-body {
    width: 100%;
  }
`;

const StyledCardTimeSeries = styled(Card)<{ $background: string }>`
  background-color: ${(props) => props.$background || props.theme.antd.colorPrimaryHover} !important;
  box-shadow: ${(props) => `0px 10px 20px 0px ${props.theme.antd.colorBoxShadow}`};

  .ant-card-body {
    height: 120px;
  }
`;

const StyledContent = styled.div`
  padding: 16px;
  border-radius: 8px;
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
`;

const tableMetadata = [
  {
    name: 'quoteId',
    label: 'Quote ID',
    isViewable: true,
    isEditable: false,
    type: 'text',
    minWidth: 120,
    flex: 1,
    cellClass: 'font-bold'
  },
  {
    name: 'customerName',
    label: 'Customer Name',
    isViewable: true,
    isEditable: false,
    type: 'text',
    minWidth: 200,
    flex: 1
  },
  {
    name: 'amount',
    label: 'Amount',
    isViewable: true,
    isEditable: false,
    type: 'currency',
    minWidth: 150,
    flex: 1
  },
  {
    name: 'status',
    label: 'Status',
    isViewable: true,
    isEditable: false,
    type: 'text',
    minWidth: 120,
    flex: 1
  },
  {
    name: 'createdDate',
    label: 'Created Date',
    isViewable: true,
    isEditable: false,
    type: 'date',
    minWidth: 150,
    flex: 1
  }
];

const sampleTableData = [
  {
    key: '1',
    quoteId: 'QT-001',
    customerName: 'John Doe',
    amount: 5000,
    status: 'Pending',
    createdDate: new Date(2024, 2, 20)
  },
  {
    key: '2',
    quoteId: 'QT-002',
    customerName: 'Jane Smith',
    amount: 7500,
    status: 'Approved',
    createdDate: new Date(2024, 2, 19)
  },
  {
    key: '3',
    quoteId: 'QT-003',
    customerName: 'Mike Johnson',
    amount: 3200,
    status: 'Rejected',
    createdDate: new Date(2024, 2, 18)
  },
  {
    key: '4',
    quoteId: 'QT-004',
    customerName: 'Sarah Wilson',
    amount: 8900,
    status: 'Pending',
    createdDate: new Date(2024, 2, 17)
  },
  {
    key: '5',
    quoteId: 'QT-005',
    customerName: 'David Brown',
    amount: 4500,
    status: 'Approved',
    createdDate: new Date(2024, 2, 16)
  }
];

interface WidgetContentProps {
  type: string;
  token: any;
  data: {
    id: string;
    title?: string;
    description?: string;
    visibility?: string;
    color?: string;
    data?: any;
    [key: string]: any; // Allow any additional data from API
  };
  extra?: React.ReactNode;
}

export const renderWidgetContent = ({ type, data, token, extra }: WidgetContentProps) => {
  let content = null;

  switch (type) {
    case 'last7Days':
      content = (
        <Flex vertical gap={8}>
          <Text style={{ color: token.colorPrimary }}>Last 7 Days</Text>
          <Text style={{ color: token.colorTextDescription }}>Expiry Date</Text>
          <Tag color="success" className="w-fit">
            Status
          </Tag>
          <Text>Signatory</Text>
        </Flex>
      );
      break;
    case 'filteredTableWidget':
      content = (
        <Table
          table={{
            rowData: sampleTableData,
            columnDefs: mapTableColumns({ fields: tableMetadata }),
            suppressRowClickSelection: true,
            domLayout: 'autoHeight',
            headerHeight: 48,
            rowHeight: 48,
            defaultColDef: {
              sortable: true,
              filter: true
            }
          }}
        />
      );
      break;
    case 'barChart':
      content = (
        <Bar
          data={[
            { type: 'Category A', value: 30 },
            { type: 'Category B', value: 50 },
            { type: 'Category C', value: 20 }
          ]}
          angleField="value"
          colorField="type"
          radius={0.8}
          interactions={[
            {
              type: 'bar-active'
            }
          ]}
        />
      );
      break;
    case 'pieChart':
      content = (
        <Pie
          data={[
            { type: 'Category A', value: 30 },
            { type: 'Category B', value: 50 },
            { type: 'Category C', value: 20 }
          ]}
          angleField="value"
          colorField="type"
          radius={0.8}
          innerRadius={0.4}
          interactions={[
            {
              type: 'pie-active'
            }
          ]}
          label={{
            text: 'value',
            style: {
              fontWeight: 'bold'
            }
          }}
          legend={{
            color: {
              title: false,
              position: 'right',
              rowPadding: 5
            }
          }}
          annotations={[
            {
              type: 'text',
              style: {
                text: '100',
                x: '50%',
                y: '50%',
                textAlign: 'center',
                fontSize: 40
              }
            }
          ]}
        />
      );
      break;
    case 'timeSeriesChart':
      content = (
        <Flex gap={16} wrap="wrap">
          {[
            { title: 'Total Quotes', value: 799, color: '#52C41A', cardColor: '#D9F7BE' },
            { title: 'Expired Quotes', value: 35, color: '#FF3D57', cardColor: '#FFC3CB' },
            { title: 'Approved Quotes', value: 30, color: '#6161FF', cardColor: '#D9D9FF' },
            { title: 'Total Value', value: '12.1M', cardColor: '#FFEFB0', hideChart: true }
          ].map((card: any, index: number) => (
            <StyledCardTimeSeries
              key={index}
              $background={card.cardColor}
              style={{
                flex: 1,
                minWidth: 200,
                height: '120px'
              }}
            >
              <Flex align="center" justify={card.hideChart ? 'center' : 'left'} className="h-full">
                <Flex vertical gap={8}>
                  <Text level={1} className="truncate">
                    {card.title}
                  </Text>
                  <Text level={4} className="text-bold">
                    {card.value}
                  </Text>
                </Flex>
                {!card.hideChart && (
                  <Line
                    data={[
                      { date: '2024-01-01', value: 750 },
                      { date: '2024-01-05', value: 760 },
                      { date: '2024-01-10', value: 780 },
                      { date: '2024-01-15', value: 770 },
                      { date: '2024-01-20', value: 790 },
                      { date: '2024-01-25', value: 780 },
                      { date: '2024-02-01', value: 800 },
                      { date: '2024-02-05', value: 810 },
                      { date: '2024-02-10', value: 805 },
                      { date: '2024-02-15', value: 820 },
                      { date: '2024-02-20', value: 815 },
                      { date: '2024-02-25', value: 800 },
                      { date: '2024-03-01', value: 810 },
                      { date: '2024-03-05', value: 805 },
                      { date: '2024-03-10', value: 790 },
                      { date: '2024-03-15', value: 800 },
                      { date: '2024-03-20', value: 795 },
                      { date: '2024-03-25', value: 780 },
                      { date: '2024-04-01', value: 785 },
                      { date: '2024-04-05', value: 770 },
                      { date: '2024-04-10', value: 775 },
                      { date: '2024-04-15', value: 760 },
                      { date: '2024-04-20', value: 765 },
                      { date: '2024-04-25', value: 750 },
                      { date: '2024-05-01', value: 755 },
                      { date: '2024-05-05', value: 740 },
                      { date: '2024-05-10', value: 745 },
                      { date: '2024-05-15', value: 730 },
                      { date: '2024-05-20', value: 735 },
                      { date: '2024-05-25', value: 750 }
                    ]}
                    xField="date"
                    yField="value"
                    style={{ width: '100%', height: '100%' }}
                    line={{
                      style: {
                        stroke: card.color || '#6161ff',
                        strokeWidth: 2
                      }
                    }}
                    axis={false}
                  />
                )}
              </Flex>
            </StyledCardTimeSeries>
          ))}
        </Flex>
      );
      break;
    case 'tableGrid':
      content = (
        <Table
          table={{
            rowData: sampleTableData,
            columnDefs: mapTableColumns({ fields: tableMetadata }),
            suppressRowClickSelection: true,
            domLayout: 'autoHeight',
            headerHeight: 48,
            rowHeight: 48,
            defaultColDef: {
              sortable: true,
              filter: true
            }
          }}
        />
      );
      break;
    case 'aiInsightsBox':
      content = (
        <Flex vertical gap={16}>
          <Text strong>AI Insights</Text>
          <Flex vertical gap={8}>
            <Text>• Sales trend analysis shows 15% growth</Text>
            <Text>• Customer engagement increased by 25%</Text>
            <Text>• Recommended actions for Q2</Text>
          </Flex>
        </Flex>
      );
      break;
    case 'timelineFeed':
      content = (
        <Flex vertical gap={16}>
          <Text strong>Recent Activities</Text>
          <Flex vertical gap={12}>
            <Flex gap={8}>
              <Tag color="blue">New</Tag>
              <Text>Quote QT-001 was created</Text>
            </Flex>
            <Flex gap={8}>
              <Tag color="green">Update</Tag>
              <Text>Quote QT-002 was approved</Text>
            </Flex>
            <Flex gap={8}>
              <Tag color="red">Alert</Tag>
              <Text>Quote QT-003 was rejected</Text>
            </Flex>
          </Flex>
        </Flex>
      );
      break;
    case 'toDoKanban':
      content = (
        <Flex gap={16}>
          <Flex vertical gap={8} style={{ flex: 1 }}>
            <Text strong>To Do</Text>
            <StyledContent>
              <Text>Review QT-001</Text>
            </StyledContent>
          </Flex>
          <Flex vertical gap={8} style={{ flex: 1 }}>
            <Text strong>In Progress</Text>
            <StyledContent>
              <Text>Update QT-002</Text>
            </StyledContent>
          </Flex>
          <Flex vertical gap={8} style={{ flex: 1 }}>
            <Text strong>Done</Text>
            <StyledContent>
              <Text>Approve QT-003</Text>
            </StyledContent>
          </Flex>
        </Flex>
      );
      break;
    case 'banner':
      content = (
        <Flex vertical gap={8} style={{ backgroundColor: token.colorPrimaryBg, padding: 16, borderRadius: 8 }}>
          <Text strong style={{ color: token.colorPrimary }}>
            Important Notice
          </Text>
          <Text>System maintenance scheduled for March 25, 2024</Text>
        </Flex>
      );
      break;
    case 'text':
      content = (
        <Flex vertical gap={8}>
          <Text strong>Welcome Message</Text>
          <Text>
            This is a customizable text widget that can be used to display important information or instructions.
          </Text>
        </Flex>
      );
      break;
    case 'filter':
      content = (
        <Flex vertical gap={16}>
          <Text strong>Filter Options</Text>
          <Flex gap={8}>
            <Tag color="blue">Date Range</Tag>
            <Tag color="blue">Status</Tag>
            <Tag color="blue">Amount</Tag>
          </Flex>
        </Flex>
      );
      break;
    case 'filterResults':
      content = (
        <Flex vertical gap={8}>
          <Text strong>Filter Results</Text>
          <Text>Showing 3 results for `&quot;`Pending`&quot;` status</Text>
          <Table
            table={{
              rowData: sampleTableData.filter((item) => item.status === 'Pending'),
              columnDefs: mapTableColumns({ fields: tableMetadata }),
              suppressRowClickSelection: true,
              domLayout: 'autoHeight',
              headerHeight: 48,
              rowHeight: 48
            }}
          />
        </Flex>
      );
      break;
    case 'activity':
      content = (
        <Flex vertical gap={16}>
          <Flex vertical gap={12}>
            {[
              { id: 'C-1004', type: 'modified', time: '2 mins ago', color: 'blue' },
              { id: 'C-1004', type: 'modified', time: '2 days ago', color: 'orange' },
              { id: 'C-1004', type: 'modified', time: '3 weeks ago', color: 'green' }
            ].map((activity, index) => {
              const borderColorClass =
                activity.color === 'blue'
                  ? 'border-l-blue-500'
                  : activity.color === 'orange'
                    ? 'border-l-orange-500'
                    : activity.color === 'green'
                      ? 'border-l-green-500'
                      : 'border-l-gray-300';

              return (
                <StyledActivityCard
                  key={index}
                  className={`flex items-center gap-4 border-l-4 border-solid ${borderColorClass}`}
                >
                  <Flex justify="space-between" className="w-full">
                    <Flex vertical className="flex-1">
                      <Text strong>{`Quote ${activity.id} ${activity.type}`}</Text>
                      <Text type="secondary">{activity.time}</Text>
                    </Flex>
                    <div className="w-10 h-10 rounded-full bg-gray-300" />
                  </Flex>
                </StyledActivityCard>
              );
            })}
          </Flex>
        </Flex>
      );
      break;
    default:
      content = <div>Default widget content</div>;
  }

  return (
    <StyledCard
      title={
        <div>
          <Title>{data.title || 'Widget'}</Title>
          {data.description && <div style={{ color: token.colorTextDescription }}>{data.description}</div>}
        </div>
      }
      extra={extra}
    >
      <StyledContent>{content}</StyledContent>
    </StyledCard>
  );
};
