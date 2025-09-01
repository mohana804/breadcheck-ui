'use client';
import React from 'react';

import { Flex, Image, Tag } from 'antd';
import styled from 'styled-components';

import { Text } from '../custom/Typography';

const StyledTag = styled(Tag)`
  width: 25%;
  align-content: center;
  border-radius: 8px;
  .ant-image {
    height: 100%;
  }
`;

type Props = {};

const QuickStats: React.FC<Props> = () => {
  const stats = [
    {
      label: 'Total',
      value: '28,345',
      color: 'green',
      image: '/charts/green-chart.png'
    },
    {
      label: 'Pending Approval',
      value: '120',
      color: 'red',
      image: '/charts/red-chart.png'
    },
    {
      label: 'Open Offers',
      value: '89',
      color: 'purple',
      image: '/charts/purple-chart.png'
    },
    {
      label: 'Open Contracts',
      value: '46%',
      color: 'warning',
      image: '/charts/warning-chart.png'
    }
  ];

  return (
    <>
      <Text level={2}>Quick Stats</Text>
      <Flex className="h-[120px]" gap={5}>
        {stats.map((item) => (
          <StyledTag key={item.label} color={item.color}>
            <Flex className="justify-between items-center">
              <Flex vertical>
                <Text level={3}>{item.label}</Text>
                <Text level={4}>{item.value}</Text>
              </Flex>
              <Image src={item.image} alt="loading..." preview={false} />
            </Flex>
          </StyledTag>
        ))}
      </Flex>
    </>
  );
};

export default QuickStats;
