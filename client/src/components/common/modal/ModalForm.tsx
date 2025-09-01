'use client';

import React, { useEffect } from 'react';

import { Form as AntForm, Button, Col, Flex, FormInstance, Row } from 'antd';

import Modal from '@/components/custom/Modal';
import { Title } from '@/components/custom/Typography';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { groupMetadataFields } from '@/utils/form';

import GenericFormItem from '../form/GenericFormItem';
import Loading from '../loading/Loading';

export type ModalFormProps = {
  children?: React.ReactNode;
  form: FormInstance<any>;
  open: boolean;
  mode?: Mode;
  fields: IMetadata[];
  topChildren?: boolean;
  onCancel: () => void;
  onSubmit: (Values: any) => any; //eslint-disable-line
  title: React.ReactNode;
  formTitle?: React.ReactNode;
  primaryActionLabel?: string;
  submitting?: boolean;
  showResetButton?: boolean;
  onValuesChange?: (changedValues: any, values: any) => void; //eslint-disable-line
  width?: number;
  mask?: boolean;
  maskClosable?: boolean;
  style?: React.CSSProperties;
  zIndex?: number;
};

const ModalForm: React.FC<ModalFormProps> = ({
  children,
  form,
  open,
  onCancel,
  mode,
  fields,
  title,
  formTitle,
  primaryActionLabel,
  topChildren = false,
  submitting,
  showResetButton = false,
  onSubmit,
  onValuesChange,
  width = 1050,
  mask = true,
  maskClosable = false,
  style,
  zIndex
}) => {
  useEffect(() => {
    const isActiveField = fields.some((field: IMetadata) => field.name === 'isActive');
    const isActiveValueInForm = form.getFieldValue('isActive');

    if (isActiveField && isActiveValueInForm === undefined) {
      form.setFieldValue('isActive', true);
    }
  }, [fields]); // eslint-disable-line

  const fieldGroups = groupMetadataFields(fields);

  const onFinish = async () => {
    try {
      await form.validateFields();
      onSubmit(form.getFieldsValue());
    } catch (error) {
      console.error('Form validation failed:', error);
    }
  };

  const handleFormFailure = (e: any) => {
    console.error('Form submission failed:', e);
  };

  const onResetField = () => {
    form.resetFields();
  };

  return (
    <Modal
      width={width}
      open={open}
      title={title}
      mask={mask}
      maskClosable={maskClosable}
      onCancel={onCancel}
      footer={null}
      style={style}
      zIndex={zIndex}
    >
      {submitting && <Loading />}
      <AntForm
        onValuesChange={onValuesChange}
        autoComplete="off"
        form={form}
        layout="vertical"
        onFinish={onFinish}
        onFinishFailed={handleFormFailure}
        style={{ maxHeight: '100%' }}
        scrollToFirstError
      >
        <div className="w-full overflow-auto pr-3 -mr-3" style={{ maxHeight: 'calc(100vh - 190px - 44px - 20px)' }}>
          {children && topChildren && <> {children} </>}
          {formTitle && <Title className="mb-2">{formTitle}</Title>}
          {fieldGroups.map((group, index) => (
            <Row key={index} gutter={24} style={{ marginBottom: 12 }} align="bottom">
              {group.map((field) => (
                <Col key={field.label} span={field?.span || 12}>
                  <GenericFormItem key={field.label} field={field} />
                </Col>
              ))}
            </Row>
          ))}
          {children && !topChildren && <> {children} </>}
        </div>
        <Flex justify="space-between">
          {showResetButton && (
            <Flex className="mt-3" gap={8}>
              <Button type="primary" htmlType="button" loading={submitting} onClick={onResetField}>
                Reset
              </Button>
            </Flex>
          )}
          <Flex justify="end" className="mt-3 w-full" gap={8}>
            <Button htmlType="button" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {primaryActionLabel ? primaryActionLabel : mode === Mode.Create ? 'Create' : 'Save'}
            </Button>
          </Flex>
        </Flex>
      </AntForm>
    </Modal>
  );
};

export default ModalForm;
