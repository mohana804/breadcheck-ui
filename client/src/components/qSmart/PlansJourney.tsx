'use client';
import React, { useEffect, useState } from 'react';

import { Bar, BarConfig } from '@ant-design/charts';
import { capitalize, isEmpty, map, size, sortBy, startCase } from 'lodash';

import { ApiPathNames } from '@/constants/entity';
import { useGetQSmartObjectQuery } from '@/redux/actions';
import { convertDateToRender } from '@/utils/dateUtils';

import Empty from '../custom/Empty';

const PlansJourney: React.FC<{ revenueEntitlementId: string }> = ({ revenueEntitlementId }) => {
  const [mappedPlans, setMappedPlans] = useState<any[]>([]);
  const plansByEntitlementIdQuery = useGetQSmartObjectQuery({
    pathName: `${ApiPathNames.QSmart.plan}/entitlement/${revenueEntitlementId}`
  });

  useEffect(() => {
    if (plansByEntitlementIdQuery.isSuccess && !isEmpty(plansByEntitlementIdQuery.data)) {
      const sortedData = sortBy(plansByEntitlementIdQuery.data, (transaction) => transaction.startDate);

      const mappedData = map(sortedData, (data) => ({
        name: startCase(data.name),
        status: data.status,
        endTime: new Date(convertDateToRender(data.endDate)),
        startTime: new Date(convertDateToRender(data.startDate))
      }));
      setMappedPlans(mappedData);
      // console.log(mappedData);
    }
  }, [plansByEntitlementIdQuery, revenueEntitlementId]);

  const getGraphHeight = () => {
    const noOfLines = size(mappedPlans);
    if (noOfLines <= 2) {
      return 150;
    } else if (noOfLines > 2 && noOfLines <= 4) {
      return 200;
    } else if (noOfLines > 4 && noOfLines <= 6) {
      return 250;
    } else if (noOfLines > 6 && noOfLines <= 8) {
      return 300;
    } else {
      return 400;
    }
  };

  const config: BarConfig = {
    colorField: 'name',
    data: mappedPlans,
    height: getGraphHeight(),
    xField: 'name',
    yField: ['startTime', 'endTime'],
    label: {
      position: 'left',
      style: {
        fill: '#000',
        fontSize: 12,
        fontWeight: 'bold',
        marginLeft: 8
      },
      text: (item: any) => capitalize(item.status)
    },
    interaction: {
      tooltip: {
        render: (e: any, { title, items }: any) => {
          return (
            <div>
              <div>
                <div className="inline-block size-[6px] bg-slate-400 rounded-full mr-2"></div>
                <span>{title}</span>
              </div>
              <div>
                <p>
                  <span>Start Time:</span>&nbsp;
                  <b style={{ color: '#00c5bd' }}>{convertDateToRender(items[0].value)}</b>
                </p>
                <p>
                  <span>End Time:</span>&nbsp;
                  <b style={{ color: '#00c5bd' }}>{convertDateToRender(items[1].value)}</b>
                </p>
              </div>
            </div>
          );
        }
      }
    }
  };
  return isEmpty(mappedPlans) ? (
    <Empty type="colorful" />
  ) : (
    <div>
      <Bar autoFit={true} {...config} />
    </div>
  );
};

export default PlansJourney;
