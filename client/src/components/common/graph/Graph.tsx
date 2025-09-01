import React, { useEffect, useRef, useState } from 'react';

import { Flex } from 'antd';
import { difference, uniq } from 'lodash';
import Tree, { TreeLinkDatum, TreeProps } from 'react-d3-tree';

import Empty from '@/components/custom/Empty';
import { useCenteredTree } from '@/hooks/useCenteredTree';
import useTheme from '@/hooks/useTheme';
import { THEME } from '@/theme';
import { GraphNodeData } from '@/types/graph';

import Node from './Node';
import Loading from '../loading/Loading';

type Props = Omit<TreeProps, 'data' | 'nodeSize'> & {
  loading?: boolean;
  treeData: GraphNodeData | GraphNodeData[] | undefined;
  zoomFocusNode?: boolean;
  nodeSize: { x: number; y: number };
};

const Graph: React.FC<Props> = ({
  loading,
  treeData,
  zoomFocusNode,
  nodeSize,
  orientation = 'horizontal',
  depthFactor,
  ...treeProps
}) => {
  const { theme } = useTheme();
  const [dimensions, translate, containerRef] = useCenteredTree({ orientation, nodeSize });
  const [allNodeHTMLElementIds, setAllNodeHTMLElementIds] = useState<string[]>([]);
  const prevNodeHTMLElementIds = useRef<string[]>([]);
  depthFactor = depthFactor || nodeSize.x + nodeSize.x / 4;

  const customHorizontalPathFunc = (linkDatum: TreeLinkDatum) => {
    const { source, target } = linkDatum;
    if (orientation == 'horizontal') {
      const sourceX = nodeSize.x - 32 + source.depth * depthFactor;
      const sourceY = source.x;
      const targetX = target.y;
      const targetY = target.x;

      const controlPoint1X = (sourceX + targetX) / 2;
      const controlPoint1Y = sourceY;
      const controlPoint2X = controlPoint1X;
      const controlPoint2Y = targetY;

      return `
      M${source.y},${source.x} 
      H${sourceX}
      C${controlPoint1X},${controlPoint1Y} ${controlPoint2X},${controlPoint2Y} ${targetX},${targetY}
      H${target.y}
    `;
    }

    const sourceX = source.x;
    const sourceY = source.y;
    const targetX = target.x;
    const targetY = target.y - nodeSize.y / 2;

    const controlPoint1X = sourceX;
    const controlPoint1Y = (sourceY + nodeSize.y / 2 + targetY) / 2;
    const controlPoint2X = targetX;
    const controlPoint2Y = controlPoint1Y;

    return `
      M${sourceX},${sourceY}
      V${sourceY + nodeSize.y / 2}
      C${controlPoint1X},${controlPoint1Y} ${controlPoint2X},${controlPoint2Y} ${targetX},${targetY}
      V${targetY + nodeSize.y / 2}
    `;
  };

  useEffect(() => {
    if (allNodeHTMLElementIds.length !== prevNodeHTMLElementIds.current.length) {
      const allNodeHTMLElements = document.querySelectorAll<SVGGElement>('g[id]');
      const currentNodeElements = difference(allNodeHTMLElementIds, prevNodeHTMLElementIds.current);
      allNodeHTMLElements.forEach((element) => {
        if (!currentNodeElements.includes(element.id)) {
          element.style.visibility = 'hidden';
          element.style.pointerEvents = 'none';
        } else {
          element.style.visibility = 'visible';
          element.style.pointerEvents = 'auto';
        }
      });

      return () => {
        prevNodeHTMLElementIds.current = uniq([...prevNodeHTMLElementIds.current, ...allNodeHTMLElementIds]);
      };
    }
  }, [allNodeHTMLElementIds]);

  return loading ? (
    <Flex align="center" justify="center" className="size-full">
      <Loading />
    </Flex>
  ) : treeData ? (
    <div ref={containerRef} className="size-full">
      <Tree
        separation={{ nonSiblings: 1, siblings: 1 }}
        {...treeProps}
        data={treeData}
        dimensions={zoomFocusNode ? dimensions : undefined}
        translate={translate}
        orientation={orientation}
        enableLegacyTransitions
        depthFactor={depthFactor}
        renderCustomNodeElement={(props) => (
          <Node
            {...props}
            nodeSize={nodeSize || { x: 50, y: 50 }}
            orientation={orientation}
            setAllNodeHTMLElementIds={setAllNodeHTMLElementIds}
          />
        )}
        pathFunc={customHorizontalPathFunc}
        pathClassFunc={() => (theme === THEME.DARK ? 'stroke-primary-dark' : '')}
      />
    </div>
  ) : (
    <Flex align="center" justify="center" className="size-full">
      <Empty type="colorful" />
    </Flex>
  );
};

export default Graph;
