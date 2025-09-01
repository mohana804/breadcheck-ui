'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter } from 'lodash';

import { getExecuteWorkflowMetadata } from '@/components/common/approval-workflow/workflow';
import ModalForm from '@/components/common/modal/ModalForm';
import { Mode } from '@/types/modal';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const ExecuteWorkflowModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();
  const [formItems, setFormItems] = useState<any[]>([]);

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue({ ...editedData });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  useEffect(() => {
    const metadata = getExecuteWorkflowMetadata();
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
  }, []);

  const handleSubmit = (values: any) => {
    let payload = { ...values, type: 'APPROVAL' };
    onSubmit(payload);
    form.resetFields();
  };

  return (
    <>
      <ModalForm
        title="Excecute Workflow"
        fields={formItems}
        form={form}
        mode={mode}
        open={open}
        onCancel={onClose}
        onSubmit={handleSubmit}
        primaryActionLabel="Execute"
      ></ModalForm>
    </>
  );
};

export default ExecuteWorkflowModal;
