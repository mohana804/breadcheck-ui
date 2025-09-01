import React from 'react';

import { Button, Flex, theme } from 'antd';
import { useRouter } from 'next/navigation';

import { Title } from '../custom/Typography';

type Props = {
  title: string;
  message: string;
  icon: React.ReactNode;
  redirect: string;
  color: string;
  texbtn: string;
};

const SignUpStatus: React.FC<Props> = ({ ...props }) => {
  const { token } = theme.useToken();
  const router = useRouter();

  return (
    <Flex vertical gap={token.paddingLG} style={{ padding: '160px' }}>
      <Flex style={{ color: props.color }}>
        {props.icon}
        <span className="ml-3">
          <Flex>
            <Title level={1} style={{ fontWeight: 400, color: 'inherit' }}>
              {props.title}
            </Title>
          </Flex>
        </span>
      </Flex>
      <Flex justify="center" style={{ marginTop: '72px' }}>
        {props.message}
      </Flex>
      <Flex className="mt-12">
        <Button
          className="w-full"
          onClick={() => {
            router.push(props.redirect);
          }}
          type="primary"
        >
          {props.texbtn}
        </Button>
      </Flex>
    </Flex>
  );
};

export default SignUpStatus;
