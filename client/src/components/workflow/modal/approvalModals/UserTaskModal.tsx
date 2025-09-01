'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { useWatch } from 'antd/es/form/Form';
import { filter } from 'lodash';

import { getParallelMetadata } from '@/components/common/approval-workflow/workflow';
import ModalFormList from '@/components/common/modal/ModalFormList';
import { conditionToString } from '@/components/setup/priceRecipe/helper';
import { Mode } from '@/types/modal';

import { modalStyle } from '../../custom/ModalStyle';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  userIds: any;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const UserTaskModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, userIds, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();
  const [formItems, setFormItems] = useState<any[]>([]);
  const approvalCriteriaValue = useWatch('approvalCriteria', form);

  useEffect(() => {
    handleChangeForm(approvalCriteriaValue);
  }, [approvalCriteriaValue]);

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue({ ...editedData });

      handleChangeForm(editedData?.approvalCriteria);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  const handleChangeForm = (approvalCriteria: string) => {
    const metadata = getParallelMetadata(approvalCriteria);
    const editFields = filter(metadata, (e: any) => !e?.hide);
    setFormItems(editFields);
  };

  const handleSubmit = (value: any) => {
    const payload = {
      ...value,
      userTaskAssignment: value.userTaskAssignment.map((userTask: any) => ({
        ...userTask,
        condition: conditionToString(userTask.conditions, true)
      }))
    };
    onSubmit(payload);
    form.resetFields();
  };

  return (
    <>
      <ModalFormList
        style={modalStyle}
        mask={false}
        maskClosable={true}
        title="User Task Setup"
        width={800}
        fields={formItems}
        form={form}
        mode={mode}
        open={open}
        onCancel={onClose}
        onSubmit={handleSubmit}
        userIds={userIds}
      />
    </>
  );
};

export default UserTaskModal;
