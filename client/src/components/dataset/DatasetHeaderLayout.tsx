/* eslint-disable no-unused-vars */
'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button, message, theme } from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { find } from 'lodash';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteMetabenchObjectsMutation,
  useGetAllCrmObjectsQuery,
  useGetAllRbacObjectsQuery,
  useGetSelectOptionsQuery,
  useUpdateSmartQuoteApprovalMutation,
  useUpsertNotesMutation,
  useUpsertSmartQuoteMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { DatasetFormType } from '@/types/dataset/ontology';
import { Mode } from '@/types/modal';

import DatasetModalForm from './DatasetModalForm';
import { CommonPageHeadingProps } from '../common/page/CommonPageHeading';
import CommonPageLayout from '../common/page/CommonPageLayout';

type Props = {
  lineItemData?: {
    getRenderedRows: () => number;
    quoteId?: string;
  };
  error: any;
  children: React.ReactNode;
  modalState?: { mode: Mode; data?: any; entity: DatasetFormType };
  headingProps: CommonPageHeadingProps;
  fieldListData?: IMetadata[];
  onReload: () => any;
  onCloseModal: () => any;
  onAddDatasetEntity?: () => any;
};

const DatasetHeaderLayout: React.FC<Props> = ({ children, ...props }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { token: themeToken } = theme.useToken();
  const { error, modalState, lineItemData, fieldListData, headingProps, onReload, onCloseModal, onAddDatasetEntity } =
    props;

  const usersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allOpportunitiesQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 });

  const [upsertRequest] = useUpsertSmartQuoteMutation();
  const [upsertNotes] = useUpsertNotesMutation();
  const [updateApproval] = useUpdateSmartQuoteApprovalMutation();

  const [deleteSmartObject] = useDeleteMetabenchObjectsMutation();
  const [deleteDataset] = useDeleteMetabenchObjectsMutation();

  const handleSubmit = async (values: any) => {
    if (modalState) {
      const { data: editedData, entity, mode } = modalState;
      const _formValues = { ...values };
      if (entity === DatasetFormType.Ontology) {
        let awaitingStatusValue;
        _formValues.accountname = find(allAccountsQuery?.data?.data, (data) => data.id === _formValues.accountid)?.name;
        const foundOpp = find(allOpportunitiesQuery?.data?.data, (data) => data.id === _formValues.opportunityid);
        _formValues.opportunityname = foundOpp?.name;
        _formValues.opportunitynumber = foundOpp?.opportunityNumber;
        if (_formValues?.approverid) {
          awaitingStatusValue = find(
            selectOptionsQuery?.data?.equote_status,
            (status) => status.displayName === 'Awaiting For Approval'
          )?.selectValue;
          _formValues.status = awaitingStatusValue;
        }
        try {
          const upsertResponse: any = await upsertRequest({
            body: { ...editedData, ..._formValues },
            type: 'smartquoteheader'
          });
          if (_formValues?.approverid) {
            const findApprover = find(usersQuery?.data, (user) => user.id === _formValues?.approverid);
            updateApproval({
              approverUser: findApprover?.name,
              approverId: findApprover?.email,
              smartQuote: 'smartquote',
              smartQuoteHeaderId: upsertResponse?.data?.data?.id,
              status: awaitingStatusValue,
              approvalUrl: `${process.env.NEXT_PUBLIC_REDIRECT_URI}/dashboard/metabench/dataset/quote-dashboard/quotes/${upsertResponse?.data?.data?.id}/approval`
            });
          }
        } catch (error: any) {
          dispatchResponseMessage({
            response: '',
            entity: 'smartquote',
            messageType: 'error',
            name: '',
            errorMessage: <>{error.message}</>
          });
        }
      } else if (entity === DatasetFormType.Dataset) {
        _formValues.smartquoteheader_id = lineItemData?.quoteId;
        if (!editedData) {
          _formValues.linenumber = (lineItemData?.getRenderedRows?.() || 0) + 1;
        }
        await upsertRequest({
          body: { ...editedData, ..._formValues },
          type: 'smartquotelineitem'
        });
      } else if (entity === DatasetFormType.BoM) {
        const payload = {
          ...editedData,
          ..._formValues,
          entityType: crm_types.notes,
          referenceId: lineItemData?.quoteId
        };
        await upsertNotes(payload);
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (modalState) {
      const { data, entity } = modalState;
      switch (entity) {
        case DatasetFormType.Ontology:
          await deleteSmartObject({ pathName: '', requestBody: data.id });
          break;
        case DatasetFormType.Dataset:
          await deleteDataset({ pathName: '', requestBody: data.id });
          break;
      }
    }
    onReload();
    onCloseModal();
    headingProps.onBack?.();
  };

  return (
    <CommonPageLayout
      error={error}
      headingProps={{
        disablePermissions: true,
        ...(onAddDatasetEntity
          ? {
              buttons: [
                <Button
                  key="addCrmEntityButton"
                  size="large"
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={onAddDatasetEntity}
                >
                  {headingProps.entityName}
                </Button>
              ]
            }
          : {}),
        ...headingProps
      }}
      modals={[
        <DatasetModalForm
          key={'Dataset-modal'}
          mode={modalState?.mode}
          open={!!modalState && modalState.mode !== Mode.Delete}
          onClose={onCloseModal}
          editedData={modalState?.data}
          onSubmit={handleSubmit}
          openedEntity={modalState?.entity || DatasetFormType.BoM}
          fieldListData={fieldListData}
          onRefetchData={onReload}
        />,
        <ModalConfirm
          key={'Confirm-Delete-Dataset-Entity'}
          type="Delete"
          open={modalState?.mode === Mode.Delete}
          name={modalState?.data?.name || 'Unknown'}
          entity={modalState?.entity || DatasetFormType.BoM}
          onCancel={onCloseModal}
          onConfirm={handleConfirmDelete}
        />
      ]}
    >
      {children}
    </CommonPageLayout>
  );
};

export default DatasetHeaderLayout;
