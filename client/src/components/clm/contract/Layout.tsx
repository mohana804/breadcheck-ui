'use client';
import React, { useEffect, useState } from 'react';

import { DeploymentUnitOutlined } from '@ant-design/icons';
import { Button, theme, Tooltip } from 'antd';
import { camelCase } from 'lodash';

import { CommonPageHeadingProps } from '@/components/common/page/CommonPageHeading';
import CommonPageLayout, { CommonPageLayoutProps } from '@/components/common/page/CommonPageLayout';
import { getContractActionByStatus, LBL_SUBMIT_FOR_APPRVL } from '@/components/cpq/quote/helper';
import { ApiPathNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useGetContractAndQuoteActions } from '@/hooks/useContractAndQuoteActions';
import { useDeleteClmObjectByIdMutation, useDeleteEntityClauseByIdMutation } from '@/redux/actions';
import { useExecuteWorkflowMutation } from '@/redux/actions/approvalWorkflowAPI';
import clmAPI from '@/redux/actions/clmAPI';
import { IAgreement, IContract } from '@/types/clm';
import { Mode } from '@/types/modal';

import InlineEditModal from './InlineEditModal';
import CloneContractModal from './modalForm/CloneContractModal';
import ContractFormModal from './modalForm/FormModal';
import PreviewFileModal from './PreviewFileModal';
import ModalConfirm from '../../common/modal/ModalConfirm';
import ClauseFormModal from '../clause/ClauseFormModal';

type Props = {
  error?: any;
  contract?: IContract;
  agreements?: IAgreement[];
  children: React.ReactNode;
  contractType: string;
  modalState?: { entity: ClmRenderType; mode: Mode; data?: any; initialValues?: any; activeStep?: string };
  headingProps: CommonPageHeadingProps;
  layoutProps?: Omit<CommonPageLayoutProps, 'children'>;
  onCloseModal: () => any;
  onRefetchData: () => any;
};

