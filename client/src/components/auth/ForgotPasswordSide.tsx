'use client';

import React, { useState } from 'react';

import { CheckCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Form, theme } from 'antd';
import { useRouter } from 'next/navigation';

import { FieldDataTypes } from '@/constants/app';
import { useForgotPwdMutation } from '@/redux/actions';
import { api_statuses } from '@/types/api';

import SignUpStatus from './SignUpStatus';
import GenericFormItem from '../common/form/GenericFormItem';
import Loading from '../common/loading/Loading';
import { Text, Title } from '../custom/Typography';

/* eslint-disable */
type Props = { loading: boolean; onSubmit: (values: any) => any };
/* eslint-enable */

const ForgotPasswordSide: React.FC<Props> = ({ loading }) => {
  const [form] = Form.useForm();
  const { token } = theme.useToken();
  const router = useRouter();
  const [forgotPwd, { isLoading, isSuccess, isError }] = useForgotPwdMutation();
  const [isSubmitError, setIsSubmitError] = useState(false);

  const handleFinish = async () => {
    const formValues = form.getFieldsValue();
    const payload = {
      ...formValues,
      resetUrl: `${process.env.NEXT_PUBLIC_REDIRECT_URI}/auth/reset-password`
    };
    try {
      const resetResponse: any = await forgotPwd(payload);
      if (resetResponse?.error?.data?.status?.toLowerCase() === api_statuses.failure) {
        setIsSubmitError(true);
      }
      if (resetResponse?.data?.status?.toLowerCase() === api_statuses.success) {
        setIsSubmitError(false);
      }
    } catch (error) {
      setIsSubmitError(true);
    }
  };

  return (
    <>
      {isSuccess && !isSubmitError && (
        <SignUpStatus
          message={
            'If this email address was used to create an account, instructions to reset your password will be sent to you. Please check your email.'
          }
          icon={<CheckCircleOutlined style={{ fontSize: '40px' }} />}
          color="#52C41A"
          redirect={'/auth/sign-in'}
          title={'Success'}
          texbtn="Sign in"
        ></SignUpStatus>
      )}
      {!isSuccess && (
        <Flex vertical gap={token.paddingLG}>
          <Title level={1}>Forgot Password?</Title>
          <Flex vertical style={{ maxWidth: '404px' }}>
            {(isError || isSubmitError) && (
              <Text className="mt-4" style={{ color: 'red' }}>
                We don&rsquo;t have an account with that email address. Please try again
              </Text>
            )}
            <Text style={{ marginTop: '72px' }}>
              Enter the email address you used when you joined and we&rsquo;ll send you instructions to reset your
              password.
            </Text>
            <Text className="mt-4">
              For security reasons, we do NOT store your password. So rest assured that we will never send your password
              via email.
            </Text>
          </Flex>

          <Form layout="vertical" form={form} onFinish={handleFinish} initialValues={{ email: '' }}>
            <Flex vertical gap={token.padding}>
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
              Submit
            </Button>
            <Text level={2}>
              <Button type="link" onClick={() => router.push('/auth/sign-in')} style={{ fontSize: '14px' }}>
                Return to sign in
              </Button>
            </Text>
          </Flex>
          {isLoading && <Loading />}
        </Flex>
      )}
    </>
  );
};

export default ForgotPasswordSide;
