'use client';
import React from 'react';

import { flatMap } from 'lodash';

import MetabenchListPage from '@/components/metabench/MetabenchListPage';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { useGetSelectOptionsQuery } from '@/redux/actions';

const Page: React.FC = () => {
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  return (
    <MetabenchListPage
      allObjectQuery={{ ...selectOptionsQuery, data: flatMap(selectOptionsQuery.data, (items) => items) }}
      renderType={MetabenchRenderType.SelectionMetadata}
      routeName={RouteNames.Metabench.selection_metadata}
      entityName={EntityNames.Metabench.selectionMetadata}
      pathName={ApiPathNames.Metabench.currency}
      getAllPathName={ApiPathNames.Metabench.currency_all}
    />
  );
};

export default Page;