const ContractLayout: React.FC<Props> = ({ children, ...props }) => {
  const dispatch = useAppDispatch();
  const { token: themeToken } = theme.useToken();
  const [openInlineEditModal, setOpenInlineEditModal] = useState(false);
  const [inlineEditData, setInlineEditData] = useState<any>(null);

  // eslint-disable-next-line no-unused-vars
  const { actions: contractActions } = useGetContractAndQuoteActions('contract');
  const [executeWorkflow] = useExecuteWorkflowMutation();

  const {
    error,
    contract,
    agreements,
    contractType,
    modalState,
    headingProps,
    layoutProps,
    onCloseModal,
    onRefetchData
  } = props;

  const [headerAction, setHeaderAction] = useState<{ actionKey: string; hasPrimary: boolean; label: string }>();
  const [deleteContract, { isLoading: deletingContract }] = useDeleteClmObjectByIdMutation();
  const [deleteEntityClause] = useDeleteEntityClauseByIdMutation();

  useEffect(() => {
    if (contract && contract.status) {
      setHeaderAction(getContractActionByStatus(camelCase(contract.status)));
    }
  }, [contract]);

  const handleConfirmDelete = async () => {
    if (modalState) {
      if (modalState.entity === ClmRenderType.Contract) {
        const response: any = await deleteContract({
          id: modalState.data?.id,
          pathName: ApiPathNames.Clm.contract,
          getAllPathName: ApiPathNames.Clm.contract
        });
        dispatchResponseMessage({ response, entity: 'Contract', name: modalState.data.name, type: 'delete' });
        headingProps.onBack?.();
      } else {
        const response: any = await deleteEntityClause(modalState.data?.id);
        dispatchResponseMessage({ response, entity: 'Clause', name: modalState.data.name, type: 'delete' });
      }
      onRefetchData();
      onCloseModal();
    }
  };

  const handleStatusActions = async () => {
    await dispatch(
      clmAPI.endpoints.getClmObject.initiate(
        { pathName: `${ApiPathNames.Clm.Contract.send_for_approval}/${contract?.id}` },
        { forceRefetch: true }
      )
    );

    if (headerAction?.label == LBL_SUBMIT_FOR_APPRVL && contract) {
      const payload = { type: 'LISTENER', objectType: 'CONTRACT', objectId: contract?.id };
      await executeWorkflow(payload);
    }

    // const actionKeys = keys(contractActions);
    // console.log(headerAction?.actionKey);
    // if (!includes(actionKeys, headerAction?.actionKey)) {
    //   message.error('Not a valid status for acceptance.');
    //   return;
    // }

    // if (headerAction && contract) {
    //   await contractActions[headerAction.actionKey as keyof typeof contractActions](contract);
    //   onRefetchData();
    // }
  };

  const handleOpenInlineEditModal = (data: any) => {
    setInlineEditData(data);
    setOpenInlineEditModal(true);
  };

  const commonProps = {
    mode: modalState?.mode,
    editedData: modalState?.data,
    onClose: onCloseModal
  };

  return (
    <>
      <CommonPageLayout
        error={error}
        {...layoutProps}
        headingProps={{
          ...headingProps,
          buttons: [
            <>
              {headerAction && (
                <Tooltip title={headerAction.label}>
                  <Button
                    disabled={!headerAction.hasPrimary}
                    type="text"
                    shape="circle"
                    style={{ color: themeToken['blue-10'], paddingTop: '10px' }}
                    icon={<DeploymentUnitOutlined />}
                    onClick={handleStatusActions}
                  />
                </Tooltip>
              )}
            </>,
            ...(headingProps?.buttons || [])
          ]
        }}
        modals={[
          <ContractFormModal
            key={'Modal-contract'}
            {...commonProps}
            open={
              !!(
                modalState &&
                modalState.mode !== Mode.Delete &&
                modalState.entity === ClmRenderType.Contract &&
                modalState.mode !== Mode.Clone
              )
            }
            contractType={contractType}
            onRefetchData={onRefetchData}
            typeDisplayName={modalState?.initialValues?.typeDisplayName} // Pass typeDisplayName to ContractFormModal
            initialStep={modalState?.activeStep} // Pass activeStep to control initial step
            onOpenInlineEditModal={handleOpenInlineEditModal}
          />,
          <CloneContractModal
            key={'Modal-clone-contract'}
            {...commonProps}
            contract={modalState?.data}
            open={!!(modalState && modalState.mode === Mode.Clone && modalState.entity === ClmRenderType.Contract)}
            onCancel={onCloseModal}
            fromDetail={false}
            templateType="Contract"
          />,
          <ClauseFormModal
            key={'Modal-clause'}
            {...commonProps}
            contract={contract}
            open={
              !!(
                modalState &&
                modalState.mode !== Mode.Delete &&
                modalState.entity !== ClmRenderType.Contract &&
                modalState.entity !== ClmRenderType.Preview
              )
            }
            fromContract={true}
            onRefetch={onRefetchData}
          />,
          <InlineEditModal
            key={'Modal-inline-edit'}
            {...commonProps}
            open={!!(modalState && modalState.mode !== Mode.Delete && modalState.entity === ClmRenderType.InlineEdit)}
            onRefetchData={onRefetchData}
            agreements={agreements}
          />,
          <PreviewFileModal
            key={'Modal-preview-file'}
            {...commonProps}
            open={!!(modalState && modalState.mode !== Mode.Delete && modalState.entity === ClmRenderType.Preview)}
            onRefetchData={onRefetchData}
          />,
          <ModalConfirm
            key={'Modal-confirm-delete-clause-contract'}
            type="Delete"
            open={modalState?.mode === Mode.Delete && modalState.data}
            name={modalState?.data?.name}
            loading={deletingContract}
            entity={modalState?.data?.clauseName as string}
            onCancel={onCloseModal}
            onConfirm={handleConfirmDelete}
          />,
          // InlineEditModal is dedicated for preview in the "Send for Review" step
          <InlineEditModal
            key={'Modal-inline-edit'}
            {...commonProps}
            open={openInlineEditModal}
            onClose={() => setOpenInlineEditModal(false)}
            editedData={inlineEditData}
            onRefetchData={onRefetchData}
            agreements={agreements}
          />
        ]}
      >
        {children}
      </CommonPageLayout>
    </>
  );
};

export default ContractLayout;
