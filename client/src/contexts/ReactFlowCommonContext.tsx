import React, { createContext, useCallback, useState } from 'react';

import { DollarCircleOutlined, StarOutlined } from '@ant-design/icons';
import { Image } from 'antd';
import { find } from 'lodash';
import { useDispatch } from 'react-redux';
import {
  Edge,
  getConnectedEdges,
  getIncomers,
  getOutgoers,
  Node,
  useEdgesState,
  useNodesState,
  useReactFlow,
  XYPosition
} from 'reactflow';
import { v4 as uuidV4 } from 'uuid';

import { getEdgeStyle } from '@/components/common/workflow/GetEdgeStyle';
import { getNodeStyle } from '@/components/common/workflow/GetNodeStyle';
import Tag from '@/components/workflow/custom/Tag';
import { useGetAllContractsQuery, useGetAllCrmObjectsQuery } from '@/redux/actions';
import { crm_types } from '@/types/api';
import { Mode } from '@/types/modal';
import { PriceProfileMode } from '@/types/setup';

const position: XYPosition = { x: 0, y: 0 };

const initialNodes: Node[] = [
  {
    id: 'id_' + uuidV4(),
    type: 'addNewNode',
    data: { typeNode: 'add-trigger', label: 'Add List Price' },
    position
  }
];

const initialEdges: Edge[] = [];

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
  handleOpenFirstConfig: () => void;
  getIconNode: (nodeName: any) => void;
  getScopeName: (scope: string, scopeValue: string) => void;
  swapUpOrDown: (node: any, swapUp: boolean) => void;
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
  handleOpenFirstConfig: () => {},
  onNodesChange: (node: any) => {},
  onEdgesChange: (edge: any) => {},
  onAddNode: (node: any) => {},
  generateNextPosition: (nd: any, incomer: any, extraX?: any) => {},
  getIconNode: (nodeName: any) => {},
  getScopeName: (scope: string, scopeValue: string) => {},
  swapUpOrDown: (node: any, swapUp: boolean) => {}
};

const ReactFlowCommonContext = createContext<FlowContextType>(initState);

