'use client';
import React, { useContext, useState } from 'react';

import { Flex, Image, theme } from 'antd';
import styled from 'styled-components';

import { Link, Text } from '@/components/custom/Typography';
import { FileItem } from '@/components/qPilot/QPilotItemList';
import { ThemeContext } from '@/contexts/ThemeContext';
import { THEME } from '@/theme';

import { DefaultView } from './DefaultView';

const StyledBotResponse = styled('div')`
  ul {
    list-style-type: none;
    padding: 0;
    margin-top: 8px;
    margin-bottom: 8px;
  }
  li {
    margin: 0 !important;
    padding: var(--Size-Padding-paddingXS, 8px) var(--Size-Padding-padding, 16px) !important;
    border-radius: 8px;
    border: ${(props) => props.theme.antd.colorBorderBotChat};
    background: ${(props) => props.theme.antd.colorBackgroundBotChat};
    box-shadow: ${(props) => props.theme.antd.colorBoxShadowBotChat};
  }
  li:not(:last-child) {
    margin-bottom: 8px !important;
  }
`;

const ChatMessage = React.memo(function ChatMessage({ chat, questions, handleOnClickExampleQuestion }: any) {
  const { theme: currentTheme } = useContext(ThemeContext);
  const { token }: any = theme.useToken();

  const { userText, botResponse }: any = chat;

  const [showFullResponse, setShowFullResponse] = useState(false);
  const [hideButtons, setHideButtons] = useState(false);

  const toggleShowFullResponse = () => {
    setShowFullResponse(!showFullResponse);
  };

  return (
    <>
      {userText !== 'upload_file' && (
        <Flex vertical justify="end" align="end" gap={8} className="h-fit">
          <Flex
            vertical
            className="w-fit max-w-[280px] px-4 py-2 rounded-lg h-fit"
            style={{ background: token.colorPrimary }}
          >
            {userText?.type === 'file' ? (
              <div className="p-3 rounded-lg" style={{ background: token.colorPrimaryBg }}>
                <FileItem item={{ id: '', type: 'file', file: userText?.file }} hideActions />
              </div>
            ) : (
              <Text style={{ color: token.colorBackground }}>{userText}</Text>
            )}
          </Flex>
        </Flex>
      )}

      {!botResponse?.buttons ? (
        botResponse?.text?.length > 0 && (
          <Flex vertical justify="start" align="start" gap={8} className="h-fit">
            <Flex gap={8} align="center" className="h-fit overflow-hidden">
              <Flex justify="center" align="center" className="w-8 rounded-full">
                <Image
                  src={currentTheme === THEME.LIGHT ? '/chatbot/chatbot-light.png' : '/chatbot/chatbot-dark.png'}
                  alt="chatbot"
                  className="rounded-full"
                  preview={false}
                />
              </Flex>
              <Flex
                vertical
                align="start"
                className={`px-4 py-2 rounded-lg gap-2.5 max-w-[280px] h-fit`}
                style={{ background: token.colorBoxShadow, boxShadow: token.colorBoxShadowChat }}
              >
                <Text>
                  <StyledBotResponse
                    dangerouslySetInnerHTML={{ __html: botResponse?.text }}
                    className={`overflow-hidden transition-all duration-300 ${
                      showFullResponse
                        ? 'block max-h-none'
                        : 'display-webkit-box -webkit-box-orient-vertical -webkit-line-clamp-2 max-h-[6em]'
                    }`}
                  />
                  {botResponse?.text?.length > 120 && (
                    <Link onClick={toggleShowFullResponse} className="underline cursor-pointer">
                      {showFullResponse ? 'See less' : 'See more'}
                    </Link>
                  )}
                </Text>
              </Flex>
            </Flex>
          </Flex>
        )
      ) : (
        <DefaultView
          questions={questions}
          hideButtons={hideButtons}
          setHideButtons={setHideButtons}
          handleOnClickExampleQuestion={handleOnClickExampleQuestion}
        />
      )}
    </>
  );
});

export default ChatMessage;
