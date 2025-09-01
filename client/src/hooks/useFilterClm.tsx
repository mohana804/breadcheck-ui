'use client';
import { useState } from 'react';

import { isEmpty, isNil } from 'lodash';

import { useFilterClmEntityMutation, useGetAllClmObjectsQuery } from '@/redux/actions';

type FilterConfig = { options: any; page: number; size: number };

const useFilterClm = ({ type, defaultOptions }: { type: string; defaultOptions?: any }) => {
  const [filterConfig, setFilterConfig] = useState({ options: defaultOptions ?? {}, page: 0, size: 20 });

  const isUseFilter = (config: FilterConfig) => {
    if (isEmpty(config.options)) return false;

    return Object.values(config.options).some((value) => {
      if (isNil(value)) return false;
      if (value === '') return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (typeof value === 'object' && isEmpty(value)) return false;

      return true;
    });
  };

  const [filterClm, filterState] = useFilterClmEntityMutation();
  const allClmObjectsQuery = useGetAllClmObjectsQuery(
    { type, page: filterConfig.page, size: filterConfig.size },
    { skip: isUseFilter(filterConfig) }
  );

  const filter = async (config: FilterConfig) => {
    const cleanOptions = { ...config.options };
    Object.keys(cleanOptions).forEach((key) => {
      const value = cleanOptions[key];
      if (
        isNil(value) ||
        value === '' ||
        (Array.isArray(value) && value.length === 0) ||
        (typeof value === 'object' && isEmpty(value))
      ) {
        delete cleanOptions[key];
      }
    });

    const updatedConfig = { ...config, options: cleanOptions };

    setFilterConfig(updatedConfig);

    if (isUseFilter(updatedConfig)) {
      const { options, page, size } = updatedConfig;
      await filterClm({ type, page, size, filter: { ...options } });
    } else {
      allClmObjectsQuery.refetch();
    }
  };

  const refetch = async () => {
    if (isUseFilter(filterConfig)) {
      await filter(filterConfig);
    } else {
      allClmObjectsQuery.refetch();
    }
  };

  const isUsingFilter = isUseFilter(filterConfig);
  const data = isUsingFilter ? filterState.data : allClmObjectsQuery.data;
  const error = isUsingFilter ? filterState.error : allClmObjectsQuery.error;
  const isLoading = isUsingFilter ? filterState.isLoading : allClmObjectsQuery.isLoading;

  return {
    filter,
    filterConfig,
    data,
    error,
    isLoading,
    refetch,
    isUsingFilter
  };
};

export default useFilterClm;
