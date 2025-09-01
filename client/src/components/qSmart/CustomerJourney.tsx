'use client';
import React, { useEffect, useState } from 'react';

import { InfoCircleOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { filter, isEmpty, map, sortBy } from 'lodash';
import { Timeline, TimelineEvent } from 'qworks-timeline';

import { useGetAllSubsPlanTxsQuery } from '@/redux/actions';
import { convertDateToRender } from '@/utils/dateUtils';

import Empty from '../custom/Empty';

const CustomerJourney: React.FC<{ id: string; revEntitlementId: string }> = ({ id, revEntitlementId }) => {
  const [mappedTransactions, setMappedTransactions] = useState<any[]>([]);

  const txsQuery = useGetAllSubsPlanTxsQuery({ page: 0, size: 20 });

  useEffect(() => {
    if (txsQuery?.isSuccess) {
      const transactions = filter(
        txsQuery?.data?.content,
        (eachTx) => eachTx?.revEntitlementId === revEntitlementId && eachTx?.subscriptionPlanId === id
      );

      if (!isEmpty(transactions)) {
        const sortedData = sortBy(transactions, (t) => t.startDate);
        const mappedData = map(sortedData, (data) => ({
          name: data.action,
          description: data.description,
          endTime: convertDateToRender(data.endDate),
          startTime: convertDateToRender(data.startDate)
        }));
        setMappedTransactions(mappedData);
      }
    }
  }, [id, revEntitlementId, txsQuery]);
  return isEmpty(mappedTransactions) ? (
    <Empty type="colorful" />
  ) : (
    <Flex className="items-center justify-center overflow-auto py-4">
      <Timeline>
        {mappedTransactions.map((eachTx, index) => (
          <TimelineEvent
            color={'#030303'}
            icon={InfoCircleOutlined}
            key={index}
            topic=""
            topicProps={{ style: { color: '#7D63ED', 'font-size': '16px', 'padding-top': '18px' } }}
            time={String(eachTx.endTime)}
            timeProps={{
              style: {
                'font-size': '12px',
                padding: '4px',
                'border-radius': '37px',
                background: '#FFD533'
              }
            }}
            // time="26/03/2020 09:51"
            direction={index % 2 === 0 ? 'top' : 'top'}
            title={eachTx.name}
            titleProps={{ style: { color: '#484848', 'font-size': '15px', 'font-weight': '400', 'margin-top': '4px' } }}
            description={eachTx.description}
            descriptionProps={{ style: { color: '#0073ea', 'text-align': 'center' } }}
          />
        ))}
      </Timeline>
    </Flex>
  );
};

export default CustomerJourney;
