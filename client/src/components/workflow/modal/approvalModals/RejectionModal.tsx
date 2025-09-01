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
  openedEntity: string;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const RejectionModal: React.FC<Props> = ({ ...props }) => {
  const { mode, open, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<any[]>([]);

  useEffect(() => {
    const metadata = getApproval2Metadata();
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
  }, []);

  const handleSubmit = (values: any) => {
    let payload = { status: 'REJECTED', ...values };
    onSubmit(payload);
    form.resetFields();
  };

  return (
    <ModalForm
      title="Rejection Reason"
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

export default RejectionModal;
