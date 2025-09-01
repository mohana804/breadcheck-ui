'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter } from 'lodash';

import { getStartEventMetadata } from '@/components/common/approval-workflow/workflow';
import ModalForm from '@/components/common/modal/ModalForm';
import CriteriaRenderer from '@/components/setup/priceRecipe/CriteriaRenderer';
import { conditionToString } from '@/components/setup/priceRecipe/helper';
import useAppSelector from '@/hooks/useAppSelector';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

import { modalStyle } from '../../custom/ModalStyle';
import HistoryModal from '../HistoryModal';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const StartEventModal: React.FC<Props> = ({ ...props }) => {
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
    const metadata = getStartEventMetadata();
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
  }, []);

  const handleSubmit = (values: any) => {
    let payload = { ...values, conditionExpression: conditionToString(values.conditions, true) };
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
          title="Start Setup"
          width={800}
          fields={formItems}
          form={form}
          mode={mode}
          open={open}
          onCancel={onClose}
          onSubmit={handleSubmit}
        >
          <CriteriaRenderer
            infoForm={form}
            criteriaName={'conditions'}
            mode={mode}
            isWorkflow={true}
            label={'Entry Criteria'}
          />
        </ModalForm>
      ) : (
        <HistoryModal editedData={editedData} open={open} onClose={onClose} title={'Condition'} />
      )}
    </>
  );
};

export default StartEventModal;
