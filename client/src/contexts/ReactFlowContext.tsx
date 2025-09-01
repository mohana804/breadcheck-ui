'use client';
import React, { createContext, useCallback, useEffect, useState } from 'react';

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
import Tag from '@/components/workflow/custom/Tag';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import useAppSelector from '@/hooks/useAppSelector';
import { useGetMetabenchObjByNameQuery } from '@/redux/actions';
import { setIsSaved } from '@/redux/silces/workflow/workflowSlice';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

const position: XYPosition = { x: 0, y: 0 };

const initialNodes: Node[] = [
  {
    id: 'id_' + uuidV4(),
    type: 'addNewNode',
    data: { typeNode: 'add-trigger', label: 'Add Trigger' },
    position
  }
];

const initialEdges: Edge[] = [];

/* eslint-disable no-unused-vars */
type FlowContextType = {
  isDisableAddAction: boolean;
  nodes: Node[];
  edges: Edge[];
  currentNode: Node | null;
  mode: any;
  formType: any;
  event: string | null;
  setEvent: (event: string) => void;
  setDisableAddAction: (isDisableAddAction: boolean) => void; // Corrected return type to 'void'
  setNodes: (nodes: Node[]) => void; // Corrected return type to 'void'
  setEdges: (edges: Edge[]) => void; // Corrected return type to 'void'
  setCurrentNode: (node: Node) => void;
  onNodesDelete: (deleted: Node[]) => void;
  handleChangeActionId: (data: any, actionDraft: any) => void; // Consider specific types for 'data' and 'actionDraft'
  handleDeleteNode: (node: Node) => void;
  setMode: (mode: Mode) => void;
  setFormType: (formType: WorkflowMode) => void;
  onNodesChange: (node: any) => void;
  onEdgesChange: (edge: any) => void;
  onAddNode: (node: any) => void;
  generateNextPosition: (nd: any, incomer: any, extraX?: any) => void;
  handleOpenFirstConfig: () => void;
  getCurrentMetadata: (event: any) => [];
  checkIfIsMetadata: (event: any, value: string) => void;
  getStatusNode: (nodeId: string, card?: boolean) => void;
  getStatusTag: (status: string | undefined) => void;
  getHistoryNode: (nodeId: string) => void;
  collectParentEvents: (node: any) => void;
};

const initState: FlowContextType = {
  isDisableAddAction: false,
  nodes: initialNodes,
  edges: initialEdges,
  currentNode: null,
  mode: null,
  formType: null,
  event: null,
  setEvent: (event: string) => {},
  setDisableAddAction: (isDisableAddAction: boolean) => {}, // Corrected return type to 'void'
  setNodes: (nodes: Node[]) => {}, // Corrected return type to 'void'
  setEdges: (edges: Edge[]) => {}, // Corrected return type to 'void'
  setCurrentNode: (node: Node) => {},
  onNodesDelete: (deleted: Node[]) => {}, // Corrected type for 'deleted' argument
  handleChangeActionId: (data: any, actionDraft: any) => {}, // Adjust types as needed
  handleDeleteNode: (node: Node) => {}, // Corrected type for 'node' argument
  setMode: (mode: Mode) => {}, // Corrected type for 'mode' argument
  setFormType: (formType: WorkflowMode) => {}, // Corrected type for 'formType' argument
  onNodesChange: (node: any) => {},
  onEdgesChange: (edge: any) => {},
  onAddNode: (node: any) => {},
  generateNextPosition: (nd: any, incomer: any, extraX?: any) => {},
  handleOpenFirstConfig: () => {},
  getCurrentMetadata: (event: any) => [],
  checkIfIsMetadata: (event: any, value: string) => {},
  getStatusNode: (nodeId: string, card?: boolean) => {},
  getStatusTag: (status: string | undefined) => {},
  getHistoryNode: (nodeId: string) => {},
  collectParentEvents: (node: any) => {}
};
/* eslint-enable no-unused-vars */

