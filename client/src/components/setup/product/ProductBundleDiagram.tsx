'use client';
import React, { useEffect, useState } from 'react';

import { map } from 'lodash';
import { RawNodeDatum } from 'react-d3-tree';

import Graph from '@/components/common/graph/Graph';
import Empty from '@/components/custom/Empty';
import { ApiPathNames } from '@/constants/entity';
import { useGetSetupObjectQuery } from '@/redux/actions';

import { mapOptionGroupDiagram } from '../optionGroup/helper';

const ProductBundleDiagram: React.FC<{ optionGrpTemplate: any }> = ({ optionGrpTemplate }) => {
  const [treeData, setTreeData] = useState<RawNodeDatum>();
  const [currentBundle, setCurrentBundle] = useState<any>(null);

  const optionGroupsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${optionGrpTemplate?.id}` },
    { skip: !optionGrpTemplate?.id }
  );

  useEffect(() => {
    if (optionGroupsQuery.isSuccess) {
      setCurrentBundle(optionGroupsQuery.data);
      setTreeData({
        name: optionGroupsQuery?.data?.productTemplate?.name,
        attributes: { entity: 'bundle', level: 2 },
        children: map(optionGroupsQuery?.data?.optionGroups, (OG) => mapOptionGroupDiagram(OG))
      });
    }
  }, [optionGroupsQuery]);

  return (
    <div className="h-full w-full">
      {!currentBundle && <Empty type="colorful" />}
      {currentBundle && <Graph treeData={treeData} nodeSize={{ x: 300, y: 140 }} />}
    </div>
  );
};

export default ProductBundleDiagram;
