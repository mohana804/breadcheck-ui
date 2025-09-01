import React from 'react';

import { Flex, theme } from 'antd';

import { Text } from '@/components/custom/Typography';

type Props = { content: any; onClick: () => any };

export const ExampleQuestion: React.FC<Props> = ({ content, onClick }) => {
  const { token }: any = theme.useToken();
  return (
    <Flex
      className="px-4 py-2 rounded-lg cursor-pointer w-fit"
      onClick={onClick}
      style={{ background: token.colorPrimary }}
      gap={5}
    >
      {content.icon}
      <Text style={{ color: token.colorBackground }}>{content.text}</Text>
    </Flex>
  );
};
