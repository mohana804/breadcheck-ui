'use client';

import React, { useContext, useEffect, useState } from 'react';

import { EditFilled, LoginOutlined, ReloadOutlined, SaveOutlined } from '@ant-design/icons';
import { isEmpty, map } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { Edge, Node, ReactFlowProvider, useReactFlow } from 'reactflow';
import { v4 as uuidV4 } from 'uuid';

import { getEdgeStyle } from '@/components/common/workflow/GetEdgeStyle';
import { getNodeStyle } from '@/components/common/workflow/GetNodeStyle';
import PriceProfileLayout from '@/components/setup/priceProfile/PriceProfileLayout';
import { ReactFlowMain } from '@/components/workflow/custom/ReactFlowMain';
import Tag from '@/components/workflow/custom/Tag';
import { ApiPathNames } from '@/constants/entity';
import { CustomReactFlowCommonProvider, ReactFlowCommonContext } from '@/contexts/ReactFlowCommonContext';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetDiagramProfileByIdMutation,
  useGetSetupObjectQuery,
  useUpdateDiagramProfileMutation,
  useUpsertDiagramProfileMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { setWorkflowMode } from '@/redux/silces/workflow/workflowSlice';
import { Mode } from '@/types/modal';
import { PriceProfileMode } from '@/types/setup';
import { WorkflowMode } from '@/types/workflow/workflow';
import 'reactflow/dist/style.css';

type Props = { params: Params };

