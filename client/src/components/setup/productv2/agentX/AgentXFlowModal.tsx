/* eslint-disable react-hooks/exhaustive-deps */
import React from 'react';

import { ModalProps } from 'antd';
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  getOutgoers,
  MiniMap,
  Node,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow
} from 'reactflow';

import Modal from '@/components/custom/Modal';

import 'reactflow/dist/style.css';
import { MinimalProductModal, MinimalProductModalProps } from '../MinimalProductModal';
import { AgentXFlowNode, AgentXFlowNodeData, AgentXFlowNodeProps } from './AgentXFlowNode';
import { GAP_X, GAP_Y, NODE_HEIGHT, NODE_WIDTH } from './constants';

export type AddAgentXFlowNodeParams = { source: AgentXFlowNodeData; target: AgentXFlowNodeData };
export type AgentXFlowModalProps = ModalProps & {};
export const AgentXFlowModal: React.FC<AgentXFlowModalProps> = ({ ...modalProps }) => {
  return (
    <Modal {...modalProps} open title="AgentX" width="80%" footer={null}>
      <ReactFlowProvider>
        <div style={{ height: 'calc(100vh - 200px)' }}>
          <AgentXFlow />
        </div>
      </ReactFlowProvider>
    </Modal>
  );
};

const nodeTypes = { custom: AgentXFlowNode };
const AgentXFlow: React.FC = () => {
  const { fitView, getNode, getNodes, getEdges } = useReactFlow();

  // STATES
  const [modalState, openModal] = React.useState<{
    product?: MinimalProductModalProps;
  }>({});

  // NODE METHODS
  const onConnect = React.useCallback((params: any) => setEdges(addEdge(params, edges)), []);

  const updateNode = React.useCallback((id: string, data: AgentXFlowNodeData) => {
    console.log('updateNode', id, data);
    setNodes((nodes) =>
      nodes.map((n) =>
        n.id === id ? { ...n, id: data.product.id, data: { ...data, updateNode, addNode, openModal } } : n
      )
    );
  }, []);

  const addNode = React.useCallback(({ source, target }: AddAgentXFlowNodeParams) => {
    const nodes = getNodes();
    const edges = getEdges();
    const targetId = target.product.id;
    const sourceId = source.product.id;

    const sourceNode = getNode(sourceId);

    if (!sourceNode) return;

    // Tạo node mới cho target
    const targetNode: Node<AgentXFlowNodeProps> = {
      id: targetId,
      type: 'custom',
      data: { ...target, addNode, updateNode, openModal },
      position: { x: 0, y: 0 },
      positionAbsolute: { x: 0, y: 0 }, // cần thiết để fix layout tay
      dragging: false
    };

    const edge = {
      id: `${sourceId}_${targetId}`,
      type: 'smoothstep',
      source: sourceId,
      target: targetId
    };
    setEdges((prev) => [...prev, edge]);

    const outgoers = getOutgoers(sourceNode, nodes, edges);
    const sourceChildren = [...outgoers, targetNode];

    const { x: sourceX, y: sourceY } = sourceNode.position;
    const centerX = sourceX + NODE_WIDTH / 2;
    const totalWidth = sourceChildren.length * NODE_WIDTH + (sourceChildren.length - 1) * GAP_X;
    const startX = centerX - totalWidth / 2;
    const childY = sourceY + NODE_HEIGHT + GAP_Y;

    const positionedChildren = sourceChildren.map((n, idx) => {
      const x = startX + idx * (NODE_WIDTH + GAP_X);
      const y = childY;

      return {
        ...n,
        position: { x, y },
        positionAbsolute: { x, y },
        dragging: false
      };
    });
    setNodes((prevNodes) => {
      const updatedNodes = prevNodes.map((node) => {
        const updated = positionedChildren.find((c) => c.id === node.id);
        return updated ?? node;
      });

      const newNodes = positionedChildren.filter((node) => !prevNodes.some((n) => n.id === node.id));

      return [...updatedNodes, ...newNodes];
    });
  }, []);

  // STATES
  const [nodes, setNodes, onNodesChange] = useNodesState<AgentXFlowNodeProps>([
    {
      id: 'AgentX',
      type: 'custom',
      data: { nonProduct: true, name: 'AgentX', addNode, updateNode, openModal },
      position: { x: 0, y: 0 }
    }
  ]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // QUERIES
  // EFFECTS

  // METHODS
  const onCloseModal = () => {
    console.log('Close neffeeee');
    openModal({});
  };

  return (
    <React.Fragment>
      {modalState.product && <MinimalProductModal onCancel={onCloseModal} {...modalState.product} />}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        fitViewOptions={{ duration: 500, nodes }}
        nodeTypes={nodeTypes}
        onConnect={onConnect}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
      >
        <Background />
        <MiniMap />
        <Controls
          position="bottom-center"
          onFitView={() => fitView({ duration: 0, padding: 0.2 })}
          fitViewOptions={{ duration: 1200 }}
          style={{ display: 'flex' }}
        />
      </ReactFlow>
    </React.Fragment>
  );
};
