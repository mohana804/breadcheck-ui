import React from 'react';

import { Flex } from 'antd';
import Image from 'next/image';
import styled from 'styled-components';

import Logo from '../common/Logo';

const Wrapper = styled(Flex)`
  height: 100%;
  background: linear-gradient(218deg, #9181f4 -5.84%, #5038ed 106.73%);
  padding: 72px 40px 31px;
`;

const SignUpRightSide: React.FC = () => {
  return (
    <Wrapper vertical justify="end">
      <Image alt="bg-pattern" src={'/backgrounds/register-bg.png'} fill />
      <div style={{ zIndex: 1 }}>
        <Logo type="text-white" />
      </div>
    </Wrapper>
  );
};

export default SignUpRightSide;
