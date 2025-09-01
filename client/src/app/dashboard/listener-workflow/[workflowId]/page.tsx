'use client';
import { useContext, useEffect } from 'react';

import { SaveOutlined } from '@ant-design/icons';
import { Flex, Spin } from 'antd';
import { useParams, useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { ReactFlowProvider, useReactFlow } from 'reactflow';

import ApprovalWorkflowLayout from '@/components/approval-workflow/ApprovalWorkflowLayout';
import { ReactFlowMain } from '@/components/workflow/custom/ReactFlowMain';
import { ApprovalWorkflowContext, CustomApprovalWorkflowProvider } from '@/contexts/ApprovalWorkflowContext';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import 'reactflow/dist/style.css';
import { useGetWorkflowByIdQuery, useUpdateWorkflowMutation } from '@/redux/actions/approvalWorkflowAPI';
import { setIsSaved, setObjectType } from '@/redux/silces/workflow/workflowSlice';
import { WorkflowMode } from '@/types/workflow/workflow';

const Flow = () => {
  const router = useRouter();
  const { workflowId } = useParams();

  const {
    data: workflowByIdData,
    isLoading: isLoadingNodes,
    refetch: refetchData
  }: any = useGetWorkflowByIdQuery(workflowId || '');
  const [updateWorkflow, { isLoading: isLoadingUpdate }] = useUpdateWorkflowMutation();

  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);
  const isSaved = useAppSelector((state) => state.workflow.isSaved);
  const dispatch = useDispatch();

  const { currentNode, mode, formType, setNodes, setMode, setEdges }: any = useContext(ApprovalWorkflowContext);

  const { getNodes, getEdges } = useReactFlow();

  useEffect(() => {
    if (workflowByIdData?.data?.nodes?.length > 0 && workflowByIdData?.data?.edges?.length > 0) {
      setNodes(workflowByIdData?.data?.nodes);
      setEdges(workflowByIdData?.data?.edges);
    }
    if (workflowByIdData?.data?.objectType) {
      dispatch(setObjectType(workflowByIdData?.data?.objectType));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workflowByIdData]);

  const onSave = async () => {
    const data = {
      ...workflowByIdData,
      nodes: getNodes(),
      edges: getEdges()
    };
    delete data.data;
    const response: any = await updateWorkflow({ payload: data, isListenerWorkflow: true });
    dispatchResponseMessage({
      response,
      entity: 'Approval Workflow',
      errorMessage: <>{response?.error?.data?.message}</>
    });
    refetchData();
    dispatch(setIsSaved(true));
  };

  return (
    <ApprovalWorkflowLayout
      mode={mode}
      formType={formType}
      onBack={() => {
        router.push('/dashboard/approval-workflow');
      }}
      breadcrumb={[
        { title: 'Approval Workflow', href: '/dashboard/approval-workflow' },
        { title: workflowByIdData?.name }
      ]}
      getNodes={getNodes}
      setNodes={setNodes}
      editedData={currentNode}
      detail={workflowByIdData}
      onCloseModal={() => setMode(undefined)}
      {...(workflowMode === WorkflowMode.EditMode && {
        outlineButton: {
          icon: <SaveOutlined />,
          name: 'Save',
          disable: isLoadingUpdate || isSaved
        },
        onClickOutline: onSave
      })}
    >
      <div style={{ width: '100%', height: '100%' }}>
        {isLoadingNodes ? (
          <Flex className="size-full items-center justify-center">
            <Spin />
          </Flex>
        ) : (
          <ReactFlowMain
            isLoadingNodes={isLoadingNodes}
            nodesData={workflowByIdData}
            reactFlowContext={ApprovalWorkflowContext}
          />
        )}
      </div>
    </ApprovalWorkflowLayout>
  );
};

const WorkflowDetail = () => {
  return (
    <ReactFlowProvider>
      <CustomApprovalWorkflowProvider>
        <Flow />
      </CustomApprovalWorkflowProvider>
    </ReactFlowProvider>
  );
};
export default WorkflowDetail;
