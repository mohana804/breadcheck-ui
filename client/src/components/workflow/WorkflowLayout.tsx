'use client';
import React, { useContext, useEffect, useState } from 'react';

import { Button } from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import { ReactFlowContext } from '@/contexts/ReactFlowContext';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import { useCreateWorkflowMutation, useDeleteWorkflowByIdMutation } from '@/redux/actions/workflowAPI';
import { setIsSaved, setWorkflowMode } from '@/redux/silces/workflow/workflowSlice';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

import Tag from './custom/Tag';
import WorkflowActionModal from './modal/WorkflowActionModal';
import WorkflowFormModal from './modal/WorkflowFormModal';
import WorkflowIfModal from './modal/WorkflowIfModal';
import WorkflowLoopModal from './modal/WorkflowLoopModal';
import WorkflowTriggerModal from './modal/WorkflowTriggerModal';
import ModalConfirm from '../common/modal/ModalConfirm';
import CommonPageLayout from '../common/page/CommonPageLayout';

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

const WorkflowLayout: React.FC<Props> = (props) => {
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
  const dispatch = useDispatch();
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);
  const historyDetail: any = useAppSelector((state) => state.workflow.historyDetail);
  const { getStatusTag }: any = useContext(ReactFlowContext);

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
    const { name, folder } = fields;
    const payload = {
      name,
      type: 'VALIDATION',
      folder
    };

    // const pathName = getAdminPathNameByType({ type: formType });
    const response: any = await createWorkflow({ payload });

    const status = response?.data?.statusCode;
    if ((status === 200 || status === 201) && response?.data?.id) {
      if (mode === Mode.Create) {
        router.push(`/dashboard/workflow/${response?.data?.id}`);
      }
      onRefetchData?.();
      dispatch(setWorkflowMode(WorkflowMode.EditMode));
    }
    dispatchResponseMessage({ response, entity: 'Workflow', name });
    handleCloseModal();
  };

  const handleTriggerSubmit = async (fields: any) => {
    setNodes?.(editNodeTrigger({ ...fields }));
    dispatchResponseMessage({
      response: '',
      entity: 'Workflow',
      messageType: 'info',
      name: '',
      infoMessage: <>Submit success!</>
    });
    dispatch(setIsSaved(false));
    handleCloseModal();
  };

  const handleActionSubmit = async (fields: any) => {
    setNodes?.(editNode(fields));
    dispatchResponseMessage({
      response: '',
      entity: 'Workflow',
      messageType: 'info',
      name: '',
      infoMessage: <>Submit success!</>
    });
    dispatch(setIsSaved(false));
    handleCloseModal();
  };

  const handleLoopSubmit = async (fields: any) => {
    // const currentformValues = { ...form.getFieldsValue() };
    // if (currentNode.data.typeNode === "Action")
    //   setNodes(editNode(formatValue({...values})));
    // else if (currentNode.data.typeNode === "If") {
    //   setNodes(
    //     editNode({
    //       displayName: currentformValues.displayName,
    //       showSyntax: currentformValues.showSyntax,
    //       ...formatFormula(),
    //     })
    //   );
    // } else
    setNodes?.(editNode(fields));
    dispatchResponseMessage({
      response: '',
      entity: 'Workflow',
      messageType: 'info',
      name: '',
      infoMessage: <>Submit success!</>
    });
    dispatch(setIsSaved(false));
    handleCloseModal();
  };

  const handleCloseModal = () => {
    setMode(undefined);
    onCloseModal?.();
  };

  const handleConfirmDelete = async () => {
    const { id, name } = editedData;

    const response: any = await deleteWorkflowById({ id });
    dispatchResponseMessage({ response, entity: 'Workflow', type: 'delete', name });
    onRefetchData?.();
    handleCloseModal();
    if (onBack) onBack();
  };

  const editNodeTrigger = (values: Object) => {
    return getNodes?.().map((nd: any) => {
      if (nd.data.typeNode === 'StartEvent' && nd.id === editedData.id && editedData.data.typeNode === 'StartEvent') {
        nd.data = {
          ...nd.data,
          ...values,
          provider: 'AKKA'
        };
      }
      return nd;
    });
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
      {mode && formType === WorkflowMode.Workflow && (
        <WorkflowFormModal
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          openedEntity="Workflow"
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
        />
      )}
      {mode === Mode.Delete && formType === WorkflowMode.Workflow && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={editedData?.name}
          entity="Workflow"
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}
      {mode && formType === WorkflowMode.TriggerConfig && (
        <WorkflowTriggerModal
          editedData={editedData?.data}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          openedEntity="Workflow"
          onClose={handleCloseModal}
          onSubmit={handleTriggerSubmit}
        />
      )}
      {mode && formType === WorkflowMode.IfConfig && (
        <WorkflowIfModal
          editedData={editedData?.data}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          openedEntity="Workflow"
          onClose={handleCloseModal}
          onSubmit={handleActionSubmit}
        />
      )}
      {mode && formType === WorkflowMode.ActionConfig && (
        <WorkflowActionModal
          editedData={editedData}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          openedEntity="Workflow"
          onClose={handleCloseModal}
          onSubmit={handleActionSubmit}
        />
      )}
      {mode && formType === WorkflowMode.LoopConfig && (
        <WorkflowLoopModal
          editedData={editedData?.data}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          openedEntity="Workflow"
          onClose={handleCloseModal}
          onSubmit={handleLoopSubmit}
        />
      )}

      <CommonPageLayout
        headingProps={{
          title: detail?.name || 'Workflow',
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

export default WorkflowLayout;
