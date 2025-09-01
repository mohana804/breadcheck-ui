'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter } from 'lodash';

import ModalForm from '@/components/common/modal/ModalForm';
import { getTriggerConfigMetadata } from '@/components/common/workflow/workflow';
import useAppSelector from '@/hooks/useAppSelector';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

import HistoryModal from './HistoryModal';
import { modalStyle } from '../custom/ModalStyle';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  openedEntity: string;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const WorkflowTriggerModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmit } = props;
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<any[]>([]);

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue({ ...editedData });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  useEffect(() => {
    const metadata = getTriggerConfigMetadata();
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
  }, []);

  const handleSubmit = (values: any) => {
    let payload = { ...values };
    onSubmit(payload);
    form.resetFields();
  };

  return (
    <>
      {workflowMode === WorkflowMode.EditMode ? (
        <ModalForm
          style={modalStyle}
          mask={false}
          maskClosable={true}
          title="Trigger Setup"
          width={600}
          fields={formItems}
          form={form}
          mode={mode}
          open={open}
          onCancel={onClose}
          onSubmit={handleSubmit}
        />
      ) : (
        <HistoryModal editedData={editedData} open={open} onClose={onClose} title={'Trigger'} />
      )}
    </>
  );
};

export default WorkflowTriggerModal;
