'use client';
import { useState } from 'react';

import { every, isEmpty } from 'lodash';

import { useFilterCrmEntityMutation, useGetAllCrmObjectsQuery } from '@/redux/actions';

type FilterConfig = { options: any; page: number; size: number };
const useFilterCrm = ({ type }: { type: string }) => {
  const [filterConfig, setFilterConfig] = useState({ options: {}, page: 0, size: 20 });

  const isUseFilter = (config: FilterConfig) => !isEmpty(config.options) && every(config.options, (op) => !!op);

  const [filterCrm, filterState] = useFilterCrmEntityMutation();
  const allCrmObjectsQuery = useGetAllCrmObjectsQuery(
    { type, page: filterConfig.page, size: filterConfig.size },
    { skip: isUseFilter(filterConfig) }
  );

  const filter = async (config: FilterConfig) => {
    setFilterConfig(config);
    if (isUseFilter(config)) {
      const { options, page, size } = config;
      await filterCrm({ type, page, size, filter: { ...options, isActive: true } });
    } else {
      allCrmObjectsQuery.refetch();
    }
  };

  const refetch = () => {
    if (isUseFilter(filterConfig)) allCrmObjectsQuery.refetch();
    else filter(filterConfig);
  };

  return { filter, filterConfig, ...(isUseFilter(filterConfig) ? filterState : allCrmObjectsQuery), refetch };
};

export default useFilterCrm;
