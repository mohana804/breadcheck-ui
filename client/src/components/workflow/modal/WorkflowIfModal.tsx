'use client';
import React, { useContext, useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter } from 'lodash';

import ModalForm from '@/components/common/modal/ModalForm';
import { getIfConfigMetadata } from '@/components/common/workflow/workflow';
import { ReactFlowContext } from '@/contexts/ReactFlowContext';
import useAppSelector from '@/hooks/useAppSelector';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';

import HistoryModal from './HistoryModal';
import { modalStyle } from '../custom/ModalStyle';
import SelectFormulaForm from '../select/SelectFormula';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  openedEntity: string;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const WorkflowIfModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmit } = props;
  const { event, getCurrentMetadata }: any = useContext(ReactFlowContext);
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const [form] = AntForm.useForm<any>();
  const [formulaForm] = AntForm.useForm<any>();
  const [formItems, setFormItems] = useState<any[]>([]);

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue({ ...editedData });
      formulaForm.setFieldsValue({ ...editedData });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  useEffect(() => {
    const metadata = getIfConfigMetadata();
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
  }, []);

  const formatFormula = () => {
    let referenceObjects: any = [];
    let formulaItems: any = [];
    let formula: any = formulaForm.getFieldValue('formula');
    const collectFormula = JSON.parse(JSON.stringify(formula)).map((item: any) =>
      typeof item === 'string' ? item : item.value?.split('#')[1] || item.value
    );

    let formulaItem: any = {};
    formula.forEach((item: any, index: any) => {
      if (typeof item === 'string') {
        if (item === ')') {
          formulaItems.push(formulaItem);
          formulaItem = {};
        } else {
          formulaItem.comparisonValue = item;
        }
      } else if (item.value !== '(') {
        if (item?.value?.split('#').length === 1) {
          if (item.value === ')') {
            formulaItems.push(formulaItem);
            formulaItem = {};
          } else {
            formulaItem.comparisonValue = item.value;
          }
        } else {
          if (item?.value?.split('#')[0] === 'metadata') {
            formulaItem.expression = item.label;
          } else if (item?.value?.split('#')[0] === 'operator') {
            formulaItem.condition = item.label;
          } else if (item?.value?.split('#')[0] === 'next' && Object.keys(formulaItem).length != 0) {
            formulaItems.push(formulaItem);
            formulaItem = {};
          }
        }
      }
      if (index === formula.length - 1 && Object.keys(formulaItem).length != 0) {
        formulaItems.push(formulaItem);
        formulaItem = {};
      }
    });

    function isJsonString(str: string) {
      try {
        JSON.parse(str);
      } catch (e) {
        return false;
      }
      return true;
    }

    const expression = collectFormula
      .map((item: any) => {
        if (isJsonString(item)) {
          referenceObjects.push(JSON.parse(item));
          return JSON.parse(item).apiName;
        } else {
          return item;
        }
      })
      .join(' ');

    return { formula, formulaItems, expression, referenceObjects, showSyntax: formulaForm.getFieldValue('showSyntax') };
  };

  const handleSubmit = (values: any) => {
    let payload = { ...values, ...formatFormula() };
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
          title="If Setup"
          width={600}
          fields={formItems}
          form={form}
          mode={mode}
          open={open}
          onCancel={onClose}
          onSubmit={handleSubmit}
        >
          <SelectFormulaForm form={formulaForm} editedData={editedData} metadata={getCurrentMetadata(event)} />
        </ModalForm>
      ) : (
        <HistoryModal editedData={editedData} open={open} onClose={onClose} title={'Condition'} />
      )}
    </>
  );
};

export default WorkflowIfModal;
