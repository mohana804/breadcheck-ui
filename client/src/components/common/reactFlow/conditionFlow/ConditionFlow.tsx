'use client';
import React, { forwardRef, useCallback, useImperativeHandle } from 'react';

import { message } from 'antd';
import { find, isEmpty } from 'lodash';
import {
  addEdge,
  Background,
  Controls,
  Edge,
  getConnectedEdges,
  getOutgoers,
  MarkerType,
  Node,
  NodeMouseHandler,
  OnConnect,
  Position,
  ReactFlowProvider,
  useEdgesState,
  useNodesState
} from 'reactflow';

import ReactFlow from '@/components/workflow/custom/Reactflow';

import 'reactflow/dist/style.css';
import { getEdgeNodeFromClause } from './helper';
import ConditionNode from './nodes/ConditionNode';
import ResultNode from './nodes/ResultNode';
import { AddConditionClickHandler, AddConditionHandler } from './type';
import { buttonWidth, nodeGap } from '../constant';
import ButtonNode from '../nodes/ButtonNode';

const nodeTypes = { condition: ConditionNode, result: ResultNode, button: ButtonNode };

export type ConditionFlowRef = {
  nodes: Node[];
  edges: Edge[];
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
  onAddCondition: AddConditionHandler;
};

type Props = {
  initialNodes?: Node[];
  initialEdges?: Edge[];
  addFromResultNode?: boolean;
  onClickNode?: NodeMouseHandler;
  onAddConditionClick?: AddConditionClickHandler;
};

const ConditionFlow = forwardRef<ConditionFlowRef, Props>(
  ({ initialNodes, initialEdges, addFromResultNode, onClickNode, onAddConditionClick }, ref) => {
    const [nodes, setNodes, onNodesChange] = useNodesState(
      initialNodes && !isEmpty(initialNodes)
        ? initialNodes
        : [
            {
              id: 'start-node',
              type: 'button',
              data: { label: 'Start' },
              position: { x: -buttonWidth / 2, y: 0 },
              deletable: true
            },
            {
              id: '2',
              type: 'button',
              data: { position: 'bottom', label: 'Add Condition' },
              width: buttonWidth,
              position: { x: -buttonWidth / 2, y: nodeGap }
            }
          ]
    );
    const [edges, setEdges, onEdgesChange] = useEdgesState(
      initialEdges && !isEmpty(initialEdges)
        ? initialEdges
        : [
            {
              id: 'start-edge',
              type: 'smoothstep',
              source: 'start-node',
              sourceHandle: 'source-bottom',
              targetHandle: 'target-top',
              target: '2',
              animated: true,
              markerEnd: { type: MarkerType.Arrow }
            }
          ]
    );

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const onConnect: OnConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), []);

    const handleNodeClick: NodeMouseHandler = (event, node) => {
      const { type, data } = node;
      if ((event.target as Element).closest('.delete-condition-button')) {
        handleDeleteConditionNode(node);
      } else {
        onClickNode?.(event, node);
      }
      if (type == 'button') {
        if (data.label == 'Add Condition') {
          const edge = find(edges, (e) => e.target == node.id);
          if (edge) {
            const sourceNode = find(nodes, (n) => n.id == edge.source);
            if (sourceNode) {
              onAddConditionClick?.({ node, sourceNode, edge });
            } else {
              message.warning('Cant find source node connect with this component');
            }
          } else {
            message.warning('Cant find edge connect with this component');
          }
        }
      }
    };

    const handleDeleteConditionNode = (node: Node) => {
      // const incomers = getIncomers(node, nodes, edges);
      const outgoers = getOutgoers(node, nodes, edges);
      const connectedEdges = getConnectedEdges([node], edges);
      // console.log({ node, incomers, outgoers, connectedEdges });

      const deletedNodeIds: string[] = outgoers.filter((n) => n.type == 'result').map((n) => n.id);
      deletedNodeIds.push(node.id);

      const rightNode = JSON.parse(JSON.stringify(find(outgoers, (n) => n.data.position == 'right')));
      if (rightNode) {
        if (rightNode.type == 'button') {
          rightNode.data.targetPosition = Position.Top;
        }
        rightNode.data.position = node.data.position;
        rightNode.data.isRootCondition = node.data.isRootCondition;

        const deletedEdgeIds: string[] = connectedEdges.filter((e) => e.source == node.id).map((e) => e.id);
        const remainingEdge = JSON.parse(JSON.stringify(connectedEdges.find((e) => e.target == node.id)));
        if (remainingEdge) {
          remainingEdge.target = rightNode?.id || '';
        }

        console.log({ rightNode, remainingEdge });

        setNodes((prev) =>
          prev.filter((n) => !deletedNodeIds.includes(n.id)).map((n) => (n.id == rightNode?.id ? { ...rightNode } : n))
        );
        setEdges((prev) =>
          prev
            .filter((e) => !deletedEdgeIds.includes(e.id))
            .map((e) => (e.id == remainingEdge?.id ? { ...remainingEdge } : e))
        );
      }
    };

    const onAddCondition: AddConditionHandler = ({ condition, node, sourceNode, edge }) => {
      // console.log({ node });
      const { nodes, edges } = getEdgeNodeFromClause(
        condition,
        sourceNode,
        edge,
        node.data.position,
        addFromResultNode
        // edge.label ? (edge.label == 'Yes' ? 'bottom' : 'right') : sourceNode.id == 'start-node' ? 'bottom' : 'right'
      );
      // console.log({ nodes, edges });
      setNodes((prev) => [...prev.filter((n) => n.id !== node.id), ...nodes]);
      setEdges((prev) => [...prev.filter((e) => e.id !== edge.id), ...edges]);
    };

    useImperativeHandle(ref, () => ({
      nodes,
      edges,
      setNodes,
      setEdges,
      onAddCondition
    }));

    return (
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={handleNodeClick}
          fitView
          fitViewOptions={{
            duration: 1200,
            nodes: nodes
          }}
          style={{ backgroundColor: '#F7F9FB' }}
        >
          <Background />
          <Controls />
        </ReactFlow>
      </ReactFlowProvider>
    );
  }
);

ConditionFlow.displayName = 'ConditionFlow';
export default ConditionFlow;
