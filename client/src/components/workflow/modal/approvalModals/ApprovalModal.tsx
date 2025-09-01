'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter } from 'lodash';

import { getApproval2Metadata } from '@/components/common/approval-workflow/workflow';
import ModalForm from '@/components/common/modal/ModalForm';
import { Mode } from '@/types/modal';

type Props = {
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
  isApprove?: boolean;
};

const ApprovalModal: React.FC<Props> = ({ ...props }) => {
  const { mode, open, onClose, onSubmit, isApprove } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<any[]>([]);

  useEffect(() => {
    const metadata = getApproval2Metadata(isApprove);
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (values: any) => {
    let payload = { status: isApprove ? 'APPROVED' : 'REJECTED', ...values };
    onSubmit(payload);
    form.resetFields();
  };

  return (
    <ModalForm
      title={isApprove ? 'Do you want to approve?' : 'Are you sure you want to reject?'}
      width={600}
      fields={formItems}
      form={form}
      mode={mode}
      open={open}
      onCancel={onClose}
      onSubmit={handleSubmit}
    ></ModalForm>
  );
};

export default ApprovalModal;
