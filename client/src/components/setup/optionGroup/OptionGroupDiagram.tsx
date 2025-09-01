import React, { useEffect, useState } from 'react';

import { RawNodeDatum } from 'react-d3-tree';

import Graph from '@/components/common/graph/Graph';
import { IOptionGroup } from '@/types/setup/optionGroup';

import { mapOptionGroupDiagram } from './helper';

const OptionGroupDiagram: React.FC<{ optionGroup: IOptionGroup }> = ({ optionGroup }) => {
  const [treeData, setTreeData] = useState<RawNodeDatum>();

  useEffect(() => {
    if (optionGroup) {
      const data = mapOptionGroupDiagram(optionGroup);
      console.log(data);
      setTreeData(data);
    }
  }, [optionGroup]);

  return (
    <div className="h-full w-full">
      <Graph treeData={treeData} nodeSize={{ x: 400, y: 140 }} zoomFocusNode />
    </div>
  );
};

export default OptionGroupDiagram;
