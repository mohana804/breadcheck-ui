'use client';
import React from 'react';

import MetabenchListPage from '@/components/metabench/MetabenchListPage';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { useGetAllMetabenchObjectsQuery } from '@/redux/actions';

const CurrencyPage: React.FC = () => {
  const allCurrenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });

  return (
    <MetabenchListPage
      allObjectQuery={allCurrenciesQuery}
      renderType={MetabenchRenderType.Currency}
      routeName={RouteNames.Metabench.currency}
      entityName={EntityNames.Metabench.currency}
      pathName={ApiPathNames.Metabench.currency}
      getAllPathName={ApiPathNames.Metabench.currency_all}
    />
  );
};

export default CurrencyPage;
