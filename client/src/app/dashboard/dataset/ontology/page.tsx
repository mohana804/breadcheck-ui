'use client';
import React from 'react';

import DatasetListPage from '@/components/dataset/DatasetListPage';
import { getOntologyFieldDefinitionMetadata } from '@/components/dataset/metadata/ontologyMetaData';
import { ApiPathNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { DatasetFormType } from '@/types/dataset/ontology';

const OntologyList: React.FC = () => {
  return (
    <DatasetListPage
      fieldListData={getOntologyFieldDefinitionMetadata({})}
      renderType={DatasetFormType.Ontology}
      routeName={RouteNames.Dataset.ontology}
      entityName={DatasetFormType.Ontology}
      getAllPathName={ApiPathNames.Metabench.ontologies_all}
    />
  );
};

export default OntologyList;
