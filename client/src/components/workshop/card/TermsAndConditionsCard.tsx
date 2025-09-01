import React from 'react';

import { Col, Flex, Row, theme } from 'antd';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';

const data = [
  { label: 'Contract Name', value: 'Contract Name 01' },
  { label: 'Account', value: 'Google Cloud' },
  { label: 'Start Date', value: '04-02-2024' },
  { label: 'End Date', value: '04-02-2024' },
  { label: 'Contract Type', value: 'Subscription' },
  { label: 'Sub-Contract Type', value: 'Subscription' },
  { label: 'Currency', value: 'USD' }
];

const TermsAndConditionsCard = () => {
  const { token }: any = theme.useToken();
  return (
    <>
      <Flex gap={16} vertical>
        <Flex gap={8} vertical>
          <Text level={3} style={{ color: token.colorText }}>
            Details
          </Text>
          <Flex vertical gap={3}>
            {data.map((item, index) => (
              <Row key={index} className="p-3" style={{ background: token.colorFillQuaternary }}>
                <Col span={12}>
                  <Flex vertical gap={4} align="flex-start">
                    <Text level={1} style={{ color: token.colorTextDescription }}>
                      {item.label}
                    </Text>
                    <Text level={2} style={{ color: token.colorText }}>
                      {item.value}
                    </Text>
                  </Flex>
                </Col>
                {item.label === 'Currency' ? null : (
                  <Col span={12}>
                    <Flex vertical gap={4} align="flex-start">
                      <Text level={1} style={{ color: token.colorTextDescription }}>
                        {data[index + 1] ? data[index + 1].label : ''}
                      </Text>
                      <Text level={2} style={{ color: token.colorText }}>
                        {data[index + 1] ? data[index + 1].value : ''}
                      </Text>
                    </Flex>
                  </Col>
                )}
              </Row>
            ))}
          </Flex>
        </Flex>
        <Flex gap={8} vertical>
          <Text level={3} style={{ color: token.colorText }}>
            Contract Clauses
          </Text>
          <div style={{ height: 'calc(100% - 58px)' }}>
            <Table
              loading={false}
              style={{ height: '500px', overflow: 'auto' }}
              table={{
                rowData: [],
                columnDefs: mapTableColumns({
                  fields: []
                })
              }}
            />
          </div>
        </Flex>
      </Flex>
    </>
  );
};

export default TermsAndConditionsCard;
