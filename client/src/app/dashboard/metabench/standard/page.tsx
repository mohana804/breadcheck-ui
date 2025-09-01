'use client';
import React from 'react';

import MetabenchListPage from '@/components/metabench/MetabenchListPage';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { useGetAllMetabenchObjectsQuery } from '@/redux/actions';

const StandardPage: React.FC = () => {
  const allEntityDefsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.entity_definition_all });

  return (
    <MetabenchListPage
      allObjectQuery={allEntityDefsQuery}
      renderType={MetabenchRenderType.Standard}
      routeName={RouteNames.Metabench.standard}
      entityName={EntityNames.Metabench.standard}
      pathName={ApiPathNames.Metabench.currency}
      getAllPathName={ApiPathNames.Metabench.currency_all}
    />
  );
};

export default StandardPage;
