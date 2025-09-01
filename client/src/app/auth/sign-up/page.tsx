'use client';

import React from 'react';

import { CheckCircleOutlined } from '@ant-design/icons';
import { Col, Row, theme } from 'antd';

import SignUpLeftSide from '@/components/auth/SignUpLeftSide';
import SignUpRightSide from '@/components/auth/SignUpRightSide';
import SignUpStatus from '@/components/auth/SignUpStatus';
import Loading from '@/components/common/loading/Loading';
import { useRegisterUserMutation } from '@/redux/actions';

const SignUp: React.FC = () => {
  const { token }: any = theme.useToken();
  const [registerUser, { isLoading = false, isSuccess = false, isError }] = useRegisterUserMutation();

  const handleSubmit = async (values: any) => {
    console.log(values);
    await registerUser(values);
  };

  return (
    <Row style={{ height: '100vh' }}>
      <Col span={12} style={{ display: 'grid', placeItems: 'center', background: token.colorBackground }}>
        {isError && (
          <SignUpStatus
            message={'The activation link is expired. Please contact administrator for support.'}
            icon={<CheckCircleOutlined style={{ fontSize: '40px' }} />}
            color="red"
            redirect={'/contact'}
            title={'Oops!'}
            texbtn="Contact Us"
          ></SignUpStatus>
        )}
        {isSuccess && (
          <SignUpStatus
            message={'We sent an invitation link your email address. Please follow the instruction in the email.'}
            icon={<CheckCircleOutlined style={{ fontSize: '40px' }} />}
            color="#52C41A"
            redirect={'/auth/sign-in'}
            title={'Success'}
            texbtn="OK"
          ></SignUpStatus>
        )}

        {!(isSuccess || isError) && <SignUpLeftSide loading={false} onSubmit={handleSubmit} />}
      </Col>
      <Col span={12}>
        <SignUpRightSide />
      </Col>
      {isLoading && <Loading />}
    </Row>
  );
};

export default SignUp;
