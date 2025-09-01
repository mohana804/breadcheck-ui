'use client';

import React from 'react';

import { GoogleOutlined } from '@ant-design/icons';
import { Button, Col, Divider, Flex, Form, Row, theme } from 'antd';
import { useRouter } from 'next/navigation';

import { FieldDataTypes } from '@/constants/app';

import GenericFormItem from '../common/form/GenericFormItem';
import { Text, Title } from '../custom/Typography';

/* eslint-disable */
type Props = { loading: boolean; onSubmit: (values: any) => any };
/* eslint-enable */

const SignUpLeftSide: React.FC<Props> = ({ onSubmit, loading }) => {
  const [form] = Form.useForm();
  const { token } = theme.useToken();
  const router = useRouter();

  const handleFinish = () => {
    onSubmit(form.getFieldsValue());
  };

  return (
    <Flex vertical gap={token.paddingLG} className="py-4">
      <span>
        <Title level={1}>Create an Account</Title>
        <Text level={2}>Please fill your details to create your account.</Text>
      </span>

      <Form layout="vertical" form={form} onFinish={handleFinish} initialValues={{ email: '', password: '' }}>
        <Flex vertical gap={token.padding}>
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <GenericFormItem
                field={{
                  cellClass: 'name-cell',
                  name: 'firstName',
                  type: FieldDataTypes.input,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  labelRenderer: <span style={{ fontSize: '14px' }}>First Name</span>,
                  pinned: 'left',
                  span: 24
                }}
                input={{ style: { fontSize: '16px' } }}
              />
            </Col>
            <Col span={12}>
              {' '}
              <GenericFormItem
                field={{
                  cellClass: 'name-cell',
                  name: 'lastName',
                  type: FieldDataTypes.input,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  labelRenderer: <span style={{ fontSize: '14px' }}>Last Name</span>,
                  pinned: 'left',
                  span: 24
                }}
                input={{ style: { fontSize: '16px' } }}
              />
            </Col>
          </Row>

          <GenericFormItem
            field={{
              cellClass: 'name-cell',
              name: 'companyName',
              type: FieldDataTypes.input,
              hide: false,
              isEditable: true,
              rules: [{ required: true }],
              isViewable: true,
              labelRenderer: <span style={{ fontSize: '14px' }}>Company Name</span>,
              pinned: 'left',
              span: 24
            }}
            input={{ style: { fontSize: '16px' } }}
          />
          <GenericFormItem
            field={{
              cellClass: 'name-cell',
              name: 'phone',
              type: FieldDataTypes.phoneNumber,
              hide: false,
              isEditable: true,
              rules: [{ required: true }],
              isViewable: true,
              labelRenderer: <span style={{ fontSize: '14px' }}>Contact Number</span>,
              pinned: 'left',
              span: 24
            }}
            input={{ style: { fontSize: '16px' } }}
          />
          <GenericFormItem
            field={{
              cellClass: 'name-cell',
              name: 'email',
              type: FieldDataTypes.input,
              hide: false,
              isEditable: true,
              rules: [{ required: true, type: 'email' }],
              isViewable: true,
              labelRenderer: <span style={{ fontSize: '14px' }}>Email Address</span>,
              pinned: 'left',
              span: 24
            }}
            input={{ style: { fontSize: '16px' } }}
          />
          <GenericFormItem
            field={{
              cellClass: 'cell',
              name: 'password',
              type: FieldDataTypes.password,
              hide: false,
              isEditable: true,
              isViewable: true,
              rules: [{ required: true }],
              labelRenderer: <span style={{ fontSize: '14px' }}>Password</span>,
              span: 24
            }}
            input={{ style: { fontSize: '16px' } }}
          />
          <Flex align="center" justify="space-between">
            <GenericFormItem
              field={{
                cellClass: 'cell',
                name: 'remember',
                type: FieldDataTypes.checkbox,
                hide: false,
                isEditable: true,
                isViewable: true,
                labelRenderer: (
                  <span style={{ fontSize: '14px' }}>
                    I agree with Terms of Service, Privacy Policy, and default Notification Settings.
                  </span>
                ),
                span: 12
              }}
              input={{ style: { fontSize: '16px' } }}
            />
          </Flex>
        </Flex>
      </Form>

      <Flex vertical align="center">
        <Button
          type="primary"
          size="large"
          style={{ width: '100%', marginBottom: token.paddingSM, fontSize: '16px' }}
          onClick={() => form.submit()}
          loading={loading}
        >
          Sign Up
        </Button>
        <Text level={2}>
          Already have an account?
          <Button type="link" onClick={() => router.push('/auth/sign-in')} style={{ fontSize: '14px' }}>
            Sign in
          </Button>
        </Text>
      </Flex>
      <div>
        <Divider style={{ marginTop: 0, fontSize: '14px' }} plain>
          Or
        </Divider>
        <Button htmlType="button" size="large" icon={<GoogleOutlined />} style={{ width: '100%', fontSize: '16px' }}>
          Sign Up with Google
        </Button>
      </div>
    </Flex>
  );
};

export default SignUpLeftSide;