const ReactFlowContext = createContext<FlowContextType>(initState);

let id = 1;
const getId = () => `${id++}`;
const CustomReactFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDisableAddAction, setDisableAddAction] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [currentNode, setCurrentNode] = useState<Node | null>(null);
  const [mode, setMode] = useState<Mode>();
  const [formType, setFormType] = useState<WorkflowMode>();
  const [event, setEvent] = useState<string | null>(null);
  const [account, setAccount] = useState<any>([]);
  const [contract, setContract] = useState<any>([]);
  const [quote, setQuote] = useState<any>([]);
  const historyDetail: any = useAppSelector((state) => state.workflow.historyDetail);
  const dispatch = useDispatch();

  const { addNodes, setNodes: setNodesHook, addEdges, getNodes, getEdges, deleteElements } = useReactFlow();

  const collectParentEvents = (node: any) => {
    let events = new Map();
    if (node) {
      let incomers = getIncomers(node, getNodes(), getEdges());
      while (incomers.length > 0) {
        const indexLoop = incomers.findIndex((node) => node.data.typeNode === 'Loop') ?? 0;
        const index = indexLoop === -1 ? 0 : indexLoop;
        if (incomers[index!].data.actionType === 'Get')
          events.set(incomers[index].data.object, {
            value: incomers[index].data.object,
            label: incomers[index].data.object
          });
        incomers = getIncomers(incomers[index], getNodes(), getEdges()) ?? [];
      }
    }
    return events.size > 0 ? events.values() : null;
  };

  const handleOpenFirstConfig = () => {
    setMode(Mode.Create);
    setFormType(WorkflowMode.TriggerConfig);
  };

  const accountDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Crm.account,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const contractDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const quoteDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Pricing.quote,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  useEffect(() => {
    if (accountDefQuery?.isSuccess) {
      setAccount(accountDefQuery?.data?.fieldDefinitions);
    }
  }, [accountDefQuery]);

  useEffect(() => {
    if (contractDefQuery?.isSuccess) {
      setContract(contractDefQuery?.data?.fieldDefinitions);
    }
  }, [contractDefQuery]);

  useEffect(() => {
    if (quoteDefQuery?.isSuccess) {
      setQuote(quoteDefQuery?.data?.fieldDefinitions);
    }
  }, [quoteDefQuery]);

  const getCurrentMetadata = (event: any) => {
    const fieldDefinitionsMap: any = {
      account,
      contract,
      quote
    };
    return event ?? fieldDefinitionsMap[event?.toLowerCase()];
  };

  const convertToTitleCase = (input: string) => {
    if (input.length === 0) return input;
    return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
  };

  const checkIfIsMetadata = (event: any, value: string) => {
    return getCurrentMetadata(event)?.some((metadata: any) => metadata.name.toLowerCase() === value.toLowerCase())
      ? `${convertToTitleCase(event)}.${value}`
      : `{${value}}`;
  };

  const getStatusNode = (nodeId: string, card?: boolean) => {
    const historyNode = getHistoryNode(nodeId);
    return card ? historyNode?.status.toLowerCase() + '-node' : (historyNode?.status ?? 'NOT RUNNING');
  };

  const getHistoryNode = (nodeId: string) => {
    return historyDetail?.details?.find((data: any) => data.nodeId === nodeId);
  };

  const getStatusTag = (status: string | undefined) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <Tag color="green" className="trigger-title">
            {status}
          </Tag>
        );
      case 'FAILED':
        return (
          <Tag color="red" className="trigger-title">
            {status}
          </Tag>
        );
      case 'ABORTED':
        return (
          <Tag color="gold" className="trigger-title">
            {status}
          </Tag>
        );
      default:
        return (
          <Tag color="grey" className="trigger-title">
            NOT RUNNING
          </Tag>
        );
    }
  };

  const onNodesDelete = (deleted: any) => {
    setEdges(
      deleted.reduce((acc: any, node: any) => {
        const incomers = getIncomers(node, getNodes(), getEdges());
        const outgoers = getOutgoers(node, getNodes(), getEdges());
        const connectedEdges = getConnectedEdges([node], getEdges());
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
      }, getEdges())
    );
    const newNodes = getNodes().filter((node: any) => node.id !== deleted[0].id);
    setNodes(newNodes);
  };

  const getTypeNode = (typeNode: any) => {
    switch (typeNode) {
      case 'action__Condition':
        return 'If';

      case 'action__Action':
        return 'Action';

      case 'action__Loop':
        return 'Loop';

      default:
        return 'EndEvent';
    }
  };

  const handleChangeActionId = (data: any, actionDraft: any) => {
    if (data.data.typeNode) {
      if (actionDraft.data.isActionDraft || actionDraft.data.isIfElseAction || actionDraft.data.isLoopAction)
        onReplaceAction(data, actionDraft);
      else onAddNode(data, actionDraft);
    }
  };

  const handleIfNode = (ifNode: any) => {
    const newGroupFalseId = 'id_' + uuidV4();
    let actionNode = getNodeStyle(
      'actionGroup',
      {
        typeNode: 'action__group',
        label: 'Action Group',
        parentId: ifNode.id,
        isAfterConditionNode: true,
        ...(!ifNode.data.isFalseNode ? { isFalseNode: true, isNoCase: true } : { isYesCase: true })
      },
      null,
      newGroupFalseId
    );

    actionNode.position = generateNextPosition(actionNode, ifNode);

    return {
      nodes: [actionNode],
      edges: [
        {
          ...(!ifNode.data.isFalseNode
            ? {
                ...getEdgeStyle(ifNode.id, newGroupFalseId, 'e-animation-action-group__' + getId(), true, 'no', 'No'),
                sourceHandle: 'no',
                targetHandle: 'no'
              }
            : {
                ...getEdgeStyle(ifNode.id, newGroupFalseId, 'e-animation-action-group__' + getId(), true, 'yes', 'Yes')
              })
        }
      ]
    };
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

  const generateNextPositionForLoop = (outcome: any, incomer: any, updatedNodes: any) => {
    if (outcome) {
      updatedNodes.forEach(
        (node: any) =>
          node.id === outcome.id && (node.position = outcome.position = generateNextPosition(outcome, incomer))
      );

      getOutgoers(outcome, updatedNodes, getEdges()).forEach((outcome2: any) => {
        outcome2.id !== outcome.id && generateNextPositionForLoop(outcome2, outcome, updatedNodes);
      });
    }

    return updatedNodes;
  };

  const handleLoopNode = (loopNode: any, outgoers?: any) => {
    let actionNode = getNodeStyle(
      'actionGroup',
      {
        isLoopAction: true,
        typeNode: 'action__group',
        label: 'Action Group',
        parentId: loopNode.id,
        ...(loopNode.data.isFalseNode && { isFalseNode: true })
      },
      null
    );

    actionNode.position = generateNextPosition(actionNode, loopNode);

    const actionGroupNode = getNodeStyle(
      'actionGroup',
      {
        typeNode: 'action__group',
        label: 'Action Group',
        ...(loopNode.data.isFalseNode && { isFalseNode: true })
      },
      null
    );

    actionGroupNode.position = generateNextPosition(actionGroupNode, loopNode, loopNode.data.isFalseNode ? 90 : 70);

    return {
      nodes: outgoers ? [actionNode] : [actionGroupNode, actionNode],
      edges: [
        {
          ...getEdgeStyle(loopNode.id, actionNode.id, 'e-animation-action-group__' + getId(), false),
          ...(loopNode.data.isFalseNode && { sourceHandle: 'no', targetHandle: 'no' })
        },
        {
          ...getEdgeStyle(
            actionNode.id,
            outgoers ? outgoers.id : actionGroupNode.id,
            'e-animation-action-group__' + getId(),
            false
          ),
          ...(loopNode.data.isFalseNode && { sourceHandle: 'no', targetHandle: 'no' })
        },
        {
          ...getEdgeStyle(actionNode.id, actionNode.id, 'e-animation-action-group__' + getId(), false),
          type: 'smart',
          ...(loopNode.data.isFalseNode && { sourceHandle: 'no', targetHandle: 'no' })
        }
      ]
    };
  };

  const onReplaceAction = (newNode: any, currentActionGroup: any) => {
    const replacementNode: any = getNodeStyle(
      'conditionNode',
      {
        typeNode: getTypeNode(newNode.data.typeNode),
        label: newNode.data.label
      },
      {
        x: currentActionGroup?.data?.isFalseNode ? currentActionGroup.xPos + 60 : 0,
        y: currentActionGroup.yPos
      },
      currentActionGroup.id
    );

    for (const [key, value] of Object.entries(currentActionGroup.data)) {
      if (key !== 'typeNode' && key !== 'label' && key !== 'isActionDraft') {
        replacementNode.data[key] = value;
      }
    }

    const incomer =
      getIncomers(currentActionGroup, getNodes(), getEdges()).find((node: any) => node.data.typeNode === 'Loop') ??
      getIncomers(currentActionGroup, getNodes(), getEdges())[0];

    replacementNode.position = generateNextPosition(replacementNode, incomer);

    if (getTypeNode(newNode.data.typeNode) === 'Loop') {
      let nodesData: any = [];
      let indexIfNode: number = 0;
      const remainingNodes = getNodes().map((node: any, index: number) => {
        if (currentActionGroup.id === node.id) {
          indexIfNode = index;
          const outgoers = getOutgoers(node, getNodes(), getEdges());
          const newEdges = getEdges().filter((edge: any) => edge.target !== outgoers[0].id);
          setEdges(newEdges);
          nodesData = handleLoopNode(replacementNode, outgoers[0]);
          return replacementNode;
        }
        return node;
      });
      remainingNodes.splice(indexIfNode, 0, ...nodesData.nodes);
      setNodes(remainingNodes);
      addEdges(nodesData.edges);
    } else if (getTypeNode(newNode.data.typeNode) === 'If') {
      let nodesData: any = [];
      let indexIfNode: number = 0;
      const remainingNodes = getNodes().map((node: any, index: number) => {
        if (currentActionGroup.id === node.id) {
          indexIfNode = index;
          const outgoers = getOutgoers(node, getNodes(), getEdges());
          const newEdges = getEdges().map((edge: any) => {
            if (edge.target === outgoers[0].id) {
              edge = {
                ...edge,
                ...(outgoers[0].data.typeNode === 'action__group' ? { animated: true } : {}),
                ...(replacementNode.data.isFalseNode
                  ? { edgeType: 'no', label: 'No' }
                  : { edgeType: 'yes', label: 'Yes' })
              };
            }
            return edge;
          });
          setEdges(newEdges);
          nodesData = handleIfNode(replacementNode);
          return replacementNode;
        }
        return node;
      });
      remainingNodes.splice(indexIfNode, 0, ...nodesData.nodes);
      setNodes(remainingNodes);
      addEdges(nodesData.edges);
    } else {
      const remainingNodes = getNodes().map((node: any) => {
        if (currentActionGroup.id === node.id) {
          return replacementNode;
        }

        const incomerNode = getIncomers(node, getNodes(), getEdges())[0];
        node.position = generateNextPosition(node, incomerNode);

        return node;
      });
      setNodes(remainingNodes);
    }
    if (currentActionGroup.data.isIfElseAction || currentActionGroup.data.isLoopAction) actionContinue(replacementNode);
    setTimeout(() => {
      const updatePosition: any = getNodes();
      const outcome: any =
        replacementNode.data.typeNode === 'Loop'
          ? getOutgoers(replacementNode, updatePosition, getEdges())[0]
          : getOutgoers(replacementNode, updatePosition, getEdges()).find((node) => !node.data.isLoopAction);
      setNodes(generateNextPositionForLoop(outcome, replacementNode, updatePosition));
    }, 300);
  };

  const onAddNode = useCallback(
    (node: any, currentActionGroup?: any) => {
      const typeNode = node.data.typeNode;
      let newNode: any;
      if (typeNode === 'add-trigger') {
        newNode = getNodeStyle('startEventNode', { typeNode: 'StartEvent', label: 'Trigger' }, position);

        setCurrentNode(newNode);
        handleOpenFirstConfig();

        actionContinue(newNode);
        dispatch(setIsSaved(false));
      } else if (typeNode.includes('action') && typeNode !== 'action__group' && typeNode !== 'action__group-draft') {
        const deleteActionGroupNode = getNodes().filter((n: any) => currentActionGroup.id === n.id);
        const incomers = getIncomers(deleteActionGroupNode[0], getNodes(), getEdges())[0];
        deleteElements({
          nodes: deleteActionGroupNode
        });
        newNode =
          getTypeNode(typeNode) === 'EndEvent'
            ? {
                id: 'id_' + uuidV4(),
                type: 'endEventNode',
                position: { x: currentActionGroup.xPos, y: currentActionGroup.yPos },
                data: {
                  typeNode: 'EndEvent',
                  label: getNodes()[0].data.label,
                  parentId: currentActionGroup.data.parentId,
                  ...(currentActionGroup.data.isFalseNode
                    ? {
                        isFalseNode: currentActionGroup.data.isFalseNode,
                        ...(incomers.data && incomers.data.typeNode === 'If'
                          ? { isAfterConditionNode: true, isNoCase: true }
                          : {})
                      }
                    : {
                        ...(incomers.data && incomers.data.typeNode === 'If'
                          ? { isAfterConditionNode: true, isYesCase: true }
                          : {})
                      })
                }
              }
            : {
                id: 'id_' + uuidV4(),
                type: 'conditionNode',
                position: { x: currentActionGroup.xPos, y: currentActionGroup.yPos },
                data: {
                  parentId: currentActionGroup.data.parentId,
                  ...(currentActionGroup.data.isFalseNode
                    ? {
                        isFalseNode: currentActionGroup.data.isFalseNode,
                        ...(incomers.data && incomers.data.typeNode === 'If'
                          ? { isAfterConditionNode: true, isNoCase: true }
                          : {})
                      }
                    : {
                        ...(incomers.data && incomers.data.typeNode === 'If'
                          ? { isAfterConditionNode: true, isYesCase: true }
                          : {})
                      }),
                  typeNode: getTypeNode(typeNode),
                  label: node.data.label
                }
              };
        const incomer: any = getIncomers(currentActionGroup, getNodes(), getEdges())[0];
        newNode.position = generateNextPosition(newNode, incomer);
        addNodes(newNode);
        setEdges(
          getEdges().map((edge: any) => {
            if (edge.target == deleteActionGroupNode[0].id) {
              ((edge.target = newNode.id), (edge.animated = false));
            }
            return edge;
          })
        );

        if (getTypeNode(typeNode) === 'Loop') {
          const loopData = handleLoopNode(newNode);
          addNodes(loopData.nodes);
          addEdges(loopData.edges);
        } else actionContinue(newNode);
        dispatch(setIsSaved(false));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [addNodes, deleteElements, setNodesHook, getNodes, getEdges, addEdges]
  );

  const actionContinue = (newNode: Node) => {
    if (newNode.data.typeNode !== 'EndEvent') {
      const newGroupId = 'id_' + uuidV4();
      let newGroup: any = getNodeStyle(
        'actionGroup',
        {
          typeNode: 'action__group',
          label: 'Action Group',
          parentId: newNode.data.parentId,
          ...(newNode.data.isFalseNode && newNode.data.typeNode !== 'If' && { isFalseNode: true })
        },
        null,
        newGroupId
      );
      newGroup.position = generateNextPosition(newGroup, newNode);
      const nextNode = getOutgoers(newNode, getNodes(), getEdges())[0];

      let newEdge = getEdgeStyle(newNode.id, newGroup.id, 'e-animation-action-group__' + getId());

      if (newNode.data.isIfElseAction) {
        newGroup = {
          ...newGroup,
          position: {
            x: newNode?.position?.x,
            y: newNode?.position?.y + 5
          },
          data: {
            ...newGroup.data,
            isIfElseAction: true,
            parentId: newNode.data.parentId
          }
        };

        let foundIndexNode = 0;
        let newNodes = getNodes().map((node: any, index: number) => {
          if (node.id === newNode.id) {
            foundIndexNode = index;
            return newNode;
          } else return node;
        });

        newNodes.splice(foundIndexNode, 0, newGroup);

        let newEdges = getEdges().map((edge: any) => ({
          ...edge,
          animated: false,
          source: edge.source === newNode.id && edge.target === nextNode.id ? newGroupId : edge.source
        }));
        setNodes(newNodes);
        setEdges(newEdges);
      } else if (newNode.data.isLoopAction) {
        if (newNode.data.typeNode === 'If') {
          const newGroupFalseId = 'id_' + uuidV4();
          newGroup = {
            ...newGroup,
            data: {
              ...newGroup.data,
              isLoopAction: true,
              parentId: newNode.data.parentId
            }
          };

          newGroup.position = generateNextPosition(newGroup, newNode);

          let newGroupFalse = {
            ...newGroup,
            data: {
              ...newGroup.data,
              parentId: newNode.id,
              isFalseNode: true
            },
            id: newGroupFalseId
          };
          newGroupFalse.position = generateNextPosition(newGroupFalse, newNode);
          let foundIndexNode = 0;
          let newNodes = getNodes().map((node: any, index: number) => {
            if (node.id === newNode.id) {
              foundIndexNode = index;
              return newNode;
            } else return node;
          });
          const nextNode = getOutgoers(newNode, getNodes(), getEdges())[0];
          console.log(nextNode);
          !nextNode?.data?.isLoopAction && newNodes.splice(foundIndexNode, 0, newGroup);
          newNodes = newNodes.concat([newGroupFalse]);
          const newFalseEdge = {
            ...getEdgeStyle(newNode.id, newGroupFalse.id, 'e-animation-action-group__' + getId(), true, 'no', 'No'),
            sourceHandle: 'no',
            targetHandle: 'no'
          };
          let newEdges = getEdges()
            .concat([newFalseEdge])
            .map((edge: any) => ({
              ...edge,
              animated: false,
              ...(nextNode?.data?.isLoopAction &&
                edge.source === newNode.id &&
                edge.label !== 'No' && { label: 'Yes', animated: false }),
              source:
                !nextNode?.data?.isLoopAction && edge.source === newNode.id && edge.label !== 'No'
                  ? newGroupId
                  : edge.source
            }));

          setNodes(newNodes);
          setTimeout(() => {
            const updatePosition: any = getNodes();
            const outcome: any = getOutgoers(newGroup, updatePosition, getEdges()).find(
              (node: any) => !node.data.isLoopAction
            );
            setNodes(generateNextPositionForLoop(outcome, newGroup, updatePosition));
          }, 50);

          setEdges(newEdges);
        } else {
          newGroup = {
            ...newGroup,
            data: {
              ...newGroup.data,
              isLoopAction: true,
              parentId: newNode.data.parentId
            }
          };

          newGroup.position = generateNextPosition(newGroup, newNode);

          let foundIndexNode = 0;
          let newNodes = getNodes().map((node: any, index: number) => {
            if (node.id === newNode.id) {
              foundIndexNode = index;
              return newNode;
            } else return node;
          });

          newNodes.splice(foundIndexNode, 0, newGroup);

          let newEdges = getEdges().map((edge: any) => ({
            ...edge,
            animated: false,
            source: edge.source === newNode.id && edge.label !== 'No' ? newGroupId : edge.source
          }));

          setNodes(newNodes);
          setTimeout(() => {
            const updatePosition: any = getNodes();
            const outcome: any = getOutgoers(newGroup, updatePosition, getEdges()).find(
              (node: any) => !node.data.isLoopAction
            );
            setNodes(generateNextPositionForLoop(outcome, newGroup, updatePosition));
          }, 50);

          setEdges(newEdges);
        }
      } else if (newNode.data.typeNode === 'If') {
        const newGroupFalseId = 'id_' + uuidV4();
        newGroup = {
          ...newGroup,
          data: {
            ...newGroup.data,
            parentId: newNode.id
          }
        };
        let newGroupFalse = {
          ...newGroup,
          data: {
            ...newGroup.data,
            parentId: newNode.id,
            isFalseNode: true
          },
          id: newGroupFalseId
        };
        newGroupFalse.position = generateNextPosition(newGroupFalse, newNode);
        addNodes([newGroup, newGroupFalse]);
        addEdges({
          ...getEdgeStyle(newNode.id, newGroupFalse.id, 'e-animation-action-group__' + getId(), true, 'no', 'No'),
          sourceHandle: 'no',
          targetHandle: 'no'
        });
        newEdge = {
          ...newEdge,
          ...{ edgeType: 'yes', label: 'Yes' }
        };
      } else {
        if (newNode.data.typeNode === 'StartEvent') setNodesHook([newNode, newGroup]);
        else addNodes([newGroup]);
      }

      newEdge = {
        ...newEdge,
        ...(newNode.data.typeNode !== 'If' && newNode.data.isFalseNode
          ? { sourceHandle: 'no', targetHandle: 'no' }
          : {}),
        ...(newNode.data.typeNode === 'If' && newNode.data.isLoopAction ? { label: 'Yes', animated: false } : {})
      };

      addEdges(newEdge);
    }
  };

  const handleDeleteNode = (selectedNodeId?: any) => {
    let deletedNode: any = null;
    if (selectedNodeId) {
      deletedNode = getNodes().filter((node: any) => node.id === selectedNodeId)[0];
    } else {
      deletedNode = currentNode;
    }
    if (!deletedNode) return;
    if (deletedNode.data.typeNode === 'StartEvent') return;
    const referenceNodes: any = getNodes().filter((node: any) => {
      if (deletedNode.data.typeNode === 'If' && deletedNode.data.isFalseNode) {
        return deletedNode.id === node.data?.parentId && !node.data?.isFalseNode;
      }
      return deletedNode.id === node.data?.parentId;
    });
    let lastNode: any = null;
    if (deletedNode.data.typeNode === 'Loop') {
      lastNode = referenceNodes[0];
    } else if (deletedNode.data.typeNode === 'If') {
      lastNode = referenceNodes.find((node: any) => node?.data?.typeNode === 'EndEvent' && !node?.data?.isFalseNode);
    }
    if (deletedNode.data.typeNode !== 'action__group') {
      let replacementNode: any = getNodeStyle(
        'actionGroup',
        deletedNode.data.typeNode === 'EndEvent'
          ? {
              typeNode: 'action__group',
              label: 'Action Group'
            }
          : {
              isActionDraft: true,
              typeNode: 'action__group-draft',
              label: 'Action Group'
            },
        {
          x: deletedNode.position.x + 73.5,
          y: deletedNode.position.y
        }
      );

      for (const [key, value] of Object.entries(deletedNode.data)) {
        if (
          ![
            'typeNode',
            'label',
            'isActionDraft',
            'displayName',
            'fields',
            'inputList',
            'expression',
            'formula',
            'formulaItems',
            'referenceObjects'
          ].includes(key)
        ) {
          replacementNode.data[key] = value;
        }
      }

      if (deletedNode.data.isIfElseAction) {
        replacementNode.data.isIfElseAction = deletedNode.data.isIfElseAction;
        replacementNode.data.parentId = deletedNode.data.parentId;
        delete replacementNode.data.isActionDraft;
      } else if (deletedNode.data.isLoopAction) {
        replacementNode.data.isLoopAction = deletedNode.data.isLoopAction;
        replacementNode.data.parentId = deletedNode.data.parentId;
        delete replacementNode.data.isActionDraft;
      }

      const referenceNodeIds = referenceNodes
        .filter((node: any) => !(node.type === 'endEventNode' && !node?.data?.isFalseNode))
        .map((node: any) => node.id);
      const remainingNodes: any = getNodes()
        .filter((node: any) => !referenceNodeIds.includes(node.id))
        .map((node: any) => (deletedNode.id === node.id ? replacementNode : node));
      setNodes(remainingNodes);
      const filterEdgesCondition = (edge: any) =>
        ((lastNode == null
          ? deletedNode.id === edge.source
          : (lastNode.id === edge.source && edge.data?.edgeType !== 'yes') || lastNode.id === edge.target) ||
          deletedNode.id === edge.target) &&
        edge.target !== edge.source &&
        !(deletedNode.data.typeNode === 'Loop' && edge.targetHandle === 'loop');
      const updatedEdges = getEdges()
        .filter((edge: any) => filterEdgesCondition(edge))
        .map((edge: any) => {
          if (filterEdgesCondition(edge)) {
            return {
              ...edge,
              source: (
                lastNode == null
                  ? deletedNode.id === edge.source
                  : lastNode.id === edge.source || lastNode.id === edge.target
              )
                ? replacementNode.id
                : edge.source,
              ...(deletedNode.id === edge.source && deletedNode.data.typeNode === 'If'
                ? { label: null, edgeType: null, animated: false }
                : {}),
              target: edge.target === deletedNode.id ? replacementNode.id : edge.target
            };
          }
          return edge;
        });
      setEdges(
        getEdges()
          .concat(updatedEdges)
          .filter(
            (edge: any) =>
              !(
                referenceNodeIds.includes(edge.source) ||
                (referenceNodeIds.includes(edge.target) && lastNode?.id !== edge.target) ||
                deletedNode.id === edge.source ||
                deletedNode.id === edge.target
              )
          )
      );
      dispatch(setIsSaved(false));
      setTimeout(() => {
        const updatePosition: any = getNodes();
        const outcome: any = getOutgoers(replacementNode, updatePosition, getEdges()).find(
          (node) => !node.data.isLoopAction
        );
        setNodes(generateNextPositionForLoop(outcome, replacementNode, updatePosition));
      }, 50);
    }
  };

  return (
    <ReactFlowContext.Provider
      value={{
        isDisableAddAction,
        nodes,
        edges,
        currentNode,
        mode,
        formType,
        event,
        setDisableAddAction,
        setNodes,
        setEdges,
        setCurrentNode,
        onNodesDelete,
        handleChangeActionId,
        handleDeleteNode,
        setMode,
        setFormType,
        onNodesChange,
        onEdgesChange,
        onAddNode,
        generateNextPosition,
        handleOpenFirstConfig,
        setEvent,
        getCurrentMetadata,
        checkIfIsMetadata,
        getStatusNode,
        getStatusTag,
        getHistoryNode,
        collectParentEvents
      }}
    >
      {children}
    </ReactFlowContext.Provider>
  );
};
export { ReactFlowContext, CustomReactFlowProvider };
