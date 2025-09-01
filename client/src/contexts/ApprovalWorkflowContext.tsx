import React, { createContext, useCallback, useState } from 'react';

import { useDispatch } from 'react-redux';
import {
  Edge,
  getConnectedEdges,
  getIncomers,
  getOutgoers,
  MarkerType,
  Node,
  useEdgesState,
  useNodesState,
  useReactFlow,
  XYPosition
} from 'reactflow';
import { v4 as uuidV4 } from 'uuid';

import { getEdgeStyle } from '@/components/common/workflow/GetEdgeStyle';
import { getNodeStyle } from '@/components/common/workflow/GetNodeStyle';
import { emptyCondition } from '@/components/setup/priceRecipe/helper';
import { Mode } from '@/types/modal';
import { PriceProfileMode } from '@/types/setup';
import { RequiredApprovalStatus } from '@/types/workflow/workflow';

const position: XYPosition = { x: 0, y: 0 };
const startNodeId = 'id_' + uuidV4();
const taskGroupId = 'id_' + uuidV4();
const initialNodes: Node[] = [
  {
    id: startNodeId,
    type: 'startEvent',
    data: { label: 'Start', actionType: 'startEvent', conditions: [emptyCondition()] },
    position
  },
  {
    id: taskGroupId,
    type: 'taskGroup',
    data: { label: 'Add Task' },
    position: { x: position.x + 73.5, y: position.y + 120 }
  }
];

const initialEdges: Edge[] = [
  {
    id: 'id_' + uuidV4(),
    type: 'smoothstep',
    source: startNodeId,
    target: taskGroupId,
    animated: true,
    markerEnd: { type: MarkerType.Arrow }
  }
];

/* eslint-disable no-unused-vars */
type FlowContextType = {
  nodes: Node[];
  edges: Edge[];
  currentNode: Node | null;
  mode: any;
  formType: any;
  setNodes: (nodes: Node[]) => void; // Corrected return type to 'void'
  setEdges: (edges: Edge[]) => void; // Corrected return type to 'void'
  setCurrentNode: (node: Node) => void;
  handleDeleteNode: (node: Node) => void;
  setMode: (mode: Mode) => void;
  setFormType: (formType: PriceProfileMode) => void;
  onNodesChange: (node: any) => void;
  onEdgesChange: (edge: any) => void;
  onAddNode: (node: any) => void;
  generateNextPosition: (nd: any, incomer: any, extraX?: any) => void;
  onNodesDelete: (deleted: Node[]) => void;
};

const initState: FlowContextType = {
  nodes: initialNodes,
  edges: initialEdges,
  currentNode: null,
  mode: null,
  formType: null,
  setNodes: (nodes: Node[]) => {}, // Corrected return type to 'void'
  setEdges: (edges: Edge[]) => {}, // Corrected return type to 'void'
  setCurrentNode: (node: Node) => {},
  handleDeleteNode: (node: Node) => {}, // Corrected type for 'node' argument
  setMode: (mode: Mode) => {}, // Corrected type for 'mode' argument
  setFormType: (formType: PriceProfileMode) => {}, // Corrected type for 'formType' argument
  onNodesChange: (node: any) => {},
  onEdgesChange: (edge: any) => {},
  onAddNode: (node: any) => {},
  generateNextPosition: (nd: any, incomer: any, extraX?: any) => {},
  onNodesDelete: (deleted: Node[]) => {} // Corrected type for 'deleted' argument
};

const ApprovalWorkflowContext = createContext<FlowContextType>(initState);

