'use client';
import React, { useContext, useEffect, useState } from 'react';

import { Button } from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { map } from 'lodash';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import { ApiPathNames } from '@/constants/entity';
import { ApprovalWorkflowContext } from '@/contexts/ApprovalWorkflowContext';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import useFilterTemplate from '@/hooks/useFilterTemplate';
import { useGetAllRbacObjectsQuery } from '@/redux/actions';
import {
  useApprovePipelineStepMutation,
  useCreateApprovalMatricesMutation,
  useCreateWorkflowMutation,
  useDeleteApprovalMatricesByIdMutation,
  useDeleteWorkflowByIdMutation,
  useExecuteWorkflowMutation,
  useReassignMutation
} from '@/redux/actions/approvalWorkflowAPI';
import { setIsSaved, setWorkflowMode } from '@/redux/silces/workflow/workflowSlice';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

import ModalConfirm from '../common/modal/ModalConfirm';
import CommonPageLayout from '../common/page/CommonPageLayout';
import Tag from '../workflow/custom/Tag';
import ApprovalMatrixModal from '../workflow/modal/approvalModals/ApprovalMatrixModal';
import ApprovalModal from '../workflow/modal/approvalModals/ApprovalModal';
import ApprovalWorkflowModal from '../workflow/modal/approvalModals/ApprovalWorkflowModal';
import ConditionTaskModal from '../workflow/modal/approvalModals/ConditionTaskModal';
import ExecuteWorkflowModal from '../workflow/modal/approvalModals/ExecuteWorkflowModal';
import ReassignModal from '../workflow/modal/approvalModals/ReassignModal';
import ServiceTaskModal from '../workflow/modal/approvalModals/ServiceTaskModal';
import StartEventModal from '../workflow/modal/approvalModals/StartEvenModal';
import UserTaskModal from '../workflow/modal/approvalModals/UserTaskModal';

type IHeadingButton = {
  icon?: React.ReactNode;
  name: React.ReactNode;
  disable?: boolean;
};

type Props = {
  mode?: Mode;
  formType?: WorkflowMode;
  editedData?: any;
  children: React.ReactNode;
  breadcrumb?: ItemType[];
  detail?: any;
  primaryButton?: IHeadingButton;
  outlineButton?: IHeadingButton;

  getNodes?: () => any;
  setNodes?: (nodes: any[]) => any; // eslint-disable-line
  onBack?: () => any;
  onCloseModal?: () => any;
  onRefetchData?: () => any;
  onClickPrimary?: () => any;
  onClickOutline?: () => any;
};

