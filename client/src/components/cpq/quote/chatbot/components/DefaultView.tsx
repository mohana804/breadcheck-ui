'use client';
import React, { useContext } from 'react';

import { Flex, Image, theme } from 'antd';

import { Text } from '@/components/custom/Typography';
import { ThemeContext } from '@/contexts/ThemeContext';
import { THEME } from '@/theme';

import { ExampleQuestion } from './ExampleQuestion';

type Props = {
  questions: any[];
  hideButtons: boolean;
  setHideButtons?: (hide: boolean) => any; //  eslint-disable-line
  handleOnClickExampleQuestion: (index: any) => any; //  eslint-disable-line
};

export const DefaultView: React.FC<Props> = ({
  questions,
  hideButtons,
  setHideButtons,
  handleOnClickExampleQuestion
}) => {
  const { theme: currentTheme } = useContext(ThemeContext);
  const { token }: any = theme.useToken();
  return (
    <>
      <Flex vertical justify="start" align="start" gap={8}>
        <Flex gap={8} align="center" className="h-fit">
          <Flex justify="center" align="center" className="w-8 rounded-full">
            <Image
              src={currentTheme === THEME.LIGHT ? '/chatbot/chatbot-light.png' : '/chatbot/chatbot-dark.png'}
              alt="chatbot"
              className="rounded-full"
              preview={false}
            />
          </Flex>
          <Flex
            align="center"
            className="px-4 py-2 rounded-lg gap-2.5"
            style={{ background: token.colorBoxShadow, boxShadow: token.colorBoxShadowChat }}
          >
            <Text>Hello, I’m Rasa! Can I help you?</Text>
          </Flex>
        </Flex>
      </Flex>
      {!hideButtons && (
        <>
          <Text level={2} style={{ color: token.colorTextDescription }}>
            Click to send
          </Text>
          {questions &&
            questions.map((question: any, index: any) => (
              <ExampleQuestion
                key={index}
                content={question}
                onClick={() => {
                  if (setHideButtons) setHideButtons(true);
                  handleOnClickExampleQuestion(index);
                }}
              />
            ))}
        </>
      )}
    </>
  );
};
