'use client';

import React from 'react';

import { Col, Row, theme } from 'antd';

import ForgotPasswordSide from '@/components/auth/ForgotPasswordSide';
import SignUpRightSide from '@/components/auth/SignUpRightSide';

const ForgotPasswordRequest: React.FC = () => {
  const { token }: any = theme.useToken();
  return (
    <Row style={{ height: '100vh' }}>
      <Col span={12} style={{ display: 'grid', placeItems: 'center', background: token.colorBackground }}>
        <ForgotPasswordSide loading={false} onSubmit={() => {}} />
      </Col>
      <Col span={12}>
        <SignUpRightSide />
      </Col>
    </Row>
  );
};

export default ForgotPasswordRequest;