let id = 1;
const getId = () => `${id++}`;
const CustomReactFlowCommonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [currentNode, setCurrentNode] = useState<Node | null>(null);
  const [mode, setMode] = useState<Mode>();
  const [formType, setFormType] = useState<PriceProfileMode>();
  const dispatch = useDispatch();

  const { addNodes, setNodes: setNodesHook, addEdges, getNodes, getEdges, deleteElements } = useReactFlow();

  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  const allAccountsQuery: any = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });

  const getScopeName = (scope: string, scopeValue: string) => {
    let allScopeQuery = [];
    switch (scope) {
      case 'contract':
        allScopeQuery = allContractsQuery?.data?.data;
        break;
      case 'account':
        allScopeQuery = allAccountsQuery?.data?.data;
        break;
    }
    return find(allScopeQuery, (e) => e?.id === scopeValue)?.name;
  };

  const getIconNode = (nodeName: string) => {
    switch (nodeName) {
      case 'List Price':
      case 'CLP':
        return (
          <Tag color="orange" bordered={false} className="tag__icon">
            <DollarCircleOutlined color="orange" width={16} height={16} />
          </Tag>
        );
      case 'Reference Price':
        return (
          <Tag color="blue" bordered={false} className="tag__icon">
            <Image alt="Reference Price" src={'/icons/Reference-price.svg'} width={16} height={16} />
          </Tag>
        );
      case 'Contract Price':
      case 'Customer Price':
      case 'CP':
        return (
          <Tag color="purple" bordered={false} className="tag__icon">
            <Image alt="Contract Price" src={'/icons/Contract-price.svg'} width={16} height={16} />
          </Tag>
        );
      case 'Unit Price':
      case 'CUP':
        return (
          <Tag color="cyan" bordered={false} className="tag__icon">
            <Image alt="Unit Price" src={'/icons/Unit-price.svg'} width={16} height={16} />
          </Tag>
        );
      case 'Net Price':
      case 'CNP':
        return (
          <Tag color="green" bordered={false} className="tag__icon">
            <Image alt="Net Price" src={'/icons/Net-price.svg'} width={16} height={16} />
          </Tag>
        );
      default:
        return (
          <Tag color="yellow" bordered={false} className="tag__icon">
            <StarOutlined width={16} height={16} />
          </Tag>
        );
    }
  };

  const handleOpenFirstConfig = () => {
    setMode(Mode.Edit);
    setFormType(PriceProfileMode.PriceNode);
  };

  const getNextStepNode = (incomerNode: any) => {
    let nodeName = '';
    let sequence = 0;
    switch (incomerNode.data.pricePoint) {
      case 'List Price':
        nodeName = 'Reference Price';
        sequence = 1;
        break;
      case 'Reference Price':
        nodeName = 'Contract Price';
        sequence = 2;
        break;
      case 'Contract Price':
        nodeName = 'Unit Price';
        sequence = 3;
        break;
      case 'Unit Price':
        nodeName = 'Net Price';
        sequence = 4;
        break;
      case 'Net Price':
        nodeName = '';
        sequence = incomerNode.data.sequence;
        break;
    }
    const nextStepNode = {
      typeNode: 'StepNode',
      pricePoint: nodeName,
      sequence: sequence,
      pricingMethod: null,
      scope: null,
      scopeValue: null,
      priceSetting: null
    };
    return getNodeStyle('priceNode', nextStepNode, incomerNode.position);
  };

  const onAddNode = useCallback(
    (node: any) => {
      const typeNode = node.data.typeNode;
      let newNode: any;
      if (typeNode === 'add-trigger') {
        const listPriceNode = {
          typeNode: 'StartEvent',
          pricePoint: 'List Price',
          sequence: 0,
          scope: null,
          scopeValue: null,
          priceSetting: null
        };
        newNode = getNodeStyle('priceNode', listPriceNode, position);

        setCurrentNode(newNode);
        handleOpenFirstConfig();

        actionContinue(newNode);
        // dispatch(setIsSaved(false));
      } else if (typeNode == 'action__group') {
        const incomerNodes = getIncomers(node, getNodes(), getEdges());
        if (incomerNodes.length > 0) {
          const nextStepNode = {
            typeNode: 'StepNode',
            pricePoint: 'New Price Point',
            sequence: incomerNodes[0].data.sequence + 1,
            scope: null,
            scopeValue: null,
            priceSetting: null
          };
          newNode = getNodeStyle('priceNode', nextStepNode, incomerNodes[0].position);
          newNode.position = generateNextPosition(newNode, incomerNodes[0]);
          // if (newNode.data.pricePoint == '') {
          //   const incomerNode = JSON.parse(JSON.stringify(incomerNodes[0]));
          //   swapNodes(newNode, incomerNode);
          //   let remainingNodes = getNodes()
          //     .filter((nd) => nd.id != node.id)
          //     .map((node: any) => {
          //       if (incomerNode.id === node.id) {
          //         return incomerNode;
          //       }
          //       return node;
          //     });
          //   remainingNodes.push(newNode);
          //   setNodes(remainingNodes);
          // } else {
          deleteElements({
            nodes: [node]
          });
          addNodes(newNode);
          // }
          setEdges(
            getEdges().map((edge: any) => {
              if (edge.target == node.id) {
                ((edge.target = newNode.id), (edge.animated = false));
              }
              return edge;
            })
          );
          actionContinue(newNode);
        }
      } else if (typeNode == 'StartEvent' || typeNode == 'StepNode') {
        const outgoerNodes = getOutgoers(node, getNodes(), getEdges());
        if (
          node.data.pricePoint != 'Net Price' &&
          outgoerNodes.length > 0 &&
          outgoerNodes[0].data.typeNode == 'action__group'
        ) {
          onAddNode(outgoerNodes[0]);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [addNodes, deleteElements, setNodesHook, getNodes, getEdges, addEdges]
  );

  const swapNodes = (newNode: any, incomerNode: any) => {
    const newNodeData = newNode.data;
    newNode.data = incomerNode.data;
    newNode.data.sequence += 1;
    incomerNode.data = newNodeData;
  };

  const swapUpOrDown = (node: any, swapUp: boolean) => {
    if (swapUp) {
      const incomerNode = getIncomers(node, getNodes(), getEdges())[0];
      setNodes(swapNodeSequences(getNodes(), node.id, incomerNode.id));
    } else {
      const outgoerNode = getOutgoers(node, getNodes(), getEdges())[0];
      setNodes(swapNodeSequences(getNodes(), outgoerNode.id, node.id));
    }
  };

  const swapNodeSequences = (nodes: Node[], nodeId: string, targetNodeId: string) => {
    const nodeIndex = nodes.findIndex((n) => n.id === nodeId);
    const targetIndex = nodes.findIndex((n) => n.id === targetNodeId);

    if (nodeIndex === -1 || targetIndex === -1) {
      console.error('Nodes with given IDs not found');
      return nodes;
    }

    const targetData = { ...nodes[targetIndex].data, sequence: nodes[targetIndex].data.sequence + 1 };
    const nodeData = { ...nodes[nodeIndex].data, sequence: nodes[nodeIndex].data.sequence - 1 };

    if (nodeIndex === targetIndex) {
      return nodes;
    }

    nodes[nodeIndex].data = targetData;
    nodes[targetIndex].data = nodeData;

    [nodes[nodeIndex], nodes[targetIndex]] = [nodes[targetIndex], nodes[nodeIndex]]; // Corrected assignment

    return nodes;
  };

  const actionContinue = (newNode: any) => {
    const newGroupId = 'id_' + uuidV4();
    let newGroup: any = getNodeStyle(
      'nextStep',
      {
        typeNode: 'action__group',
        label: 'Next Step',
        parentId: newNode.data.parentId,
        ...(newNode.data.isFalseNode && newNode.data.typeNode !== 'If' && { isFalseNode: true })
      },
      null,
      newGroupId
    );
    newGroup.position = generateNextPosition(newGroup, newNode);

    let newEdge = getEdgeStyle(newNode.id, newGroup.id, 'e-animation-action-group__' + getId());
    if (newNode.data.typeNode === 'StartEvent') setNodesHook([newNode, newGroup]);
    else addNodes([newGroup]);
    addEdges(newEdge);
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
    const connectedEdges = getConnectedEdges([deletedNode], listEdges);
    const outgoers = getOutgoers(deletedNode, listNodes, listEdges);
    const outgoerEdge = connectedEdges.filter((edge) => edge.target == deletedNode.id)[0];
    const remainingNodes = listNodes
      .filter((node) => node.id !== deletedNode.id)
      .map((node) => {
        if (!outgoerEdge && node.id == outgoers[0].id) {
          node.data.typeNode = 'StartEvent';
        }
        return node;
      });
    const remainingEdges = listEdges
      .filter((edge) => edge.target !== outgoers[0].id)
      .map((edge) => {
        if (outgoerEdge && edge.id === outgoerEdge.id) {
          edge.target = outgoers[0].id;
        }
        return edge;
      });
    setNodes(remainingNodes);
    setEdges(remainingEdges);
  };

  const getWidth = (node: any) =>
    node.width ?? (node.data.typeNode === 'action__group' || node.data.typeNode === 'action__group-draft' ? 130 : 277);
  const getHeight = (node: any) =>
    node.height ?? (node.data.typeNode === 'action__group' || node.data.typeNode === 'action__group-draft' ? 20 : 60);

  const generateNextPosition = (nd: any, incomer: any, extra?: any) => {
    let xPos = 0;
    let yPos = 0;
    if (nd.data.typeNode !== 'StartEvent') {
      const incomerWidth = getWidth(incomer);
      const incomerHeight = getHeight(incomer);
      const nodeWidth = getWidth(nd);
      const nodeHeight = getHeight(nd);
      if (nd.data.isFalseNode) {
        xPos = incomer.position.x + incomerWidth + 90 + (extra ?? 0);
        yPos = incomer.position.y + incomerHeight / 2 - nodeHeight / 2;
      } else {
        if (nd.data.isLoopAction) {
          xPos = incomer.position.x;
          if (nd.data.typeNode === 'action__group') {
            xPos -= 65;
          }
          if (incomer.data.typeNode === 'Loop') {
            xPos += incomerWidth / 2;
          }
        } else {
          xPos = incomer.position.x + incomerWidth / 2 - nodeWidth / 2;
        }
        yPos = incomer.position.y + incomerHeight + 70 + (extra ?? 0);
      }
    }

    return { x: xPos, y: yPos };
  };

  return (
    <ReactFlowCommonContext.Provider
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
        handleOpenFirstConfig,
        getIconNode,
        getScopeName,
        swapUpOrDown
      }}
    >
      {children}
    </ReactFlowCommonContext.Provider>
  );
};
export { ReactFlowCommonContext, CustomReactFlowCommonProvider };
