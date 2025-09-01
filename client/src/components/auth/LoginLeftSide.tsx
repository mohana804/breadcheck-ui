'use client';

import React, { useState } from 'react';

import { GoogleOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, Form, theme } from 'antd';
import { useRouter } from 'next/navigation';

import { FieldDataTypes } from '@/constants/app';

import GenericFormItem from '../common/form/GenericFormItem';
import { Text, Title } from '../custom/Typography';

/* eslint-disable */
type Props = { loading: boolean; errorMessage: string; onSubmit: (values: any) => any };
/* eslint-enable */

const LoginLeftSide: React.FC<Props> = ({ onSubmit, loading, errorMessage }) => {
  const [form] = Form.useForm();
  const { token } = theme.useToken();
  const router = useRouter();

  const [errors, setErrors] = useState([]);

  const handleFinish = async () => {
    setErrors([]);
    onSubmit(form.getFieldsValue());
  };

  const handleFinishFailed = (errorInfo: any) => {
    const errorsArray = errorInfo.errorFields.map((field: any) => ({
      name: field.name[0],
      message: field.errors[0]
    }));
    setErrors(errorsArray);
  };

  return (
    <Flex vertical gap={token.paddingLG} className="w-[400px]">
      <span>
        <Title level={1}>Welcome</Title>
        <Text level={2}>Please fill your detail to access your account</Text>
      </span>
      {errors.length > 0 && (
        <ul className="list-disc ml-4" style={{ color: token?.colorErrorText }}>
          {errors.map((error: any) => (
            <li key={error.name}>{error.message}</li>
          ))}
        </ul>
      )}
      {errorMessage !== '' && (
        <Text level={2} style={{ color: token?.colorErrorText }}>
          {errorMessage}
        </Text>
      )}
      <Form
        layout="vertical"
        form={form}
        onFinish={handleFinish}
        onFinishFailed={handleFinishFailed}
        initialValues={{ email: '', password: '' }}
      >
        <Flex vertical gap={token.padding}>
          {/* <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input size="large" placeholder="Enter Your Name" />
          </Form.Item> */}
          <GenericFormItem
            field={{
              cellClass: 'name-cell',
              name: 'email',
              type: FieldDataTypes.input,
              hide: false,
              isEditable: true,
              rules: [
                {
                  required: true,
                  message: "Email address can't be blank"
                },
                {
                  type: 'email',
                  message: 'Please enter a valid email address'
                }
              ],
              hasFeedback: form.getFieldError('email').length !== 0 ? true : false,
              isShowHelp: false,
              isViewable: true,
              labelRenderer: <span style={{ fontSize: '14px' }}>Name</span>,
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
              rules: [{ required: true, message: "Password can't be blank" }],
              hasFeedback: form.getFieldError('password').length !== 0 ? true : false,
              isShowHelp: false,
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
                labelRenderer: <span style={{ fontSize: '14px' }}>Remember</span>,
                span: 12
              }}
            />
            <Button
              type="link"
              onClick={() => router.push('/auth/forgot-password-request')}
              style={{ fontSize: '14px' }}
            >
              Forgot password?
            </Button>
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
          Sign In
        </Button>
        <Text level={2}>
          Don&apos;t have an account?{' '}
          <Button type="link" onClick={() => router.push('/auth/sign-up')} style={{ fontSize: '14px' }}>
            Sign up
          </Button>
        </Text>
      </Flex>

      <div>
        <Divider style={{ marginTop: 0, fontSize: '14px' }} plain>
          Or
        </Divider>
        <Button htmlType="button" size="large" icon={<GoogleOutlined />} style={{ width: '100%', fontSize: '16px' }}>
          Sign In with Google
        </Button>
      </div>
    </Flex>
  );
};

export default LoginLeftSide;
