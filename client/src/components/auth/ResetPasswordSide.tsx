'use client';

import React, { useEffect, useState } from 'react';

import { CheckCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Form, theme } from 'antd';
import { isEmpty } from 'lodash';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';

import { FieldDataTypes } from '@/constants/app';
import { useLogoutUserMutation, useResetPwdMutation, useValidateAuthTokenQuery } from '@/redux/actions';
import { setIsUserAuthenticated, setIsUserLoggedOut } from '@/redux/silces/auth/authSlice';
import { getLocalStorage } from '@/utils/localStorage';

import SignUpStatus from './SignUpStatus';
import GenericFormItem from '../common/form/GenericFormItem';
import Loading from '../common/loading/Loading';
import { Text, Title } from '../custom/Typography';

/* eslint-disable */
type Props = { loading: boolean; onSubmit: (values: any) => any };
/* eslint-enable */

const ResetPasswordSide: React.FC<Props> = ({ loading }) => {
  const { token: tokenGap } = theme.useToken();
  const [resetForm] = Form.useForm();
  const searchParams = useSearchParams();
  const passwordeFormVal = Form.useWatch('newPassword', resetForm);
  const cPasswordFormVal = Form.useWatch('confirmPassword', resetForm);
  const token = searchParams?.get('token');
  const source = searchParams?.get('source');
  const dispatch = useDispatch();
  const [, setIsTokenValid] = useState(false);
  const [email, setEmail] = useState(getLocalStorage('email'));
  const [isMatchPasswords, setIsMatchPasswords] = useState(true);
  const [resetPwd, { isLoading: isPWLoading, isSuccess: isPWSuccess, isError: isPWError }] = useResetPwdMutation();
  const [logoutUser] = useLogoutUserMutation();
  const {
    data: tokenValidationData = [],
    isError,
    isLoading,
    isSuccess
  } = useValidateAuthTokenQuery(token, { skip: !token });

  const router = useRouter();

  useEffect(() => {
    if (isSuccess && !isEmpty(tokenValidationData)) {
      setIsTokenValid(tokenValidationData?.data.isTokenValid);
      if (tokenValidationData?.data?.isTokenValid) {
        setEmail(tokenValidationData?.data?.userId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenValidationData]);

  const handleFinish = async () => {
    const formValues = resetForm.getFieldsValue();
    setIsMatchPasswords(passwordeFormVal === cPasswordFormVal);
    if (passwordeFormVal !== cPasswordFormVal) {
      // dispatchResponseMessage({
      //   response: '',
      //   entity: '',
      //   messageType: 'error',
      //   name: '',
      //   errorMessage: <>Not matching passwords</>
      // })
      return;
    }
    await resetPwd({
      ...formValues,
      userId: email
    });
    if (source === 'app') {
      signOut();
    }
  };

  const signOut = async () => {
    const response: any = await logoutUser({});
    const isSuccessRQ = response?.data?.statusCode === 200;

    if (isSuccessRQ) {
      dispatch(setIsUserAuthenticated(false));
      dispatch(setIsUserLoggedOut(true));
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('uuid');
      localStorage.removeItem('email');
      localStorage.removeItem('roles');
    }
  };

  return (
    <>
      {isPWSuccess && (
        <SignUpStatus
          message={'Password successfully updated. Click Sign in to access your account now.'}
          icon={<CheckCircleOutlined style={{ fontSize: '40px' }} />}
          color="#52C41A"
          redirect={'/auth/sign-in'}
          title={'Success'}
          texbtn="Sign in"
        ></SignUpStatus>
      )}
      {!isPWSuccess && (
        <Flex vertical gap={tokenGap.paddingLG}>
          <Title level={1}>Reset Password?</Title>
          <Flex vertical style={{ maxWidth: '404px' }}>
            {(isError || isPWError) && (
              <Text className="mt-4" style={{ color: 'red' }}>
                We don&apos;t have an account with that email address. Please try again
              </Text>
            )}
            {!isMatchPasswords && (
              <Text className="mt-4" style={{ color: 'red' }}>
                Not matching passwords
              </Text>
            )}
          </Flex>

          <Form
            layout="vertical"
            form={resetForm}
            onFinish={handleFinish}
            initialValues={{ newPassword: '', confirmPassword: '' }}
          >
            <Flex vertical gap={tokenGap.padding}>
              <GenericFormItem
                field={{
                  cellClass: 'name-cell',
                  name: 'newPassword',
                  type: FieldDataTypes.password,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  labelRenderer: <span style={{ fontSize: '14px' }}>New Password</span>,
                  pinned: 'left',
                  span: 24
                }}
                input={{ style: { fontSize: '16px' } }}
              />
              <GenericFormItem
                field={{
                  cellClass: 'name-cell',
                  name: 'confirmPassword',
                  type: FieldDataTypes.password,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  labelRenderer: <span style={{ fontSize: '14px' }}>Confirm New Password</span>,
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
              style={{ width: '100%', marginBottom: tokenGap.paddingSM, fontSize: '16px' }}
              onClick={() => resetForm.submit()}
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
          {(isPWLoading || isLoading) && <Loading />}
        </Flex>
      )}
    </>
  );
};

export default ResetPasswordSide;
