'use client';
import React from 'react';

import MetabenchListPage from '@/components/metabench/MetabenchListPage';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { useGetAllMetabenchObjectsQuery } from '@/redux/actions';

const ExchangeRatePage: React.FC = () => {
  const allExchangeRatesQuery = useGetAllMetabenchObjectsQuery({
    pathName: ApiPathNames.Metabench.currency_exchange_rate_all
  });

  return (
    <MetabenchListPage
      allObjectQuery={allExchangeRatesQuery}
      renderType={MetabenchRenderType.CurrencyExchangeRate}
      routeName={RouteNames.Metabench.currency_exchange_rate}
      entityName={EntityNames.Metabench.currency_exchange_rate}
      pathName={ApiPathNames.Metabench.currency_exchange_rate}
      getAllPathName={ApiPathNames.Metabench.currency_exchange_rate_all}
    />
  );
};

export default ExchangeRatePage;
