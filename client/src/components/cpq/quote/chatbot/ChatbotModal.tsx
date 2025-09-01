'use client';

import { useContext, useEffect, useRef, useState } from 'react';

import {
  ClearOutlined,
  CloseOutlined,
  CustomerServiceOutlined,
  MoreOutlined,
  PaperClipOutlined,
  RedditOutlined,
  ReloadOutlined,
  SearchOutlined,
  SendOutlined
} from '@ant-design/icons';
import { Dropdown, Flex, FloatButton, Image, Input, Modal, Skeleton, Upload, theme } from 'antd';
import { UploadFile } from 'antd/lib';
import classNames from 'classnames';
import { each, isEmpty, map, uniqueId } from 'lodash';
import styled from 'styled-components';
import { v4 as uuid } from 'uuid';

import Button from '@/components/custom/Button';
import { Text } from '@/components/custom/Typography';
import QPilotItemList from '@/components/qPilot/QPilotItemList';
import { ThemeContext } from '@/contexts/ThemeContext';
import useAppSelector from '@/hooks/useAppSelector';
import { useGetStatusQuery, useSendMessageMutation, useUploadFileMutation } from '@/redux/actions/rasaAPI';
import { THEME } from '@/theme';
import { IQPilotItem, QPilotItemType } from '@/types/qPilot';

import ChatMessage from './components/ChatMessage';
import { DefaultView } from './components/DefaultView';
import UserMessage from './components/UserMessage';
import './style.css';

const StyledModal = styled(Modal)`
  padding: 0 !important;
  .ant-modal-header {
    margin-bottom: 0px;
  }
  .ant-modal-header,
  .ant-modal-title {
    background: ${(props) => props.theme.antd.colorPrimary};
  }
  .ant-modal-title {
    display: flex;
  }
  .ant-modal-content {
    background-color: ${(props) => props.theme.antd.colorBackground};
  }
  .ant-modal-close {
    top: 12px;
    color: ${(props) => props.theme.antd.colorBackground};
  }
  box-shadow: ${(props) => `0px 10px 20px 0px ${props.theme.antd.colorBoxShadow}`};
`;

const StyledFloatBtn = styled(FloatButton)`
  box-shadow: ${(props) => `0px 2px 16px 4px ${props.theme.antd.colorFloatButton}`};
  .ant-float-btn-body {
    background: ${(props) => props.theme.antd.colorPrimary};
  }
  .ant-float-btn-body:hover {
    border: ${(props) => `2px solid ${props.theme.antd.colorBackground}`};
  }
`;

