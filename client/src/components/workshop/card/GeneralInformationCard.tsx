import React from 'react';

import { Col, Flex, Row, theme } from 'antd';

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

const GeneralInformationCard = () => {
  const { token }: any = theme.useToken();
  return (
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
  );
};

export default GeneralInformationCard;
