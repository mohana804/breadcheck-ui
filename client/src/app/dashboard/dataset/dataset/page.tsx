'use client';
import React from 'react';

import DatasetListPage from '@/components/dataset/DatasetListPage';
import { getDatasetFieldDefinitionMetadata } from '@/components/dataset/metadata/datasetMetaData';
import { ApiPathNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { DatasetFormType } from '@/types/dataset/ontology';

const DatasetList: React.FC = () => {
  return (
    <DatasetListPage
      fieldListData={getDatasetFieldDefinitionMetadata({})}
      renderType={DatasetFormType.Dataset}
      routeName={RouteNames.Dataset.dataset}
      entityName={DatasetFormType.Dataset}
      getAllPathName={ApiPathNames.Metabench.datasets_all}
    />
  );
};

export default DatasetList;
