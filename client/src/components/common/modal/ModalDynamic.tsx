'use client';

import React, { useEffect } from 'react';

import { Form as AntForm, Divider, Flex } from 'antd';
import styled from 'styled-components';

import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import { Text, Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { Mode } from '@/types/modal';
import { DynamicLayoutType } from '@/types/settings';

import TitleDivider from './TitleDivider';
import GenericFormItem from '../form/GenericFormItem';

const Container = styled(Flex)`
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
`;

const StyledDivider = styled(Divider)`
  height: inherit;
  border-width: 1px;
  margin-inline: 18px;
  color: ${(props) => props.theme.antd.colorBorder};
  border-color: ${(props) => props.theme.antd.colorBorder};
`;

export type ModalDynamicProps = {
  loading: boolean;
  type: string;
  modalState: { mode: Mode; data?: any } | undefined;
  onCancel: () => void;
  onSubmit: (payload: any) => void; // eslint-disable-line
};
const ModalDynamic: React.FC<ModalDynamicProps> = ({ loading, type, modalState, onCancel, onSubmit }) => {
  const action = modalState && modalState.mode === Mode.Create ? 'Create' : 'Edit';

  const [form] = AntForm.useForm<any>();

  useEffect(() => {
    if (modalState && modalState.data) {
      form.setFieldsValue({ ...modalState.data });
    }
  }, [modalState, form]);

  const handleFinish = async () => {
    const payload = { ...modalState?.data, ...form.getFieldsValue() };
    if (type === DynamicLayoutType.PageManager) {
      await onSubmit(payload);
    }
    form.resetFields();
  };
  return (
    <Modal
      width={1080}
      open={!!modalState}
      title={
        <>
          Dynamic UI
          <TitleDivider type="vertical" />
          {type === DynamicLayoutType.TemplateManager ? `${action} Template` : `${action} Page`}
        </>
      }
      footer={null}
      onCancel={onCancel}
    >
      <Container className="p-[48px]">
        <Flex vertical gap={32} justify="center" className="w-1/2">
          <div>
            <Text level={4}>{type === DynamicLayoutType.TemplateManager ? 'Templates' : 'Pages'} Help You</Text>
            <Title level={5}>Work Efficiently</Title>
          </div>
          <Text level={2}>
            {type === DynamicLayoutType.TemplateManager
              ? 'Use templates to create the different pieces of your site, and reuse them with one click whenever needed.'
              : 'Unleash your creativity and design stunning, elegant pages for your website.'}
          </Text>
        </Flex>
        <StyledDivider type="vertical" />
        <AntForm layout="vertical" form={form} onFinish={handleFinish}>
          <Flex vertical gap={16}>
            <Text level={4}>Choose {type === DynamicLayoutType.TemplateManager ? 'Template' : 'Page'} Type</Text>
            <GenericFormItem
              field={{
                label: 'Select The Type of Template You Want To Work On',
                name: 'type',
                type: FieldDataTypes.picklist,
                isEditable: true,
                isViewable: true,
                options: [{ value: 'landingPage', label: 'Landing Page' }],
                optionsKeyField: 'value',
                optionsNameField: 'label'
              }}
            />
            <GenericFormItem
              field={{
                cellClass: 'name-cell',
                name: 'name',
                type: FieldDataTypes.input,
                hide: false,
                isEditable: true,
                rules: [{ required: true }],
                isViewable: true,
                label: 'Name Your ' + (type === DynamicLayoutType.TemplateManager ? 'Template' : 'Page')
              }}
            />
            <div className="text-center">
              <Button type="primary" size="large" onClick={() => form.submit()} disabled={loading}>
                {action} {type === DynamicLayoutType.TemplateManager ? 'Template' : 'Page'}
              </Button>
            </div>
          </Flex>
        </AntForm>
      </Container>
    </Modal>
  );
};

export default ModalDynamic;
