import { Edge, MarkerType, Node } from 'reactflow';
import { v4 } from 'uuid';

import { ConditionClause } from './type';
import { buttonHeight, buttonWidth, conditionFlow, nodeGap } from '../constant';

export const getEdgeNodeFromClause = (
  condition: ConditionClause,
  sourceNode: Node,
  sourceEdge: Edge,
  position: 'right' | 'bottom',
  addFromResultNode?: boolean
): { nodes: Node[]; edges: Edge[] } => {
  const { data } = condition;
  const conditionNode: Node = {
    id: v4(),
    type: 'condition',
    data: { data, label: condition.if, position, isRootCondition: sourceNode.id == 'start-node' },
    position:
      position == 'bottom'
        ? {
            x: sourceNode.position.x + (sourceNode.width || 0) / 2 - conditionFlow.conditionNodeWidth / 2,
            y: sourceNode.position.y + nodeGap
          }
        : {
            x: sourceNode.position.x + (sourceNode.width || conditionFlow.conditionNodeWidth) + nodeGap,
            y: sourceNode.position.y
          }
  };
  const resultNode: Node = {
    id: v4(),
    type: 'result',
    data: {
      data: { ...data, actions: [{ pricingSetting: data.pricingSetting, pliValue: data.pliValue }] },
      label: condition.then,
      position: 'bottom'
    },
    position: { x: conditionNode.position.x, y: conditionNode.position.y + nodeGap }
  };
  const addNodeBottom = {
    id: v4(),
    type: 'button',
    data: { label: 'Add Condition', position: 'bottom' },
    position: {
      x: conditionNode.position.x + conditionFlow.conditionNodeWidth / 2 - buttonWidth / 2,
      y: resultNode.position.y + nodeGap
    }
  };

  const falseNode: Node | null = condition.false
    ? {
        id: v4(),
        type: 'result',
        data: { data, label: condition.false, horizontal: true, position: 'right' },
        position: {
          x: conditionNode.position.x + (conditionNode.width || conditionFlow.conditionNodeWidth) + nodeGap,
          y: conditionNode.position.y
        }
      }
    : null;

  const addNodeRight = {
    id: v4(),
    type: 'button',
    data: { position: 'right', label: 'Add Condition' },
    position: {
      x:
        (falseNode || conditionNode).position.x +
        ((falseNode || conditionNode).width || conditionFlow.conditionNodeWidth) +
        nodeGap,
      y: (falseNode || conditionNode).position.y + (56 / 2 - buttonHeight / 2)
    }
  };

  const edges = [
    // source -- condition
    {
      id: v4(),
      type: 'smoothstep',
      source: sourceNode.id,
      label: sourceEdge.label,
      sourceHandle: position == 'bottom' ? 'source-bottom' : 'source-right',
      targetHandle: position == 'bottom' ? 'target-top' : 'target-left',
      target: conditionNode.id,
      markerEnd: { type: MarkerType.Arrow }
    },
    // condition -- result
    {
      id: v4(),
      type: 'smoothstep',
      source: conditionNode.id,
      sourceHandle: 'source-bottom',
      target: resultNode.id,
      label: 'Yes',
      markerEnd: { type: MarkerType.Arrow }
    },
    ...(falseNode
      ? // condition -- false
        [
          {
            id: v4(),
            type: 'smoothstep',
            source: conditionNode.id,
            sourceHandle: 'source-right',
            target: falseNode.id,
            label: 'No',
            markerEnd: { type: MarkerType.Arrow }
          }
        ]
      : []),
    // condition -- add button right
    {
      id: v4(),
      type: 'smoothstep',
      source: (falseNode || conditionNode).id,
      sourceHandle: 'source-right',
      target: addNodeRight.id,
      targetHandle: 'target-left',
      animated: true,
      label: falseNode ? undefined : 'No',
      markerEnd: { type: MarkerType.Arrow }
    },
    // result -- add button
    ...(addFromResultNode
      ? [
          {
            id: v4(),
            type: 'smoothstep',
            source: resultNode.id,
            target: addNodeBottom.id,
            animated: true,
            markerEnd: { type: MarkerType.Arrow }
          }
        ]
      : [])
  ];

  console.log({ addNodeRight });
  return {
    nodes: [
      conditionNode,
      resultNode,
      addNodeRight,
      ...(addFromResultNode ? [addNodeBottom] : []),
      ...(falseNode ? [falseNode] : [])
    ],
    edges
  };
};
