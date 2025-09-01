'use client';
import React, { useEffect, useState } from 'react';

import { ColDef, FirstDataRenderedEvent, IRowNode } from 'ag-grid-community';
import { Button, Flex } from 'antd';
import { each, isEmpty, map, startCase } from 'lodash';

import { approval_status } from '@/constants/app';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import { useSendApprovalRequestMutation } from '@/redux/actions';

import { TextArea } from '../custom/Input';
import Modal from '../custom/Modal';
import Table from '../custom/Table';

type Props = {
  open: boolean;
  onCancel: () => any;
  approvalTransactions: any[];
};

const colDefs: ColDef[] = [
  { field: 'process', checkboxSelection: true, headerCheckboxSelection: true, showDisabledCheckboxes: true },
  { field: 'step' },
  { field: 'status', valueFormatter: (param) => startCase(param.value) },
  { field: 'approver' }
];

const ApprovalsModal: React.FC<Props> = ({ open, onCancel, approvalTransactions }) => {
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const [rowData, setRowData] = useState<any[]>([]);
  const [selectedSteps, setSelectedSteps] = useState<any[]>([]);
  const [submitType, setSubmitType] = useState('');
  const [remarkType, setRemarkType] = useState<string>();
  const [remarkContent, setRemarkContent] = useState<string>();

  const [sendApprovalRequest, { isLoading: sendingRequest }] = useSendApprovalRequestMutation();

  useEffect(() => {
    if (!isEmpty(approvalTransactions)) {
      const rows: any[] = [];
      each(approvalTransactions, (app) => {
        each(app.approvalStepTransactions, (transaction) => {
          rows.push({ ...transaction, process: app.name, step: transaction.name });
        });
      });
      setRowData(rows);
    }
  }, [approvalTransactions]);

  const handleSubmit = async () => {
    if (remarkType) {
      console.log({ remarkType, selectedSteps, remarkContent });
      setSubmitType(remarkType);
      const response = await sendApprovalRequest(
        map(selectedSteps, (step) => ({ status: remarkType, stepTransactionId: step.id }))
      );
      setRemarkType(undefined);
      dispatchResponseMessage({
        response,
        errorMessage: `${startCase(remarkType)} steps failed`,
        successMessage: `Steps have been ${startCase(remarkType)}`
      });
      onCancel();
    }
  };

  return (
    <>
      <Modal
        title="Remark"
        width={600}
        open={!!remarkType}
        onOk={handleSubmit}
        onCancel={() => setRemarkType(undefined)}
        loading={submitType === approval_status.rejected && sendingRequest}
      >
        {JSON.stringify(remarkType)}
        <TextArea placeholder="Type something..." rows={5} onChange={(e) => setRemarkContent(e.target.value)} />
      </Modal>
      <Modal maskClosable={false} open={open} title="Approvals" footer={null} onCancel={onCancel}>
        {!isEmpty(rowData) && (
          <Table
            table={{
              rowData,
              columnDefs: colDefs,
              rowSelection: 'multiple',
              isRowSelectable: (param) => param.data.approver === user.email && param.data.status !== 'approved',
              onSelectionChanged: (e) => setSelectedSteps(e.api.getSelectedRows()),
              suppressRowClickSelection: true,
              onFirstDataRendered: (params: FirstDataRenderedEvent<any>) => {
                params.api.forEachNode((node: IRowNode) => {
                  node.setSelected(node.data.status === approval_status.approved);
                });
              }
            }}
          />
        )}
        <Flex className="justify-end mt-3 gap-2">
          <Button
            onClick={() => setRemarkType(approval_status.rejected)}
            disabled={isEmpty(selectedSteps)}
            loading={submitType === approval_status.rejected && sendingRequest}
          >
            Reject
          </Button>
          <Button
            type="primary"
            onClick={() => setRemarkType(approval_status.approved)}
            // disabled={isEmpty(selectedSteps)}
            loading={submitType === approval_status.approved && sendingRequest}
          >
            Approve
          </Button>
        </Flex>
      </Modal>
    </>
  );
};

export default ApprovalsModal;
