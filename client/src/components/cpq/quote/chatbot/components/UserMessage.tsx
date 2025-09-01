'use client';
import { useContext } from 'react';

import { Flex, Image, theme } from 'antd';

import { Text } from '@/components/custom/Typography';
import { ThemeContext } from '@/contexts/ThemeContext';
import { THEME } from '@/theme';

import { DotsAnimation } from './DotsAnimation';

export default function UserMessage({ userInputs }: any) {
  const { theme: currentTheme } = useContext(ThemeContext);
  const { token }: any = theme.useToken();
  return (
    <>
      {/* User Input */}
      {userInputs !== 'upload_file' && (
        <Flex vertical justify="end" align="end" gap={8}>
          <Flex
            vertical
            className="w-fit max-w-[280px] px-4 py-2 rounded-lg"
            style={{ background: token.colorPrimary }}
          >
            <Text style={{ color: token.colorBackground }}>{userInputs}</Text>
          </Flex>
        </Flex>
      )}

      {/* AI generate */}
      <Flex vertical justify="start" align="start" gap={8}>
        <Flex gap={8} align="center" className="h-8">
          <Flex justify="center" align="center" className="w-8 h-8 rounded-[50px]">
            <Image
              src={currentTheme === THEME.LIGHT ? '/chatbot/chatbot-light.png' : '/chatbot/chatbot-dark.png'}
              alt="chatbot"
              className="rounded-full"
              preview={false}
            />
          </Flex>
          <DotsAnimation token={token} />
        </Flex>
      </Flex>
    </>
  );
}
