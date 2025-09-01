'use client';
import React, { useEffect, useState } from 'react';

import Graph from '@/components/common/graph/Graph';
import { ApiPathNames } from '@/constants/entity';
import { useGetClmObjectQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { GraphNodeData } from '@/types/graph';

import { mapContractHierarchy } from './helper';

const ContractHierarchy: React.FC<{ contractId: string }> = ({ contractId }) => {
  const [treeData, setTreeData] = useState<GraphNodeData>();

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const { data: hierarchyByContractId, isFetching: fetchingHierarchy } = useGetClmObjectQuery({
    pathName: `${ApiPathNames.Clm.contracts_hierarchy_byId}/${contractId}`
  });

  useEffect(() => {
    if (hierarchyByContractId) {
      setTreeData(mapContractHierarchy(hierarchyByContractId, selectOptionsQuery.data));
    }
  }, [hierarchyByContractId, selectOptionsQuery]);

  return (
    <div className="h-full w-full">
      <Graph
        loading={fetchingHierarchy}
        treeData={treeData}
        nodeSize={{ x: 400, y: 260 }}
        orientation="horizontal"
        depthFactor={500}
        separation={{ siblings: 2.5, nonSiblings: 2.5 }}
      />
    </div>
  );
};

export default ContractHierarchy;
