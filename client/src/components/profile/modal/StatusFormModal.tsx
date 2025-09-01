import React from 'react';

import { Form } from 'antd';

import ModalForm from '@/components/common/modal/ModalForm';
import { FieldDataTypes } from '@/constants/app';

type Props = {
  open: boolean;
  editedGroup?: any;
  onCancel: () => any;
  onSubmit: (vals: any, selectedItems: any[]) => any; // eslint-disable-line
};

const StatusFormModal: React.FC<Props> = ({ open, editedGroup, onCancel, onSubmit }) => {
  const [groupForm] = Form.useForm<any>();

  const handleSubmit = (vals: any) => {
    onSubmit({ ...editedGroup, ...vals }, []);
    handleClose();
  };

  const handleClose = () => {
    onCancel();
    groupForm.resetFields();
  };

  return (
    <ModalForm
      width={640}
      open={open}
      form={groupForm}
      title="Status Menu"
      fields={[
        {
          name: 'displayName',
          type: FieldDataTypes.input,
          isEditable: true,
          isViewable: true,
          rules: [{ required: true }],
          span: 24
        }
      ]}
      onCancel={handleClose}
      onSubmit={handleSubmit}
    ></ModalForm>
  );
};

export default StatusFormModal;
