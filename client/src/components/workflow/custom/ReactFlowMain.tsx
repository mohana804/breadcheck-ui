'use client';
import { useCallback, useContext, useEffect, useMemo } from 'react';

import { LayoutOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';
import {
  Background,
  BackgroundVariant,
  ControlButton,
  Controls,
  MiniMap,
  Node,
  addEdge,
  getIncomers,
  useKeyPress,
  useReactFlow
} from 'reactflow';

import ReactFlow from '@/components/workflow/custom/Reactflow';
import { SmartSmoothEdge } from '@/components/workflow/reactflow/edges/SmartStepSmoothEdges';
import ActionGroup from '@/components/workflow/reactflow/nodes/ActionGroup';
import AddNewNode from '@/components/workflow/reactflow/nodes/AddNewNode';
import ConditionNode from '@/components/workflow/reactflow/nodes/ConditionNode';
import EndEventNode from '@/components/workflow/reactflow/nodes/EndEventNode';
import StartEventNode from '@/components/workflow/reactflow/nodes/StartEventNode';
import useAppSelector from '@/hooks/useAppSelector';
import 'reactflow/dist/style.css';
import { WorkflowMode } from '@/types/workflow/workflow';

import EndNode from '../reactflow/nodes/approvalNodes/EndNode';
import StartEvent from '../reactflow/nodes/approvalNodes/StartEvent';
import TaskGroup from '../reactflow/nodes/approvalNodes/TaskGroup';
import TaskNode from '../reactflow/nodes/approvalNodes/TaskNode';
import NextStep from '../reactflow/nodes/NextStep';
import PriceNode from '../reactflow/nodes/PriceNode';

const edgeTypes = {
  smart: SmartSmoothEdge
};

export const ReactFlowMain = (props: any) => {
  const { isLoadingNodes, nodesData, reactFlowContext } = props;
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const {
    isDisableAddAction,
    nodes,
    edges,
    setNodes,
    setEdges,
    setCurrentNode,
    handleDeleteNode,
    setMode,
    setFormType,
    onNodesChange,
    onEdgesChange,
    onAddNode,
    generateNextPosition,
    handleOpenFirstConfig
  }: any = useContext(reactFlowContext);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const onConnect = useCallback((params: any) => setEdges(addEdge(params, edges)), [edges]);

  const deletePressed = useKeyPress(['Delete', 'Backspace']);

  useEffect(() => {
    if (workflowMode === WorkflowMode.EditMode) handleDeleteNode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deletePressed]);

  const autoLayout = () => {
    if (nodes.length <= 2) return;
    const listNodes = getNodes();
    const cloneNodes: any = listNodes.reverse();
    for (let i = 0; i < cloneNodes.length; i++) {
      let nd = cloneNodes[i];
      const incomer: any = getIncomers(nd, listNodes, getEdges())[0];
      nd.position = nd.positionAbsolute = generateNextPosition(nd, incomer);
    }
    setNodes(cloneNodes.reverse());
  };

  const nodeTypes = useMemo(
    () => ({
      startEventNode: (props: any) => <StartEventNode {...props} setMode={setMode} setFormType={setFormType} />,
      addNewNode: AddNewNode,
      actionGroup: (props: any) => <ActionGroup {...props} />,
      nextStep: (props: any) => <NextStep {...props} />,
      conditionNode: (props: any) => <ConditionNode {...props} />,
      endEventNode: (props: any) => <EndEventNode {...props} />,
      priceNode: (props: any) => <PriceNode {...props} />,
      taskGroup: (props: any) => <TaskGroup {...props} />,
      taskNode: (props: any) => <TaskNode {...props} />,
      endEvent: (props: any) => <EndNode {...props} />,
      startEvent: (props: any) => <StartEvent {...props} />
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isDisableAddAction]
  );

  const { setCenter, fitView, getNodes, getEdges } = useReactFlow();

  const onNodeClick = useCallback(
    (e: any, node: Node) => {
      if (workflowMode === WorkflowMode.HistoryMode || workflowMode === WorkflowMode.ViewMode) setCurrentNode(node);
      if (workflowMode !== WorkflowMode.EditMode) return;
      if (node.data.typeNode === 'add-trigger') {
        onAddNode(node);
        handleOpenFirstConfig();
        setTimeout(() => fitView({ duration: 1200, padding: 1 }), 100);
      } else if (node?.data?.typeNode?.includes('action')) {
        onAddNode(node);
        if (nodes.length <= 3) {
          setTimeout(() => {
            fitView({ duration: 1200, padding: 1 });
          }, 100);
        }
      } else if (!node?.data?.typeNode?.includes('add') && !node?.data?.typeNode?.includes('action')) {
        setCurrentNode(node);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setCenter, nodes, edges]
  );

  return (
    <ReactFlow
      deleteKeyCode={null}
      selectionKeyCode={null}
      multiSelectionKeyCode={null}
      disableKeyboardA11y={true}
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      nodesDraggable={workflowMode === WorkflowMode.EditMode}
      onConnect={onConnect}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={onNodeClick}
      fitView
      fitViewOptions={{
        duration: 1200,
        padding: isLoadingNodes ? 10 : 0.2,
        nodes: nodesData
      }}
      maxZoom={Infinity}
    >
      <Background variant={BackgroundVariant.Dots} />
      <MiniMap />
      <Controls
        className="react-flow__controls"
        position="bottom-center"
        onFitView={() => fitView({ duration: 0, padding: 0.2 })}
        showInteractive={false}
        fitViewOptions={{ duration: 1200 }}
      >
        {workflowMode === WorkflowMode.EditMode && (
          <Tooltip title="Auto Layout" placement="top">
            <ControlButton onClick={() => autoLayout()}>
              <LayoutOutlined />
            </ControlButton>
          </Tooltip>
        )}
      </Controls>
    </ReactFlow>
  );
};
