import React from 'react';

import { Flex } from 'antd';
import Image from 'next/image';
import styled from 'styled-components';

import Logo from '../common/Logo';
import { Title } from '../custom/Typography';

const Wrapper = styled(Flex)`
  height: 100%;
  background: linear-gradient(218deg, #9181f4 -5.84%, #5038ed 106.73%);
  padding-bottom: 31px;
`;

const LoginRightSide: React.FC = () => {
  return (
    <Wrapper vertical justify="space-between">
      <Image alt="bg-pattern" src={'/backgrounds/login-bg-pattern.png'} fill objectFit="cover" />
      <Image alt="bg-pattern-1" src={'/backgrounds/login-bg-pattern-1.png'} fill objectFit="cover" />
      <Flex justify="center" className="w-[500px] mx-auto relative top-[20%]">
        <Title style={{ color: '#fff', fontSize: '30px', fontWeight: 400, lineHeight: '38px' }}>
          A Gen-AI powered platform for Subscription / Consumption Economics
        </Title>
        <Image alt="thunderbolt" src={'/backgrounds/thunderbolt.png'} width={79} height={79} />
      </Flex>
      <Image alt="shake-hands" src={'/backgrounds/shake-hands.png'} fill objectFit="cover" />
      <Logo type="text-white" />
    </Wrapper>
  );
};

export default LoginRightSide;
