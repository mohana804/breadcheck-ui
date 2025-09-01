'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm, Card, Col, Row } from 'antd';
import { filter } from 'lodash';

import {
  getApprovalMatricesMetadata,
  getLimitOfApprovalMetadata
} from '@/components/common/approval-workflow/workflow';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import ModalForm from '@/components/common/modal/ModalForm';
import CriteriaRenderer from '@/components/setup/priceRecipe/CriteriaRenderer';
import { Mode } from '@/types/modal';
import { groupMetadataFields } from '@/utils/form';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  userIds?: any;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const ApprovalMatrixModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, userIds, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();
  const [formItems, setFormItems] = useState<any[]>([]);

  const [formItems2, setFormItems2] = useState<any[]>([]);

  const fieldGroups = groupMetadataFields(formItems2);

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue({ ...editedData });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  useEffect(() => {
    const metadata = getApprovalMatricesMetadata(userIds);
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);

    const metadata2 = getLimitOfApprovalMetadata();
    const editFields2 = filter(metadata2, (e: any) => e?.isEditable);
    setFormItems2(editFields2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (values: any) => {
    const user = userIds.find((u: any) => u.id === values.assignTo);
    let payload = { ...values, assigneeName: user?.name, assingeeEmail: user?.email };
    onSubmit(payload);
    console.log('🚀 ~ handleSubmit ~ payload:', payload);
    form.resetFields();
  };

  return (
    <>
      <ModalForm
        title="Approval Matrix Setup"
        fields={formItems}
        form={form}
        mode={mode}
        open={open}
        onCancel={onClose}
        onSubmit={handleSubmit}
      >
        <AntForm
          onFinish={handleSubmit}
          autoComplete="off"
          form={form}
          layout="vertical"
          style={{ maxHeight: '100%' }}
          scrollToFirstError
        >
          <div className="w-full overflow-auto pr-3 -mr-3" style={{ maxHeight: 'calc(100vh - 190px - 44px - 20px)' }}>
            <Card title="Limit of approval" size="small" style={{ marginBottom: 12 }}>
              {fieldGroups.map((group, index) => (
                <Row key={index} gutter={24} style={{ marginBottom: 12 }} align="bottom">
                  {group.map((field) => (
                    <Col key={field.label} span={field?.span || 12}>
                      <GenericFormItem key={field.label} field={field} />
                    </Col>
                  ))}
                </Row>
              ))}
            </Card>
          </div>
        </AntForm>
        <CriteriaRenderer
          infoForm={form}
          criteriaName={'matrix'}
          mode={mode}
          isWorkflow={true}
          isApprovalMatrix={true}
        />
      </ModalForm>
    </>
  );
};

export default ApprovalMatrixModal;
