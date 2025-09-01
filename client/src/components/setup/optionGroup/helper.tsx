import { map } from 'lodash';
import { RawNodeDatum } from 'react-d3-tree';

import { IOptionGroup } from '@/types/setup/optionGroup';

export const mapOptionGroupDiagram = (OG: IOptionGroup) => {
  const treeData: RawNodeDatum = {
    name: OG.name,
    attributes: { entity: 'optionGroup', level: 2 },
    children: map(OG.options, (prod: any) => ({
      name: prod.name,
      attributes: { level: 2, entity: prod.type.toLowerCase() }
    }))
  };

  const bundleFrodTree: RawNodeDatum[] = map(OG?.productBundles, (prod) => ({
    name: prod.name,
    attributes: { level: 2, entity: 'bundle' },
    children: map(prod.optionGroups, (OG: IOptionGroup) => mapOptionGroupDiagram(OG))
  }));

  treeData.children = [...(treeData.children || []), ...bundleFrodTree];

  return treeData;
};