let id = 1;
const getId = () => `${id++}`;
const CustomApprovalWorkflowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [currentNode, setCurrentNode] = useState<Node | null>(null);
  const [mode, setMode] = useState<Mode>();
  const [formType, setFormType] = useState<PriceProfileMode>();
  const dispatch = useDispatch();

  const { addNodes, setNodes: setNodesHook, addEdges, getNodes, getEdges, deleteElements } = useReactFlow();

  const onReplaceAction = (newNode: any, currentActionGroup: any) => {
    const replacementNode: any = getNodeStyle(
      newNode.type,
      newNode.config,
      {
        x: currentActionGroup.xPos,
        y: currentActionGroup.yPos
      },
      currentActionGroup.id
    );

    const incomer = getIncomers(currentActionGroup, getNodes(), getEdges())[0];
    const outgoers = getOutgoers(currentActionGroup, getNodes(), getEdges());

    replacementNode.position = generateNextPosition(replacementNode, incomer);

    const remainingNodes = getNodes().map((node: any) => {
      if (currentActionGroup.id === node.id) {
        return replacementNode;
      }

      const incomerNode = getIncomers(node, getNodes(), getEdges())[0];
      node.position = generateNextPosition(node, incomerNode);

      return node;
    });
    setNodes(remainingNodes);

    if (!currentActionGroup.data.isDraft) {
      actionContinue(replacementNode);
    } else {
      if (replacementNode.data.actionType === 'userTask') {
        const connectedEdges = getConnectedEdges(outgoers, getEdges());
        handleRequiredApproval(replacementNode, connectedEdges[0]);
      }
    }

    setTimeout(() => {
      const updatePosition: any = getNodes();
      const outcome: any = getOutgoers(replacementNode, updatePosition, getEdges())[0];
      setNodes(generateNextPositionForAll(outcome, replacementNode, updatePosition));
    }, 300);
  };

  const onAddNode = useCallback(
    (node: any, currentActionGroup?: any) => {
      if (currentActionGroup.data.isDraft) {
        onReplaceAction(node, currentActionGroup);
      } else {
        const incomer = getIncomers(currentActionGroup, getNodes(), getEdges())[0];
        deleteElements({
          nodes: getNodes().filter((n: any) => currentActionGroup.id === n.id)
        });
        if (currentActionGroup.data.requiredApprovalStatus) {
          node.config = {
            ...node.config,
            requiredApprovalStatus: currentActionGroup.data.requiredApprovalStatus
          };
        }
        let newNode = getNodeStyle(node.type, node.config, incomer.position);
        newNode.position = generateNextPosition(newNode, incomer);
        addNodes(newNode);
        setEdges(
          getEdges().map((edge: any) => {
            if (edge.target == currentActionGroup.id) {
              ((edge.target = newNode.id), (edge.animated = false));
            }
            return edge;
          })
        );
        if (newNode.type != 'endEvent') actionContinue(newNode);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [addNodes, deleteElements, setNodesHook, getNodes, getEdges, addEdges]
  );

  const getRequiredApprovalStatus = (node: any) => {
    if (node.data.actionType === 'userTask') {
      return {
        positive: { requiredApprovalStatus: RequiredApprovalStatus.APPROVED, label: 'Approve' },
        negative: { requiredApprovalStatus: RequiredApprovalStatus.REJECTED, label: 'Reject' }
      };
    }
    return {
      positive: { requiredApprovalStatus: RequiredApprovalStatus.TRUE, label: 'True' },
      negative: { requiredApprovalStatus: RequiredApprovalStatus.FALSE, label: 'False' }
    };
  };

  const handleRequiredApproval = (newNode: any, newEdge: any, newGroup: any = null) => {
    const approvalStatus = getRequiredApprovalStatus(newNode);

    newGroup &&
      (newGroup = {
        ...newGroup,
        data: {
          ...newGroup.data,
          requiredApprovalStatus: approvalStatus.positive.requiredApprovalStatus
        }
      });
    newEdge = {
      ...newEdge,
      ...{ edgeType: 'yes', label: approvalStatus.positive.label }
    };
    const newGroupFalseId = 'id_' + uuidV4();
    let newGroupFalse: any = getNodeStyle(
      'taskGroup',
      {
        label: 'Add Task',
        requiredApprovalStatus: approvalStatus.negative.requiredApprovalStatus
      },
      null,
      newGroupFalseId
    );
    newGroupFalse.position = generateNextPosition(newGroupFalse, newNode);
    addEdges([
      {
        ...getEdgeStyle(
          newNode.id,
          newGroupFalse.id,
          'e-animation-action-group__' + getId(),
          true,
          'no',
          approvalStatus.negative.label
        ),
        sourceHandle: 'no',
        targetHandle: 'no'
      },
      newEdge
    ]);
    addNodes(newGroup ? [newGroup, newGroupFalse] : newGroupFalse);
  };

  const actionContinue = (newNode: any) => {
    const newGroupId = 'id_' + uuidV4();
    let newGroup: any = getNodeStyle(
      'taskGroup',
      {
        label: 'Add Task'
      },
      null,
      newGroupId
    );
    newGroup.position = generateNextPosition(newGroup, newNode);

    let newEdge = getEdgeStyle(newNode.id, newGroup.id, 'e-animation-action-group__' + getId());

    if (newNode.data.actionType == 'userTask' || newNode.data.actionType == 'conditionTask') {
      handleRequiredApproval(newNode, newEdge, newGroup);
    } else {
      addNodes(newGroup);
      addEdges(newEdge);
    }
  };

  const hasRejectedParent = (node: any, nodes: any[], edges: any[]): boolean => {
    const incomers = getIncomers(node, nodes, edges);
    for (const incomer of incomers) {
      if (incomer?.data?.requiredApprovalStatus === RequiredApprovalStatus.REJECTED) {
        return true;
      }
      // Recursively check further up the tree
      if (hasRejectedParent(incomer, nodes, edges)) {
        return true;
      }
    }
    return false;
  };

  const deleteOutgoers = (node: any, remainingNodes: any[], remainingEdges: any[]) => {
    const outgoers = getOutgoers(node, remainingNodes, remainingEdges);
    if (node?.data?.actionType == 'serviceTask') {
      return { remainingNodes, remainingEdges };
    }
    outgoers.forEach((outgoer: any) => {
      const result = deleteOutgoers(outgoer, remainingNodes, remainingEdges);
      remainingNodes = result.remainingNodes;
      remainingEdges = result.remainingEdges;

      const isApproved = outgoer?.data?.requiredApprovalStatus === RequiredApprovalStatus.APPROVED;
      const isRejected = outgoer?.data?.requiredApprovalStatus === RequiredApprovalStatus.REJECTED;
      const isNotEndEvent = outgoer.type !== 'endEvent';
      const isDraft = outgoer.data.isDraft;

      if (isApproved) {
        // Remove requiredApprovalStatus from outgoer and delete 'Approve' label from edges
        const { requiredApprovalStatus, ...restOfData } = outgoer.data;
        outgoer = { ...outgoer, data: { ...restOfData } };
        remainingEdges.forEach((edge) => {
          if (edge.source === node.id && edge.label === 'Approve') {
            delete edge.label;
          }
        });
        if (
          hasRejectedParent(node, remainingNodes, remainingEdges) ||
          hasRejectedParent(outgoer, remainingNodes, remainingEdges)
        ) {
          const connectedEdges = getConnectedEdges([outgoer], remainingEdges);
          remainingEdges = remainingEdges.filter((edge) => !connectedEdges.includes(edge));
          remainingNodes = remainingNodes.filter((n) => n.id !== outgoer.id);
        }
        return;
      }

      if (
        hasRejectedParent(node, remainingNodes, remainingEdges) ||
        ((isRejected || isNotEndEvent || isDraft) && !isApproved)
      ) {
        // Remove outgoer and its connected edges for these conditions
        const connectedEdges = getConnectedEdges([outgoer], remainingEdges);
        remainingEdges = remainingEdges.filter((edge) => !connectedEdges.includes(edge));
        remainingNodes = remainingNodes.filter((n) => n.id !== outgoer.id);
      }
    });

    return { remainingNodes, remainingEdges };
  };

  const handleDeleteNode = (selectedNodeId?: any) => {
    let deletedNode: any = null;
    const listNodes = getNodes();
    const listEdges = getEdges();
    if (selectedNodeId) {
      deletedNode = listNodes.filter((node: any) => node.id === selectedNodeId)[0];
    } else {
      deletedNode = currentNode;
    }
    if (!deletedNode) return;
    if (deletedNode.type !== 'taskGroup') {
      let remainingNodes = listNodes;
      let remainingEdges = listEdges;

      // if (deletedNode.data.requiredApprovalStatus) {
      const result = deleteOutgoers(deletedNode, listNodes, listEdges);
      remainingNodes = result.remainingNodes;
      remainingEdges = result.remainingEdges;
      // }

      const outgoers = getOutgoers(deletedNode, remainingNodes, remainingEdges);

      let replacementNode: any = getNodeStyle(
        'taskGroup',
        {
          label: 'Add Task',
          ...(deletedNode.type !== 'endEvent' && outgoers.length > 0 && { isDraft: true }),
          ...(deletedNode.data.requiredApprovalStatus && {
            requiredApprovalStatus: deletedNode.data.requiredApprovalStatus
          })
        },
        {
          x: deletedNode.position.x + 73.5,
          y: deletedNode.position.y
        }
      );

      const updatedNodes: any = remainingNodes.map((node: any) =>
        deletedNode.id === node.id ? replacementNode : node
      );
      setNodes(updatedNodes);

      const filterEdgesCondition = (edge: any) => deletedNode.id == edge.source || deletedNode.id == edge.target;
      const updatedEdges = remainingEdges
        .filter((edge: any) => filterEdgesCondition(edge))
        .map((edge: any) => {
          if (filterEdgesCondition(edge)) {
            return {
              ...edge,
              source: deletedNode.id === edge.source ? replacementNode.id : edge.source,
              target: edge.target === deletedNode.id ? replacementNode.id : edge.target
            };
          }
          return edge;
        });
      setEdges(
        remainingEdges
          .concat(updatedEdges)
          .filter((edge: any) => !(deletedNode.id === edge.source || deletedNode.id === edge.target))
      );
    }
  };

  const getWidth = (node: any) => node.width ?? (node.type === 'taskGroup' ? 130 : 277);
  const getHeight = (node: any) => node.height ?? (node.type === 'taskGroup' ? 20 : 60);

  const generateNextPosition = (nd: any, incomer: any, extra?: any) => {
    let xPos = 0;
    let yPos = 0;
    if (nd.type !== 'startEvent') {
      const incomerWidth = getWidth(incomer);
      const incomerHeight = getHeight(incomer);
      const nodeWidth = getWidth(nd);
      const nodeHeight = getHeight(nd);
      if (
        nd.data.requiredApprovalStatus == RequiredApprovalStatus.REJECTED ||
        nd.data.requiredApprovalStatus == RequiredApprovalStatus.FALSE
      ) {
        xPos = incomer.position.x + incomerWidth + 90 + (extra ?? 0);
        yPos = incomer.position.y + incomerHeight / 2 - nodeHeight / 2;
      } else {
        xPos = incomer.position.x + incomerWidth / 2 - nodeWidth / 2;
        yPos = incomer.position.y + incomerHeight + 70 + (extra ?? 0);
      }
    }

    return { x: xPos, y: yPos };
  };

  const generateNextPositionForAll = (outcome: any, incomer: any, updatedNodes: any) => {
    if (outcome) {
      updatedNodes.forEach(
        (node: any) =>
          node.id === outcome.id && (node.position = outcome.position = generateNextPosition(outcome, incomer))
      );

      getOutgoers(outcome, updatedNodes, getEdges()).forEach((outcome2: any) => {
        outcome2.id !== outcome.id && generateNextPositionForAll(outcome2, outcome, updatedNodes);
      });
    }

    return updatedNodes;
  };

  const onNodesDelete = (deleted: any) => {
    const nodes = getNodes();
    const edges = getEdges();
    const nextNode: any = getOutgoers(deleted[0], nodes, edges);
    const requiredApprovalStatus = deleted[0].data.requiredApprovalStatus;
    setEdges(
      deleted.reduce((acc: any, node: any) => {
        const incomers = getIncomers(node, nodes, edges);
        const outgoers = getOutgoers(node, nodes, edges);
        const connectedEdges = getConnectedEdges([node], edges);
        let remainingEdges = acc.filter((edge: any) => !connectedEdges.includes(edge));
        const createdEdges = incomers.flatMap(({ id: source }: any) =>
          outgoers.map(({ id: target }: any) => {
            let incomerEdge = connectedEdges.find((edge: any) => edge.target === node.id);
            if (incomerEdge && incomerEdge.source === source) {
              incomerEdge.target = target;
              return incomerEdge;
            } else {
              return {
                id: 'id_' + uuidV4(),
                source,
                target,
                type: 'smoothstep',
                animated: false,
                labelStyle: { fill: 'black', fontWeight: 700 },
                style: {
                  strokeWidth: 1,
                  stroke: '#b1b1b1'
                },
                markerEnd: {
                  type: MarkerType.ArrowClosed,
                  width: 10,
                  height: 10,
                  color: '#b1b1b1'
                }
              };
            }
          })
        );
        const incomerIds = incomers.map((item: any) => item.id);
        remainingEdges = remainingEdges.filter(
          (edge: any) => !((incomerIds.includes(edge.source) && edge.target == node.id) || edge.source == node.id)
        );
        return [...remainingEdges, ...createdEdges];
      }, edges)
    );
    let newNodes = getNodes().filter((node: any) => node.id !== deleted[0].id);
    if (nextNode.length > 0) {
      newNodes = newNodes.map((node: any) => {
        const { isDraft, ...restOfData } = node.data;
        if (node.id == nextNode[0].id && requiredApprovalStatus) {
          node = {
            ...node,
            data: {
              ...restOfData,
              requiredApprovalStatus: requiredApprovalStatus
            }
          };
        }
        return node;
      });
    }
    setNodes(newNodes);
  };

  return (
    <ApprovalWorkflowContext.Provider
      value={{
        nodes,
        edges,
        currentNode,
        mode,
        formType,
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
        onNodesDelete
      }}
    >
      {children}
    </ApprovalWorkflowContext.Provider>
  );
};
export { ApprovalWorkflowContext, CustomApprovalWorkflowProvider };