const Flow: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { priceProfileId } = params;
  const searchParams = useSearchParams();

  const [editedData, setEditedData] = useState<any>();
  const [diagramProfileId, setDiagramProfileId] = useState<any>();
  const [publishedDiagram, setPublishedDiagram] = useState<any>();

  const {
    mode,
    formType,
    setFormType,
    setNodes,
    setMode,
    setEdges,
    currentNode,
    onAddNode,
    onNodesChange,
    nodes: currentNodes,
    edges: currentEdges
  }: any = useContext(ReactFlowCommonContext);

  const { getNodes } = useReactFlow();

  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const [upsertDiagramProfile] = useUpsertDiagramProfileMutation();
  const [updateDiagramProfile] = useUpdateDiagramProfileMutation();
  const [upsertProfile] = useUpsertSetupObjectMutation();
  const profileByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.priceProfile}/${priceProfileId}` },
    { skip: !priceProfileId }
  );

  const [diagramProfileById] = useGetDiagramProfileByIdMutation();

  useEffect(() => {
    if (searchParams.get('m') == WorkflowMode.EditMode) {
      dispatch(setWorkflowMode(WorkflowMode.EditMode));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const initPositionNodes = (previousNode: any) => {
    return { x: 0, y: previousNode ? previousNode.position.y + 150 : 0 };
  };

  const generateListStepNodes = (data: any) => {
    let previousNode: any = null;
    let nodes: any[] = [];
    let edges: any[] = [];
    if (data?.steps?.length > 0) {
      data?.steps?.forEach((node: any) => {
        const initNode = initPositionNodes(previousNode);
        const newNode = getNodeStyle('priceNode', node, initNode);
        nodes.push(newNode);
        if (previousNode != null) {
          let newEdge = getEdgeStyle(previousNode.id, newNode.id, 'e-animation-action-group__' + uuidV4(), false);
          edges.push(newEdge);
        }
        previousNode = newNode;
      });
      let nextStepNode: any = getNodeStyle(
        'nextStep',
        {
          typeNode: 'action__group',
          label: 'Next Step'
        },
        null,
        'id_' + uuidV4()
      );
      const lastNode = nodes[nodes.length - 1];
      nextStepNode.position = { x: 74, y: lastNode.position.y + 150 };
      const nextStepEdge = getEdgeStyle(lastNode.id, nextStepNode.id, 'e-animation-action-group__' + uuidV4());
      nodes.push(nextStepNode);
      edges.push(nextStepEdge);
    } else {
      return { nodes: currentNodes, edges: currentEdges };
    }
    return { nodes, edges };
  };

  const formatData = async () => {
    const stepsToNodes = generateListStepNodes(profileByIdQuery?.data);
    setPublishedDiagram(stepsToNodes);
    const response: any = await diagramProfileById({
      id: priceProfileId
    });
    const error = response?.error;
    if (error) {
      if (error.status === 500 && error.data?.data.includes('PriceProfileDiagram not found with id: ')) {
        const payload = {
          profileId: priceProfileId,
          nodes: stepsToNodes.nodes,
          edges: stepsToNodes.edges
        };
        const diagram: any = await upsertDiagramProfile({
          payload
        });
        diagram?.data?.nodes?.length > 0 && setNodes(diagram?.data?.nodes);
        setEdges(diagram?.data?.edges);
        setEditedData(profileByIdQuery);
        setDiagramProfileId(diagram?.data?.id);
      }
    } else {
      const data = response?.data?.data;
      data.nodes.length > 0 && setNodes(data.nodes);
      setEdges(data.edges);
      setEditedData(profileByIdQuery);
      setDiagramProfileId(data.id);
    }
  };

  useEffect(() => {
    if (profileByIdQuery.isSuccess) {
      formatData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileByIdQuery]);

  // const handleEditProfile = () => {
  //   setMode(Mode.Edit);
  //   setEditedData(profileByIdQuery?.data);
  // };

  // const handleDeleteProfile = () => {
  //   setMode(Mode.Delete);
  //   setEditedData(null);
  // };

  const onSave = (status: string, reset: boolean) => {
    let payload: any = JSON.parse(JSON.stringify(editedData.data));
    const finalNodes: Node[] = JSON.parse(
      JSON.stringify(status === 'published' && !reset ? getNodes() : publishedDiagram.nodes)
    );
    console.log({ finalNodes });
    payload.steps = finalNodes
      .sort((a, b) => a.data.sequence - b.data.sequence)
      .filter((node) => node.type == 'priceNode')
      .map((node) => {
        node?.data?.typeNode && delete node?.data?.typeNode;

        const conditionFlow = node.data.conditionFlow;
        const priceProfileMethods: any[] = [];
        if (!isEmpty(conditionFlow)) {
          const { nodes, edges }: { nodes: Node[]; edges: Edge[] } = conditionFlow;
          nodes.forEach((n) => {
            if (n.type == 'condition') {
              const { data } = n.data;
              const resultNode = edges
                .filter((e) => e.source == n.id)
                .map((e) => nodes.find((n) => n.id == e.target))
                .filter((n) => n?.type == 'result')[0];

              const actions = resultNode
                ? map(resultNode.data.data.actions, (act) => {
                    return {
                      pricingMethod: act.pricingSetting,
                      pliField: act.pliValue ?? null,
                      priceProfileRecipes: map(act.configurations, (conf, sequence) => ({ ...conf, sequence }))
                    };
                  })
                : [];

              priceProfileMethods.push({
                pricingMethod: data.pricingSetting,
                pricingCondition: `${data.pricingSetting}${data.pliValue ? `.${data.pliValue}` : ''}${data.operator}${data.value}`,
                pliField: data.pliValue ?? null,
                actions
              });
            }
          });
        }

        return { ...node.data, priceProfileMethods };
      });
    payload.status = status;
    handleSubmit(payload, reset);
  };

  const handleSubmit = async (payload: any, reset: boolean = false) => {
    const response: any = await upsertProfile({
      // getByIdPathName: ApiPathNames.Setup.priceProfile,
      getAllPathName: ApiPathNames.Setup.priceProfile,
      pathName: ApiPathNames.Setup.priceProfile,
      payload
    });
    const payloadDiagram = {
      profileId: priceProfileId,
      nodes: reset ? publishedDiagram.nodes : currentNodes,
      edges: reset ? publishedDiagram.edges : currentEdges
    };
    await updateDiagramProfile({
      id: diagramProfileId,
      payload: payloadDiagram
    });
    dispatchResponseMessage({ response, entity: 'Price Profile', name: payload?.name });
  };

  const getStatus = () => {
    if (profileByIdQuery?.data) {
      switch (profileByIdQuery?.data?.status) {
        case 'published':
          return (
            <Tag color="green" className="trigger-title">
              {profileByIdQuery?.data?.status?.toUpperCase()}
            </Tag>
          );
        default:
          return (
            <Tag color="geekblue" className="trigger-title">
              DRAFT
            </Tag>
          );
      }
    } else {
      return <></>;
    }
  };

  return (
    <>
      <PriceProfileLayout
        {...(workflowMode === WorkflowMode.EditMode && {
          outlineButton: {
            icon: <SaveOutlined />,
            name: 'Save as draft',
            disable: false
          },
          primaryButton: {
            icon: <LoginOutlined />,
            name: 'Publish',
            disable: false
          },
          resetButton: {
            icon: <ReloadOutlined />,
            name: 'Reset',
            disable: false
          },
          onClickOutline: () => onSave('draft', false),
          onClickPrimary: () => onSave('published', false),
          onClickReset: () => onSave('published', true)
        })}
        mode={mode}
        editedData={currentNode}
        getNodes={getNodes}
        setNodes={setNodes}
        onAddNode={onAddNode}
        formType={formType}
        onBack={() => router.push('/dashboard/setup/priceProfile')}
        breadcrumb={[
          { title: 'Price Profile', href: '/dashboard/setup/priceProfile' },
          { title: profileByIdQuery?.data?.name }
        ]}
        priceProfile={editedData}
        detailName={profileByIdQuery?.data?.name}
        onCloseModal={() => setMode(undefined)}
        desc={
          <div className="group">
            {getStatus()}
            <EditFilled
              width={16}
              height={16}
              className="text-gray-500 group-hover:text-red-500"
              onClick={() => {
                setMode(workflowMode === WorkflowMode.ViewMode ? Mode.View : Mode.Edit);
                setFormType(PriceProfileMode.Scope);
              }}
            />
          </div>
        }
      >
        <ReactFlowMain
          onNodesChange={onNodesChange}
          isLoadingNodes={profileByIdQuery?.isLoading}
          nodesData={profileByIdQuery?.data}
          reactFlowContext={ReactFlowCommonContext}
        />
      </PriceProfileLayout>
    </>
  );
};

const PriceProfileDetail: React.FC<Props> = (props: any) => {
  return (
    <ReactFlowProvider>
      <CustomReactFlowCommonProvider>
        <Flow {...props} />
      </CustomReactFlowCommonProvider>
    </ReactFlowProvider>
  );
};
export default PriceProfileDetail;
