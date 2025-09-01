'use client';
import { useContext, useEffect, useState } from 'react';

import { LoginOutlined, SaveOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { useParams, useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { ReactFlowProvider, useReactFlow } from 'reactflow';

import Loading from '@/components/common/loading/Loading';
import { ReactFlowMain } from '@/components/workflow/custom/ReactFlowMain';
import WorkflowLayout from '@/components/workflow/WorkflowLayout';
import { CustomReactFlowProvider, ReactFlowContext } from '@/contexts/ReactFlowContext';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetWorkflowByIdQuery,
  usePublishWorkflowMutation,
  useSaveNodeConfigurationByIdMutation,
  useUpdateWorkflowMutation
} from '@/redux/actions/workflowAPI';
import { setIsSaved } from '@/redux/silces/workflow/workflowSlice';
import { WorkflowMode } from '@/types/workflow/workflow';
import 'reactflow/dist/style.css';

const Flow = () => {
  const router = useRouter();
  const { workflowId } = useParams();

  const {
    data: workflowByIdData,
    isLoading: isLoadingNodes,
    refetch: refetchData
  }: any = useGetWorkflowByIdQuery(workflowId || '');
  const [updateWorkflow, { isLoading: isLoadingUpdate }] = useUpdateWorkflowMutation();
  const [saveNodeConfigurationById] = useSaveNodeConfigurationByIdMutation();
  const [publishWorkflow, { isLoading: isLoadingPublish }] = usePublishWorkflowMutation();

  const [isDisablePublish, setDisablePublish] = useState(true);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);
  const isSaved = useAppSelector((state) => state.workflow.isSaved);
  const dispatch = useDispatch();

  const { currentNode, mode, formType, setNodes, setMode, setEdges }: any = useContext(ReactFlowContext);

  const { getNodes, getEdges } = useReactFlow();

  useEffect(() => {
    if (workflowByIdData?.nodes && workflowByIdData?.edges) {
      setNodes(workflowByIdData?.nodes);
      setDisablePublish(!workflowByIdData?.nodes?.some((nd: any) => nd.type === 'endEventNode'));
      setEdges(workflowByIdData?.edges);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workflowByIdData]);

  const onSave = async () => {
    const data = {
      id: workflowId,
      nodes: getNodes(),
      edges: getEdges()
    };

    const dataNodeConfigurations = {
      id: workflowId,
      data: {
        nodeConfigurations: mapToNodeConfigurations()
      }
    };
    await saveNodeConfigurationById(dataNodeConfigurations);
    const response: any = await updateWorkflow(data);
    dispatchResponseMessage({
      response,
      entity: 'Workflow',
      errorMessage: <>{response?.error?.data?.message}</>
    });
    refetchData();
    dispatch(setIsSaved(true));
  };

  const mapToNodeConfigurations = () => {
    const filteredTriggerNode = getNodes().filter((nd: any) => nd.data.typeNode === 'StartEvent')[0];

    const triggerConfiguration = {
      category: filteredTriggerNode.data.category,
      provider: filteredTriggerNode.data.provider,
      eventTopic: filteredTriggerNode.data.eventTopic
    };

    const handleReplaceExpression = (node: any) => {
      const referenceObjects = node?.data?.referenceObjects?.map((referenceObject: any) => referenceObject.apiName);
      const expression = node?.data?.expression;
      return (
        expression &&
        expression
          .split(' ')
          .map((text: any) => {
            if (referenceObjects.includes(text)) return `['${text}']`;
            switch (text) {
              case 'and':
                return '&&';
              case 'or':
                return '||';
              case 'equal':
                return '==';
              case 'notEqual':
                return '!=';
              case 'isGreaterOrEqual':
                return '>=';
              case 'isLessOrEqual':
                return '<=';
              case '(':
              case ')':
                return text;
            }
            return `'${text}'`;
          })
          .join(' ')
      );
    };

    const collectCondition = (node: any) => ({
      expression: handleReplaceExpression(node),
      referenceObjects: node.data.referenceObjects?.map((referenceObject: any) => referenceObject.apiName)
    });
    const collectAction = (node: any) => ({
      actionType: node.data.actionType,
      object: node.data.object,
      fields: node.data.fields?.map((item: any) => ({
        key: item.field.apiName,
        existingValue: '',
        newValue: item.value
      }))
    });

    return getNodes()
      .filter((nd: any) => nd.data.typeNode !== 'action__group')
      .map((node: any) => {
        switch (node.data.typeNode) {
          case 'StartEvent':
            return {
              workflowId: '',
              nodeId: node.id,
              triggerConfiguration,
              condition: null,
              action: null,
              errorConfiguration: {
                customMessage: "[Trigger]: It's a custom error"
              }
            };
          case 'If':
            return {
              workflowId: '',
              nodeId: node.id,
              triggerConfiguration,
              displayName: node.data.displayName,
              condition: collectCondition(node),
              action: null,
              errorConfiguration: {
                customMessage: "[Condition]: It's a custom error"
              }
            };
          case 'Action':
            return {
              workflowId: '',
              nodeId: node.id,
              triggerConfiguration,
              condition: null,
              displayName: node.data.displayName,
              action: collectAction(node),
              errorConfiguration: {
                customMessage: "[Action]: It's a custom error"
              }
            };
          case 'EndEvent':
            return {
              workflowId: '',
              nodeId: node.id,
              triggerConfiguration,
              condition: null,
              action: null,
              errorConfiguration: {
                customMessage: "[End]: It's a custom error"
              }
            };
          default:
            break;
        }
      });
  };

  const onPublish = async () => {
    const data = {
      id: workflowId,
      isPublished: true
    };

    const response: any = await publishWorkflow(data);
    dispatchResponseMessage({
      response,
      entity: 'Workflow',
      successMessage: <>{response?.data?.message}</>,
      errorMessage: <>{response?.error?.data?.message}</>
    });
  };

  return (
    <WorkflowLayout
      mode={mode}
      formType={formType}
      onBack={() => {
        router.push('/dashboard/workflow');
      }}
      breadcrumb={[{ title: 'Workflow', href: '/dashboard/workflow' }, { title: workflowByIdData?.name }]}
      getNodes={getNodes}
      setNodes={setNodes}
      editedData={currentNode}
      detail={workflowByIdData}
      onCloseModal={() => setMode(undefined)}
      {...(workflowMode === WorkflowMode.EditMode && {
        outlineButton: {
          icon: <SaveOutlined />,
          name: 'Save as draft',
          disable: isLoadingUpdate || isSaved
        },
        primaryButton: {
          icon: <LoginOutlined />,
          name: 'Publish',
          disable: isDisablePublish || isLoadingPublish
        },
        onClickPrimary: onPublish,
        onClickOutline: onSave
      })}
    >
      <div style={{ width: '100%', height: '100%' }}>
        {isLoadingNodes ? (
          <Flex className="size-full items-center justify-center">
            <Loading />
          </Flex>
        ) : (
          <ReactFlowMain
            isLoadingNodes={isLoadingNodes}
            nodesData={workflowByIdData?.data}
            reactFlowContext={ReactFlowContext}
          />
        )}
      </div>
    </WorkflowLayout>
  );
};

const WorkflowDetail = () => {
  return (
    <ReactFlowProvider>
      <CustomReactFlowProvider>
        <Flow />
      </CustomReactFlowProvider>
    </ReactFlowProvider>
  );
};
export default WorkflowDetail;