const ApprovalWorkflowLayout: React.FC<Props> = (props) => {
  const {
    mode: modeProp,
    formType: formTypeProp,
    editedData,
    children,
    breadcrumb,
    detail,
    primaryButton,
    outlineButton,
    setNodes,
    getNodes,
    onBack,
    onCloseModal,
    onRefetchData,
    onClickPrimary,
    onClickOutline
  } = props;
  const router = useRouter();

  const [mode, setMode] = useState<Mode>();
  const [formType, setFormType] = useState<WorkflowMode>();
  const [createWorkflow] = useCreateWorkflowMutation();
  const [deleteWorkflowById] = useDeleteWorkflowByIdMutation();
  const [deleteApprovalMatricesById] = useDeleteApprovalMatricesByIdMutation();
  const [executeWorkflow] = useExecuteWorkflowMutation();
  const [createApprovalMatrices] = useCreateApprovalMatricesMutation();
  const [reassign] = useReassignMutation();
  const dispatch = useDispatch();
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);
  const historyDetail: any = useAppSelector((state) => state.workflow.historyDetail);
  const { getStatusTag }: any = useContext(ApprovalWorkflowContext);
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const [approvePipelineStep] = useApprovePipelineStepMutation();
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (allUsersQuery?.isSuccess) {
      setUsers(allUsersQuery?.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allUsersQuery]);

  const { data: filteredData } = useFilterTemplate({
    type: 'Approval'
  });

  const mappedTemplate = () =>
    map(filteredData, (template: any) => {
      return { value: template.type, label: template.type };
    });

  const mappedUser = (users: any, email: boolean) =>
    map(users, (user: any) => {
      return { value: email ? user?.email : user?.id, label: `${user?.firstName || ''} ${user?.lastName || ''}` };
    });

  useEffect(() => {
    setMode(modeProp);
  }, [modeProp]);

  useEffect(() => {
    setFormType(formTypeProp);
  }, [formTypeProp]);

  const handleAddWorkflow = () => {
    setMode(Mode.Create);
    setFormType(WorkflowMode.Workflow);
  };

  const handleSubmit = async (fields: any) => {
    const { name } = fields;
    const payload = {
      ...fields,
      nodes: [],
      edges: []
    };

    const response: any = await createWorkflow({
      payload,
      isListenerWorkflow: formType === WorkflowMode.ListenerWorkflow
    });
    const responseData: any = response?.data;
    if (responseData.statusCode === 200 && responseData.data?.id) {
      if (mode === Mode.Create) {
        if (formType === WorkflowMode.ListenerWorkflow)
          router.push(`/dashboard/listener-workflow/${responseData.data?.id}`);
        else router.push(`/dashboard/approval-workflow/${responseData.data?.id}`);
      }
      onRefetchData?.();
      dispatch(setWorkflowMode(WorkflowMode.EditMode));
    }
    dispatchResponseMessage({ response, entity: 'Approval Workflow', name });
    handleCloseModal();
  };

  const handleTaskSubmit = async (fields: any) => {
    setNodes?.(editNode({ ...fields }));
    dispatchResponseMessage({
      response: '',
      entity: 'Approval Workflow',
      messageType: 'info',
      name: '',
      infoMessage: <>Submit success!</>
    });
    dispatch(setIsSaved(false));
    handleCloseModal();
  };

  const handleApprovalMatrixSubmit = async (payload: any) => {
    const response: any = await createApprovalMatrices(payload);
    dispatchResponseMessage({
      response: '',
      entity: 'Approval Matrix',
      messageType: response.status !== 'FAILED' ? 'info' : 'error',
      name: '',
      infoMessage: <>{response.message}</>
    });
    onRefetchData?.();
    handleCloseModal();
  };

  const handleExecuteWorkflowSubmit = async (payload: any) => {
    payload.objectId = payload.objectId.trim();
    const response: any = await executeWorkflow(payload);
    dispatchResponseMessage({
      response: '',
      entity: 'Execute Workflow',
      messageType: response.status !== 'FAILED' ? 'info' : 'error',
      name: '',
      infoMessage: <>{response.message}</>
    });
    onRefetchData?.();
    handleCloseModal();
  };

  const handleCloseModal = () => {
    setMode(undefined);
    onCloseModal?.();
  };

  const handleConfirmDelete = async () => {
    const { id, name } = editedData;

    const response: any = await deleteWorkflowById({ id });
    dispatchResponseMessage({ response, entity: 'Approval Workflow', type: 'delete', name });
    onRefetchData?.();
    handleCloseModal();
    if (onBack) onBack();
  };

  const handleConfirmDeleteApprovalMatrix = async () => {
    const { id, name } = editedData;

    const response: any = await deleteApprovalMatricesById({ id });
    dispatchResponseMessage({ response, entity: 'Approval Matrix', type: 'delete', name });
    onRefetchData?.();
    handleCloseModal();
    if (onBack) onBack();
  };

  const editNode = (values: Object) => {
    return getNodes?.().map((nd: any) => {
      if (nd.id === editedData.id) {
        nd.data = {
          ...nd.data,
          ...values
        };
      }
      return nd;
    });
  };

  const handleReassign = async (fields: any) => {
    const { id, name } = editedData;
    const { newAssigneeId } = fields;

    const response: any = await reassign({ id, newAssigneeId });
    dispatchResponseMessage({ response, entity: 'Approval Workflow', name });
    onRefetchData?.();
    handleCloseModal();
    if (onBack) onBack();
  };

  const handleApproval = async (fields: any) => {
    const { id } = editedData;

    const response: any = await approvePipelineStep({ pipelineId: id, payload: fields });
    dispatchResponseMessage({ response, entity: 'Approval Workflow' });
    onRefetchData?.();
    handleCloseModal();
    if (onBack) onBack();
  };

  const getStatusWorkflow = () => {
    if (detail) {
      switch (detail?.status) {
        case 'PUBLISHED':
          return (
            <Tag color="green" className="trigger-title">
              {detail?.status}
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
      {mode && (formType === WorkflowMode.Workflow || formType === WorkflowMode.ListenerWorkflow) && (
        <ApprovalWorkflowModal
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
        />
      )}
      {mode === Mode.Delete && (formType === WorkflowMode.Workflow || formType === WorkflowMode.ListenerWorkflow) && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={editedData?.name}
          entity={formType === WorkflowMode.ListenerWorkflow ? 'Listener Workflow' : 'Approval Workflow'}
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}
      {mode && formType === WorkflowMode.UserTask && (
        <UserTaskModal
          editedData={editedData?.data}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleTaskSubmit}
          userIds={mappedUser(users, false)}
        />
      )}

      {mode && formType === WorkflowMode.ServiceTask && (
        <ServiceTaskModal
          editedData={editedData?.data}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleTaskSubmit}
          userIds={mappedUser(users, true)}
          templates={mappedTemplate}
        />
      )}

      {mode && formType === WorkflowMode.ConditionTask && (
        <ConditionTaskModal
          editedData={editedData?.data}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleTaskSubmit}
        />
      )}

      {mode && formType === WorkflowMode.StartEvent && (
        <StartEventModal
          editedData={editedData?.data}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleTaskSubmit}
        />
      )}

      {mode && formType === WorkflowMode.Reassign && (
        <ReassignModal
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleReassign}
          userIds={mappedUser(users, false)}
        />
      )}

      {mode && formType === WorkflowMode.Approve && (
        <ApprovalModal
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleApproval}
          isApprove={true}
        />
      )}

      {mode && formType === WorkflowMode.Reject && (
        <ApprovalModal
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleApproval}
        />
      )}

      {mode && formType === WorkflowMode.ApprovalMatrix && (
        <ApprovalMatrixModal
          // userIds={users}
          editedData={editedData?.data}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleApprovalMatrixSubmit}
          userIds={mappedUser(users, true)}
        />
      )}

      {mode && formType === WorkflowMode.ExecuteWorkflow && (
        <ExecuteWorkflowModal
          editedData={editedData?.data}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          onSubmit={handleExecuteWorkflowSubmit}
        />
      )}

      {mode === Mode.Delete && formType === WorkflowMode.ApprovalMatrix && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={editedData?.name}
          entity="Approval Matrix"
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDeleteApprovalMatrix}
        />
      )}

      <CommonPageLayout
        headingProps={{
          onBack: () => onBack?.(),
          title: detail?.name || 'Approval Workflow',
          desc: workflowMode === WorkflowMode.HistoryMode ? getStatusTag(historyDetail?.status) : getStatusWorkflow(),
          breadcrumb,
          buttons: [
            <>
              {primaryButton && (
                <Button
                  key="workflow-primary-button"
                  size="large"
                  type="primary"
                  icon={primaryButton?.icon}
                  onClick={onClickPrimary || handleAddWorkflow}
                >
                  {primaryButton?.name}
                </Button>
              )}
            </>,
            <>
              {onClickOutline && (
                <Button
                  key="workflow-outliine-button"
                  size="large"
                  type="primary"
                  icon={outlineButton?.icon}
                  onClick={onClickOutline}
                >
                  {outlineButton?.name}
                </Button>
              )}
            </>
          ]
        }}
      >
        {children}
      </CommonPageLayout>
    </>
  );
};

export default ApprovalWorkflowLayout;
