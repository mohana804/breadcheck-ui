import React from 'react';

import { Divider, Steps, theme } from 'antd';
import { isEmpty, map, startCase } from 'lodash';

import { approval_status } from '@/constants/app';

import Empty from '../custom/Empty';
import Modal from '../custom/Modal';

type Props = {
  open: boolean;
  onCancel: () => any;
  approvalTransactions: any[];
};

const TransactionModal: React.FC<Props> = ({ open, approvalTransactions, onCancel }) => {
  const { token } = theme.useToken();

  const colors: Record<string, string> = {
    auto_approved: token.colorSuccessText,
    approved: token.colorSuccessText,
    pending: token.colorWarningText,
    rejected: token?.colorErrorText
  };

  return (
    <Modal maskClosable={false} open={open} title="Status History" width={600} footer={null} onCancel={onCancel}>
      {isEmpty(approvalTransactions) ? (
        <Empty type="colorful" />
      ) : (
        map(approvalTransactions, (app, index) => (
          <>
            <Steps
              progressDot
              direction="vertical"
              items={[
                {
                  title: <p style={{ color: colors?.[app.status as string] }}>{app.name}</p>,
                  description: app.status === approval_status.auto_approved ? 'Auto Approved' : app.status
                },
                ...map(app.approvalStepTransactions, (transaction) => ({
                  title: <p style={{ color: colors?.[transaction.status as string] }}>{transaction.name}</p>,
                  description: (
                    <p>
                      {startCase(transaction.status)} By{' '}
                      <span style={{ color: token.colorPrimary }}>{transaction.approver}</span>
                    </p>
                  )
                }))
              ]}
            />
            {approvalTransactions[index + 1] && <Divider />}
          </>
        ))
      )}
    </Modal>
  );
};

export default TransactionModal;
