'use client';
import React from 'react';

import DatasetListPage from '@/components/dataset/DatasetListPage';
import { getBoMMatchingRuleMetadata } from '@/components/dataset/metadata/bomMetaData';
import { ApiPathNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { DatasetFormType } from '@/types/dataset/ontology';

const BomList: React.FC = () => {
  return (
    <DatasetListPage
      fieldListData={getBoMMatchingRuleMetadata({})}
      renderType={DatasetFormType.BoM}
      routeName={RouteNames.Dataset.bom}
      entityName={DatasetFormType.BoM}
      getAllPathName={ApiPathNames.Metabench.template_matching_rules_all}
    />
  );
};

export default BomList;
