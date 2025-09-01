'use client';
import { useEffect, useState } from 'react';

import { useFilterSetupEntityMutation } from '@/redux/actions';

type FilterConfig = { options: any; page: number; size: number; productId?: string };
const useFilterSetup = (type: string, productId?: string, size?: number) => {
  const [filterConfig, setFilterConfig] = useState<FilterConfig>({ options: {}, page: 0, productId, size: size || 20 });

  const [filterSetup, states] = useFilterSetupEntityMutation();

  useEffect(() => {
    setFilterConfig({ options: {}, page: 0, productId, size: size || 10 });
  }, [productId, type, size]);

  useEffect(() => {
    filter({ options: {}, page: 0, productId, size: size || 20 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filter = async (config: FilterConfig) => {
    setFilterConfig(config);
    const { options, page, size } = config;
    await filterSetup({ productId, type, page, size, filter: options });
  };

  const refetch = () => {
    filter(filterConfig);
  };

  return { ...states, filter, setFilterConfig, filterConfig, refetch };
};

export default useFilterSetup;
