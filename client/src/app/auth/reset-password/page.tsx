'use client';

import React, { Suspense } from 'react';

import { Col, Row, theme } from 'antd';

import ResetPasswordSide from '@/components/auth/ResetPasswordSide';
import SignUpRightSide from '@/components/auth/SignUpRightSide';

const ResetPassword: React.FC = () => {
  const { token }: any = theme.useToken();
  return (
    <Suspense>
      <Row style={{ height: '100vh' }}>
        <Col span={12} style={{ display: 'grid', placeItems: 'center', background: token.colorBackground }}>
          <ResetPasswordSide loading={false} onSubmit={() => {}} />
        </Col>
        <Col span={12}>
          <SignUpRightSide />
        </Col>
      </Row>
    </Suspense>
  );
};

export default ResetPassword;
