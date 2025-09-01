'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter } from 'lodash';

import ModalForm from '@/components/common/modal/ModalForm';
import { getWorkflowMetadata } from '@/components/common/workflow/workflow';
import { Mode } from '@/types/modal';

type Props = {
  mode?: Mode;
  open: boolean;
  openedEntity: string;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const WorkflowFormModal: React.FC<Props> = ({ ...props }) => {
  const { mode, open, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<any[]>([]);

  useEffect(() => {
    const metadata = getWorkflowMetadata();
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
  }, []);

  const handleSubmit = (values: any) => {
    let payload = { ...values };
    onSubmit(payload);
    form.resetFields();
  };

  return (
    <ModalForm
      title="Create"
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

export default WorkflowFormModal;
