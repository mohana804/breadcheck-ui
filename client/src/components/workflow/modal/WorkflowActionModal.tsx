'use client';
import React, { useContext, useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter } from 'lodash';

import ModalForm from '@/components/common/modal/ModalForm';
import { getActionBaseMetadata, getActionFieldsMetadata } from '@/components/common/workflow/workflow';
import { ReactFlowContext } from '@/contexts/ReactFlowContext';
import useAppSelector from '@/hooks/useAppSelector';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

import HistoryModal from './HistoryModal';
import CollapseForm from '../custom/CollapseForm';
import { modalStyle } from '../custom/ModalStyle';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  openedEntity: string;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const WorkflowActionModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmit } = props;
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);
  const { event, getCurrentMetadata, collectParentEvents }: any = useContext(ReactFlowContext);

  const [form] = AntForm.useForm<any>();
  const [fieldsForm] = AntForm.useForm();
  const [entriesFields, setEntriesFields] = useState<IMetadata[]>([]);
  const [formItems, setFormItems] = useState<any[]>([]);
  const [objectOptions, setObjectOptions] = useState<any[]>([]);

  useEffect(() => {
    fieldsForm.setFieldsValue({ fields: [{ field: null, value: '' }] });
    if (editedData) {
      form.setFieldsValue({ ...editedData?.data });
      fieldsForm.setFieldsValue({ ...editedData?.data });
      handleMappingForm({ ...editedData?.data });
      const eventTrigger = convertToTitleCase(event);
      const parentEvents: any = collectParentEvents(editedData);
      const options = !eventTrigger ? [] : [{ value: eventTrigger, label: eventTrigger }];
      if (parentEvents) {
        options.push(...parentEvents);
      }
      setObjectOptions(options);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  const addDisplayNameField = (arr: any, eventName: any) => {
    return (
      arr ??
      arr.map((item: any) => ({
        ...item,
        displayName: `${eventName.toLowerCase()}.${item.name}`
      }))
    );
  };

  const convertToTitleCase = (input: string) => {
    if (input?.length === 0) return input;
    return input?.charAt(0).toUpperCase() + input?.slice(1).toLowerCase();
  };

  const handleMappingForm = (editedData?: any) => {
    const isGetActionType = editedData ? editedData?.actionType === 'Get' : form.getFieldValue('actionType') === 'Get';
    const ev = editedData ? editedData?.object : form.getFieldValue('object');
    const eventTrigger = convertToTitleCase(event);
    const finalTriggerMetadata = addDisplayNameField(getCurrentMetadata(eventTrigger), eventTrigger);
    const metadata = isGetActionType ? getActionBaseMetadata() : getActionBaseMetadata(objectOptions);
    const fieldDefinitions = ev ? getCurrentMetadata(ev) : null;
    setEntriesFields(
      getActionFieldsMetadata({
        ...(fieldDefinitions && { metadataFields: fieldDefinitions }),
        ...(isGetActionType && { metadataTriggerFields: finalTriggerMetadata })
      })
    );

    setFormItems(filter(metadata, (e: any) => !e.hide && e?.isEditable));
  };

  const handleChangeForm = (updatedValue: any) => {
    if (updatedValue.object || updatedValue.actionType) {
      fieldsForm.setFieldsValue({ fields: [{ field: null, value: '' }] });
    }
    handleMappingForm(form.getFieldsValue());
  };

  // const handleChangeCollapseForm = (updatedValue: any) => {
  //   const isGetActionType = form.getFieldValue('actionType') === 'Get';
  //   const newFields = fieldsForm.getFieldValue('fields') || [];

  //   if (isGetActionType) {
  //     updatedValue.fields.forEach((item: any, index: any) => {
  //       if (item !== undefined && typeof item?.field === 'string' && index < newFields.length) {
  //         newFields[index].value = `{${item.field}_value}`;
  //       }
  //     });
  //     fieldsForm.setFieldsValue({ fields: newFields });
  //   }
  // };

  const handleSubmit = (values: any) => {
    const fieldDefinitions = getCurrentMetadata(form.getFieldValue('object'));
    const mapFields = [...fieldsForm.getFieldValue('fields')].map((item) => ({
      ...item,
      field:
        typeof item.field == 'string' ? fieldDefinitions.find((data: any) => data.apiName === item.field) : item.field
    }));
    let payload = { ...values, fields: mapFields };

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
          title="Action Setup"
          width={600}
          fields={formItems}
          form={form}
          mode={mode}
          open={open}
          onCancel={onClose}
          onSubmit={handleSubmit}
          onValuesChange={(e: any) => handleChangeForm(e)}
        >
          <CollapseForm
            // onValuesChange={handleChangeCollapseForm}
            form={fieldsForm}
            title="Fields"
            fields={entriesFields}
            listName="fields"
            label="Field"
          />
        </ModalForm>
      ) : (
        <HistoryModal editedData={editedData.data} open={open} onClose={onClose} title={'Action'} />
      )}
    </>
  );
};

export default WorkflowActionModal;