export const ChatbotModal = () => {
  const { theme: currentTheme } = useContext(ThemeContext);
  const { token }: any = theme.useToken();

  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [message, setMessage] = useState<any>(null);
  const inputRef = useRef<any>();
  const [chatHistory, setChatHistory] = useState<any>([]);
  const [userInputs, setUserInputs] = useState<any>();
  const messagesEndRef = useRef<any>(null);
  const [tempFiles, setTempFiles] = useState<UploadFile[]>([]);
  const [senderId, setSenderId] = useState<any>();
  const [hideButtons, setHideButtons] = useState<boolean>(false);
  const [isRestart, setRestart] = useState<boolean>(false);

  const user = useAppSelector((state) => state.auth.loggedInUser);

  const [sendMessage, { data, isLoading }] = useSendMessageMutation();
  const { data: dataStatus, isLoading: isLoadingStatus }: any = useGetStatusQuery({});
  const [uploadFile] = useUploadFileMutation();

  useEffect(() => {
    setSenderId(uuid());
  }, []);

  useEffect(() => {
    if (data && !isRestart && userInputs) {
      const formatBotResponse = () => {
        if (data.length === 0) {
          return [{ text: 'I am facing some issues, please try again later!!!' }];
        } else if (data.length === 1) {
          return data;
        } else {
          const groupedText = data.reduce((acc: any, item: any) => {
            if (!acc[item.recipient_id]) {
              acc[item.recipient_id] = '';
            }
            acc[item.recipient_id] += item.text + '\n';
            return acc;
          }, {});

          const result = Object.keys(groupedText).map((id) => ({
            recipient_id: id,
            text: groupedText[id].trim().replace(/\n/g, '<br>')
          }));

          return result;
        }
      };

      const botMessage = formatBotResponse();

      setChatHistory((prev: any) => [
        ...prev,
        {
          id: uniqueId(),
          userText: userInputs,
          botResponse: botMessage[0]
        }
      ]);

      setUserInputs(null);
    }
  }, [data, userInputs, isRestart]);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const showModal = () => {
    setIsOpen(true);
  };

  const handleOk = () => {
    setIsOpen(false);
  };

  const handleCancel = () => {
    setIsOpen(false);
    setMessage(null);
  };

  const handleUploadFile = async () => {
    if (!isEmpty(tempFiles)) {
      const uploadedFiles = tempFiles;

      const uploadFilesPromise = map(uploadedFiles, async (file) => {
        const formData = new FormData();
        formData.set('user_id', user?.id);
        formData.set('file', file.originFileObj as File);
        const response: any = await uploadFile(formData);

        if (response?.data) {
          return {
            file: file.originFileObj,
            response: response.data
          };
        } else {
          return {
            file: file.originFileObj,
            response: response.error.data
          };
        }
      });

      const dataRes: any = await Promise.all(uploadFilesPromise);
      if (!isEmpty(dataRes)) {
        let newMessages: any[] = [];
        let files: any[] = [];
        each(dataRes, (eachData: any) => {
          files.push(eachData?.response?.file_id);
          return newMessages.push({
            id: uniqueId(),
            userText: { type: 'file', file: eachData?.file },
            botResponse: { text: '' }
          });
        });

        setChatHistory((prev: any) => [...prev, ...newMessages]);

        setUserInputs('upload_file');

        sendMessage({
          sender: senderId,
          message: files.join(',')
        });

        setTempFiles([]);
      }
    }
  };

  const handleClickedSend = async () => {
    await handleUploadFile();
    if (message) {
      sendMessage({
        sender: senderId,
        message: message
      });
      setUserInputs(message);
      setMessage(null);
    }
  };

  const handleClear = () => {
    setMessage(null);
    setUserInputs(null);
    setChatHistory([]);
    setHideButtons(false);
  };

  const handleRestart = () => {
    setRestart(true);
    sendMessage({
      sender: senderId,
      message: '/restart'
    });
    setTimeout(() => {
      setRestart(false);
      setMessage(null);
      setUserInputs(null);
      setChatHistory([]);
      setHideButtons(false);
    }, 1000);
  };

  const suffix = [
    <SendOutlined
      key="3"
      className={`${message ? '' : 'text-opacity-45'}`}
      style={{ color: message ? token.colorPrimary : token.colorTextBg }}
      onClick={handleClickedSend}
    />
  ];

  const items = [
    {
      key: '1',
      label: (
        <Flex gap={8} justify="start" align="center" onClick={handleClear}>
          <ClearOutlined className="text-base text-primary" />
          <Text className="text-sm font-normal" onClick={handleClear}>
            Clear
          </Text>
        </Flex>
      )
    },
    {
      key: '2',
      label: (
        <Flex gap={8} justify="start" align="center" onClick={handleRestart}>
          <ReloadOutlined className="text-base text-primary" />
          <Text className="text-sm font-normal" onClick={handleRestart}>
            Restart
          </Text>
        </Flex>
      )
    }
  ];

  const handleOnChangeMessage = (e: any) => {
    setMessage(e.target.value);
  };

  const handleOnPressEnter = async (e: any) => {
    await handleUploadFile();
    const input = e.target.value;
    if (input) {
      sendMessage({
        sender: senderId,
        message: input
      });
      setUserInputs(input);
      setMessage(null);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleUploadFiles = (fileList: UploadFile[]) => {
    setTempFiles(fileList);
  };

  const handleTempFilesAction = (type: string, item: IQPilotItem) => {
    if (type === 'delete') {
      setTempFiles((prev) => prev.filter((f) => f.uid !== item.id));
    }
  };

  const questions = [
    {
      icon: <SearchOutlined style={{ color: token.colorBackground }} />,
      text: 'Search Product',
      payload: '/search_product'
    },
    {
      icon: <CustomerServiceOutlined style={{ color: token.colorBackground }} />,
      text: 'Get Support',
      payload: '/get_support'
    },
    {
      icon: <RedditOutlined style={{ color: token.colorBackground }} />,
      text: 'Data Analytics',
      payload: '/get_data_analytics'
    }
  ];

  const handleOnClickExampleQuestion = (index: number) => {
    const question = questions[index];
    setUserInputs(question.text);
    sendMessage({
      sender: senderId,
      message: question.payload
    });
    setHideButtons(true);
    setUserInputs(question.text);
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, userInputs]);

  return (
    <>
      <StyledFloatBtn
        icon={
          !isOpen ? (
            <Image
              src={currentTheme === THEME.LIGHT ? '/chatbot/chatbot-light.png' : '/chatbot/chatbot-dark.png'}
              alt="chatbot"
              className={`h-full rounded-full ${isHovered ? 'p-0.5' : ''}`}
              preview={false}
            />
          ) : (
            <CloseOutlined style={{ fontSize: '24px', color: token.colorBackground, cursor: 'pointer' }} />
          )
        }
        className={`chatbot-float-btn w-12 h-12 bottom-[4%] right-[4%]`}
        onClick={showModal}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      ></StyledFloatBtn>

      <StyledModal
        title={
          <Flex justify="space-between" className="w-full items-center">
            <Flex justify="start" align="center" className="h-11 gap-2.5">
              <Flex justify="center" align="center" className="w-10 h-10 rounded-[100px]">
                <Image
                  src={currentTheme === THEME.LIGHT ? '/chatbot/chatbot-light.png' : '/chatbot/chatbot-dark.png'}
                  alt="chatbot"
                  className="rounded-full"
                  preview={false}
                />
              </Flex>

              <Flex vertical>
                <Text style={{ color: token.colorBackground }}>Rasa</Text>
                {isLoadingStatus ? (
                  <Skeleton.Button active size="small" className="h-4" />
                ) : (
                  <Flex gap={4} align="center">
                    {dataStatus?.model_id && dataStatus?.model_file ? (
                      <>
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <Text className="text-green-500 text-xs font-light">Online</Text>
                      </>
                    ) : (
                      <>
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <Text className="text-red-500 text-xs font-light">Offline</Text>
                      </>
                    )}
                  </Flex>
                )}
              </Flex>
            </Flex>

            <Flex>
              <Dropdown menu={{ items }} placement="bottomRight">
                <Button
                  type="text"
                  shape="circle"
                  className={currentTheme === THEME.LIGHT ? 'hover:bg-white' : 'hover:bg-black'}
                  style={{ background: token.colorPrimary }}
                  icon={
                    <MoreOutlined className="text-2xl hover:text-[#5555DC]" style={{ color: token.colorBackground }} />
                  }
                />
              </Dropdown>
              <Button
                type="text"
                shape="circle"
                icon={
                  <CloseOutlined className="text-2xl hover:text-[#5555DC]" style={{ color: token.colorBackground }} />
                }
                onClick={handleCancel}
                className={currentTheme === THEME.LIGHT ? 'hover:bg-white' : 'hover:bg-black'}
                style={{ background: token.colorPrimary }}
              />
            </Flex>
          </Flex>
        }
        width={406}
        // height={568}
        closable={false}
        open={isOpen}
        mask={false}
        className="custom-modal chatbot-modal fixed right-[4%]"
        style={{ bottom: 'calc(4% + 55px)', top: 'unset' }}
        onCancel={handleCancel}
        onOk={handleOk}
        footer={
          <>
            {!isEmpty(tempFiles) && (
              <div
                style={{ boxShadow: token.colorBoxShadowInput, background: token.colorMiniBagItem }}
                className="p-2 overflow-x-auto"
              >
                <QPilotItemList
                  horizontal
                  type={QPilotItemType.Files}
                  items={tempFiles.map((file) => ({ id: file.uid, file: file.originFileObj, type: 'file' }))}
                  onAction={handleTempFilesAction}
                />
              </div>
            )}
            <Input
              ref={inputRef}
              className="chatbot-modal-input px-[11px] h-[48px] text-base"
              placeholder="Send a message"
              suffix={suffix}
              prefix={
                <Upload
                  multiple
                  className="cursor-pointer"
                  fileList={tempFiles}
                  showUploadList={false}
                  onChange={(e) => handleUploadFiles(e.fileList)}
                >
                  <PaperClipOutlined className="text-base" />
                </Upload>
              }
              value={message}
              onChange={handleOnChangeMessage}
              onPressEnter={handleOnPressEnter}
              style={{
                boxShadow: token.colorBoxShadowInput,
                background: token.colorMiniBagItem,
                borderRadius: !isEmpty(tempFiles) ? '0 0 10px 10px' : ''
              }}
            ></Input>
          </>
        }
      >
        <>
          <Flex
            vertical
            gap={8}
            className={classNames('overflow-y-auto pt-5 h-[342px]', {
              'pr-4': chatHistory.length >= 1
            })}
          >
            <DefaultView
              questions={questions}
              hideButtons={hideButtons}
              handleOnClickExampleQuestion={handleOnClickExampleQuestion}
            />
            {chatHistory &&
              chatHistory.map((chat: any) => (
                <ChatMessage
                  chat={chat}
                  key={chat.id}
                  questions={questions}
                  handleOnClickExampleQuestion={handleOnClickExampleQuestion}
                />
              ))}
            {isLoading && <UserMessage userInputs={userInputs} />}
            <div ref={messagesEndRef} />
          </Flex>
        </>
      </StyledModal>
    </>
  );
};
