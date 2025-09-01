'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter } from 'lodash';

import { getReassignMetadata } from '@/components/common/approval-workflow/workflow';
import ModalForm from '@/components/common/modal/ModalForm';
import { Mode } from '@/types/modal';

type Props = {
  mode?: Mode;
  open: boolean;
  userIds: any;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const ReassignModal: React.FC<Props> = ({ ...props }) => {
  const { mode, open, userIds, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<any[]>([]);

  useEffect(() => {
    const metadata = getReassignMetadata(userIds);
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
  }, [userIds]);

  const handleSubmit = (values: any) => {
    let payload = { ...values };
    onSubmit(payload);
    form.resetFields();
  };

  return (
    <ModalForm
      title="Reassign"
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

export default ReassignModal;
