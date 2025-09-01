'use client';
import { useEffect, useState } from 'react';

import { useFilterTemplateEntityMutation } from '@/redux/actions';

type FilterConfig = { options: any; page: number; size: number };
const useFilterTemplate = ({
  type,
  initialCall = true,
  size = 20
}: {
  type: string;
  initialCall?: boolean;
  size?: number;
}) => {
  const [data, setData] = useState<any>();
  const [filterConfig, setFilterConfig] = useState({ options: {}, page: 0, size });

  const [filterTemplate, states] = useFilterTemplateEntityMutation();

  useEffect(() => {
    if (initialCall) filter({ options: { isActive: true }, page: 0, size });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCall]);

  const filter = async (config?: FilterConfig) => {
    let options = config?.options ?? {};
    let page = config?.page ?? 0;
    let size = config?.size ?? 10;
    const response: any = await filterTemplate({ type, page, size, filter: { filter: options } });
    setData(response?.data);
    setFilterConfig({ options, page, size });
    return response;
  };

  const refetch = async () => {
    return filter(filterConfig);
  };

  return { filter, refetch, filterConfig, data, ...states };
};

export default useFilterTemplate;
