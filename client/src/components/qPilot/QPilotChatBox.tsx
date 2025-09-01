'use client';
import React, { useEffect, useRef, useState } from 'react';

import { FileOutlined, LinkOutlined, QuestionCircleOutlined, SendOutlined } from '@ant-design/icons';
import { Button, Flex, Upload, UploadFile, Table, theme } from 'antd';
import { filter, find, get, isEmpty, keys, map, some } from 'lodash';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

import { RouteNames } from '@/constants/route';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useChatMutation,
  useGetChatHistoryByConversationIdQuery,
  useSetContextMutation,
  useUploadChatFileMutation,
  useDeleteConversationMutation
} from '@/redux/actions';
import qPilotAPI from '@/redux/actions/qPilotAPI';
import { useSendMessageMutation } from '@/redux/actions/rasaAPI';
import { inputDefaultShadow } from '@/theme/shadows';
import { IAgent, IQPilotItem, IQPilotMessage } from '@/types/qPilot';
import { isTabularResponse, parseOpportunityResponse } from '@/utils/qpilotUtils';

import MessageBubble from './MessageBubble';
import PinnedAttachments from './PinnedAttachments';
import QPilotItemList from './QPilotItemList';
import Input from '../custom/Input';
import { Title } from '../custom/Typography';

type Props = {
  isAnalyze: boolean;
  userId: string;
  agent: IAgent;
  uploadFiles: UploadFile[];
  triggerClearChat: number;
  selectedContextFile?: IQPilotItem;
  selectedContextTable?: string;
  selectedConversation?: IQPilotItem;
  allFiles?: IQPilotItem[];
  pinnedFiles?: IQPilotItem[];
  expand?: { left: boolean; right: boolean };
  // eslint-disable-next-line
  onConversationCreated: (conversation: IQPilotItem) => void;
  onClickFile: () => any;
  onRefetchDataSet: () => any;
  onAnalyze: () => any;
  setUploadFile: any;
};

interface ChatResponse {
  content?: string;
  data?: any;
  response?: string;
  Assistant?: string;
  message?: string;
  error?: { message?: string; detail?: string };
  faqs?: string[];
  conversation_id?: string;
  message_id?: string;
  [key: string]: any;
}

const QPilotChatBox: React.FC<Props> = ({
  isAnalyze,
  userId,
  agent,
  allFiles,
  pinnedFiles,
  uploadFiles,
  triggerClearChat,
  selectedContextFile,
  selectedContextTable,
  selectedConversation,
  expand,
  onConversationCreated,
  onClickFile,
  onRefetchDataSet,
  onAnalyze,
  setUploadFile
}) => {
  const { token } = theme.useToken();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [messages, setMessages] = useState<IQPilotMessage[]>([]);
  const [tempFiles, setTempFiles] = useState<UploadFile[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [responding, setResponding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [faqs, setFaqs] = useState<string[]>([]);
  const chatBoxRef = useRef<HTMLDivElement>(null);
  const [expandedCategories] = useState<string[]>([]);
  // eslint-disable-next-line
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [isNewMessageSent, setIsNewMessageSent] = useState(false);
  const [isNewChat, setIsNewChat] = useState(true);

  const { data: chatHistory, isFetching: isFetchingHistory } = useGetChatHistoryByConversationIdQuery(
    {
      agentType: agent,
      conversationId: selectedConversation?.id || '',
      limit: 20
    },
    { skip: !selectedConversation?.id || isNewChat }
  );
  const [chat] = useChatMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadChatFileMutation();
  const [setContext] = useSetContextMutation();
  const [sendMessage] = useSendMessageMutation();
  const [deleteConversation] = useDeleteConversationMutation();

  useEffect(() => {
    setUploadFile(isUploading);
  }, [isUploading, setUploadFile]);

  useEffect(() => {
    console.log('Clearing messages due to:', { triggerClearChat, selectedConversation, isNewMessageSent });
    if (!isNewMessageSent) {
      setMessages([]);
      setFaqs([]);
      setIsNewMessageSent(false);
      setInputValue('');
      setIsNewChat(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerClearChat]);

  useEffect(() => {
    console.log('Selected conversation changed:', { conversationId: selectedConversation?.id, isNewMessageSent });
    if (selectedConversation?.id && !isNewMessageSent) {
      setMessages([]);
      setFaqs([]);
      setIsNewMessageSent(false);
      setInputValue('');
      setIsNewChat(false);
    } else if (!selectedConversation?.id) {
      setMessages([]);
      setIsNewChat(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedConversation?.id]);

  useEffect(() => {
    if (!intervalId && some(allFiles, (f) => f.status === 'inprogress')) {
      const newIntervalId = setInterval(() => {
        onRefetchDataSet();
      }, 15000);
      setIntervalId(newIntervalId);
    } else if (intervalId && isEmpty(filter(allFiles!, (f) => f.status === 'inprogress'))) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
  }, [intervalId, allFiles, onRefetchDataSet]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    console.log('Chat history update:', { chatHistory, isFetchingHistory, isNewMessageSent, isNewChat });
    if (chatHistory && !isFetchingHistory && !isNewMessageSent && !isNewChat) {
      console.log('Appending messages from chatHistory:', chatHistory);
      setMessages((prevMessages) => {
        const existingMessageIds = new Set(prevMessages.map((m) => m.message_id).filter(Boolean));
        const existingMessageContents = new Set(
          prevMessages
            .filter((m) => !m.message_id && m.message && m.type === 'text')
            .map((m) => `${m.isUser}:${m.message}`)
        );
        const newMessages = chatHistory.filter((msg) => {
          if (msg.message_id && existingMessageIds.has(msg.message_id)) {
            return false;
          }
          if (!msg.message_id && msg.message && msg.type === 'text') {
            const key = `${msg.isUser}:${msg.message}`;
            return !existingMessageContents.has(key);
          }
          return true;
        });
        console.log('Appending messages:', { prevMessages, newMessages, merged: [...prevMessages, ...newMessages] });
        return [...prevMessages, ...newMessages];
      });
      // Set FAQs from the latest bot message
      const latestBotMessage = chatHistory.filter((msg) => !msg.isUser).slice(-1)[0];
      if (latestBotMessage?.faqs && Array.isArray(latestBotMessage.faqs)) {
        console.log('Setting FAQs from history:', latestBotMessage.faqs);
        setFaqs(latestBotMessage.faqs);
      }
    }
  }, [chatHistory, isFetchingHistory, isNewMessageSent, isNewChat]);

  useEffect(() => {
    (async () => {
      if (selectedContextFile) {
        addMessage({ isUser: true, file: selectedContextFile.file, type: 'file' });
        if (agent.key === 'dataAnalysis') {
          updateChatContext([selectedContextFile.id], '');
        } else if (agent.key === 'advancedAnalytics') {
          updateChatContext([], selectedContextFile.file ? selectedContextFile.file.name : '');
        } else if (
          (agent.key === 'pdf' || agent.key === 'contractPdf' || agent.key === 'askPdf') &&
          selectedContextFile.file?.name
        ) {
          if (agent.key === 'contractPdf' || agent.key === 'askPdf') {
            await updateChatContext([], selectedContextFile.file ? selectedContextFile.file.name : '');
          }
          await handleGetPdfOutput(selectedContextFile.file, selectedContextFile.id);
        } else if (agent.key === 'q2c') {
          updateChatContext([selectedContextFile.id], '');
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedContextFile]);

  useEffect(() => {
    if (isAnalyze) {
      const dataAnalyze = onAnalyze();
      updateChatContext(dataAnalyze.file_ids, '', dataAnalyze.azure_sql, dataAnalyze.azure_cosmos);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAnalyze]);

  useEffect(() => {
    if (agent.key === 'dataAnalysis' && selectedContextTable) {
      updateChatContext([], '', selectedContextTable);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedContextTable, agent.key]);

  useEffect(() => {
    if (!isEmpty(uploadFiles)) {
      setTempFiles(uploadFiles);
    }
  }, [uploadFiles]);

  useEffect(() => {
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId]);

  const addMessage = (newMessage: IQPilotMessage) => {
    console.log('Adding message:', newMessage);
    setMessages((prev) => {
      const newMessages = [...prev, newMessage];
      console.log('New messages state:', newMessages);
      return newMessages;
    });
    setIsNewChat(false);
  };

  const handleGetPdfOutput = async (file: File, fileId: string) => {
    setResponding(true);
    const pdfStatusRes: any = await dispatch(
      qPilotAPI.endpoints.getPdfStatus.initiate(
        { agentType: agent, userId, fileName: file.name },
        { forceRefetch: true }
      )
    );
    let parsedPdf;
    try {
      parsedPdf = JSON.parse(pdfStatusRes.data.output);
    } catch (error) {
      parsedPdf = null;
    }
    if (pdfStatusRes.data.status === 'Completed') {
      addMessage({
        file,
        fileId,
        type: agent.key === 'pdf' ? 'table' : 'object',
        isUser: false,
        parsedPdf
      });
    } else {
      addMessage({
        isUser: false,
        type: 'text',
        message: pdfStatusRes.error?.data?.errors?.[0] || pdfStatusRes.error?.data?.error || 'Failed to process PDF'
      });
    }
    setResponding(false);
    setInputValue('');
  };

  const updateChatContext = async (fileIds: string[], fileName: string, azureSql?: string, azureCosmos?: string) => {
    if (!isEmpty(fileIds) || fileName || azureSql) {
      setResponding(true);
      let payload: any = { user_id: userId };
      if (
        agent.key === 'pdf' ||
        agent.key === 'contractPdf' ||
        agent.key === 'dataAnalysis' ||
        agent.key === 'askPdf' ||
        agent.key === 'Opportunity'
      ) {
        payload.user_id = userId.toString();
      }
      if (agent?.key === 'advancedAnalytics') {
        payload.filename = fileName;
      } else if (agent.key === 'contractPdf' || agent.key === 'askPdf') {
        payload.file_name = fileName;
      } else if (agent?.key === 'dataAnalysis') {
        payload.file_ids = fileIds;
        payload.azure_sql = azureSql;
        payload.azure_cosmos = azureCosmos || '';
      } else if (agent?.key === 'q2c' || agent?.key === 'Opportunity') {
        payload.user_id = userId.toString();
      }
      try {
        await setContext({ agentType: agent, payload }).unwrap();
        addMessage({ isUser: false, type: 'text', message: 'Chat context has been updated' });
      } catch (err: any) {
        console.error('Set context error:', err);
        addMessage({
          isUser: false,
          type: 'text',
          message: err.data?.message || 'Failed to update chat context'
        });
      }
      setResponding(false);
      setInputValue('');
    }
  };

  const handleUploadFiles = (fileList: UploadFile[]) => {
    setTempFiles(fileList);
  };

  const handleTempFilesAction = (type: string, item: IQPilotItem) => {
    if (type === 'delete') {
      setTempFiles((prev) => prev.filter((f) => f.uid !== item.id));
    }
  };

  const handleDeleteConversation = async () => {
    if (!selectedConversation?.id) return;
    try {
      await deleteConversation({ agent, userId, conversationId: selectedConversation.id }).unwrap();
      addMessage({ isUser: false, type: 'text', message: 'Conversation deleted successfully' });
      onRefetchDataSet();
    } catch (err: any) {
      console.error('Delete conversation error:', err);
      setError(err.data?.message || 'Failed to delete conversation');
    }
    setInputValue('');
  };

  // Utility function to extract response based on agent key
  const handleFaqClick = (faq: string) => {
    setInputValue(faq);
  };

  const extractResponse = (response: ChatResponse, agentKey: string): string => {
    console.log('Extracting response for:', { agentKey, response });
    if (!response || isEmpty(response)) {
      console.log('Empty response received:', response);
      return 'Empty response received';
    }
    // eslint-disable-next-line no-unused-vars
    const responseExtractors: { [key: string]: (res: any) => string } = {
      dataAnalysis: (res) => res.response?.cited_data?.answer || res.content || JSON.stringify(res.data) || '',
      contractPdf: (res) => res.data || res.content || res.response || '',
      askPdf: (res) => res.data || res.response || res.content || '',
      Opportunity: (res) =>
        res.content ||
        res.data?.content ||
        res.data?.output ||
        res.data?.message ||
        res.data?.response ||
        res.response ||
        JSON.stringify(res.data) ||
        '',
      q2c: (res) => (validateResponse(res) ? '' : res.response || res.data || ''),
      rasa: (res) => res.data?.[0]?.text || res.data?.[0]?.custom?.text || '',
      advancedAnalytics: (res) => res.response || res.Assistant || res.content || res.data?.output || '',
      default: (res) =>
        res.response ||
        res.Assistant ||
        res.data?.output ||
        res.data?.response ||
        res.data?.message ||
        JSON.stringify(res.data) ||
        res.message ||
        'No response received'
    };
    /* eslint-enable no-unused-vars */

    const extracted = responseExtractors[agentKey]?.(response) ?? responseExtractors.default(response);
    console.log('Extracted response:', extracted);
    return extracted || 'Unable to process server response.';
  };

  // Utility function to detect table-like structures
  const validateResponse = (response: ChatResponse): boolean => {
    if (!response.data) {
      return false;
    }
    for (const key in response.data) {
      if (Array.isArray(response.data[key])) {
        return true;
      }
    }
    return false;
  };

  const handleSeeMoreClick = async (categoryKey: string, response: ChatResponse) => {
    const fullCategoryContent = displayFullCategory(response, categoryKey);
    addMessage({ isUser: false, message: fullCategoryContent as any, type: 'text' });
  };

  const displayProducts = (response: ChatResponse) => {
    const data = map(keys(response.data), (categoryKey) => {
      const products = get(response.data, categoryKey, []);
      if (!Array.isArray(products)) return null;
      const isExpanded = expandedCategories.includes(categoryKey);
      return (
        <div className="w-[600px]">
          <div key={categoryKey} className="overflow-hidden w-[100%]">
            <div className="text-left ml-3 mt-5" style={{ color: '#6161FF' }}>
              {categoryKey}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {map(products, (item, itemIndex) => (
                <div
                  key={itemIndex}
                  className={`card-item-${itemIndex} cursor-pointer`}
                  data-product-name={get(item, 'Product Name', '')}
                  data-index={itemIndex}
                  style={{ display: isExpanded || itemIndex < 3 ? 'block' : 'none' }}
                  onClick={() => {
                    router.push(RouteNames.Setup.product + `/${get(item, 'Product ID', '')}`);
                  }}
                >
                  <div
                    style={{ height: 130, marginTop: 5 }}
                    className={`card-${itemIndex} p-3 rounded-lg h-[42px] w-[165px] truncate mt-3 bg-white mr-3`}
                  >
                    <p className="font-bold text-xs whitespace-nowrap overflow-hidden">
                      {get(item, 'Product Name', '')}
                    </p>
                    <span className="text-xs text-gray-600 whitespace-nowrap">
                      Product ID: {get(item, 'Product ID', '')}
                    </span>
                    {map(keys(item), (key) => {
                      if (key !== 'Product Name' && key !== 'Product ID') {
                        return (
                          <p key={key} className="text-xs">
                            {key}: {get(item, key, '')}
                          </p>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              )).slice(0, 4)}
            </div>
            {products.length >= 3 && (
              <div
                className={`see-more-${categoryKey} text-right mt-3 cursor-pointer`}
                style={{ color: '#6161FF' }}
                data-testid={categoryKey}
                onClick={() => handleSeeMoreClick(categoryKey, response)}
              >
                See more
              </div>
            )}
            {products.length === 0 && <div className="text-left mt-3">No products found in this category.</div>}
          </div>
        </div>
      );
    });
    const botMessage: IQPilotMessage = {
      isUser: false,
      message: (data.filter((item) => item !== null) as any) || response?.data?.Assistant || 'No products found.',
      type: 'text',
      message_id: uuidv4()
    };
    addMessage(botMessage);
    if (!selectedConversation?.id && response.conversation_id) {
      const newConversation: IQPilotItem = {
        id: response.conversation_id,
        name: inputValue.slice(0, 30),
        type: 'conversation',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        user_id: userId,
        messages: [messages[messages.length - 1], botMessage]
      };
      console.log('Creating new conversation:', newConversation);
      onConversationCreated(newConversation);
    }
  };

  const displayFullCategory = (response: ChatResponse, categoryKey: string) => {
    const products = get(response.data, categoryKey, []);
    if (!Array.isArray(products)) return null;
    return (
      <div className="w-full">
        <div key={categoryKey} className="overflow-hidden w-[600px]">
          <div className="text-left ml-4 mt-5" style={{ color: '#333' }}>
            {categoryKey}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {map(products, (item, itemIndex) => (
              <div
                key={itemIndex}
                className={`full-card-item-${itemIndex} cursor-pointer`}
                data-product-name={get(item, 'Product Name', '')}
                onClick={() => {
                  router.push(RouteNames.Setup.product + `/${get(item, 'Product ID', '')}`);
                }}
              >
                <div
                  style={{ height: '130px' }}
                  className={`full-card-${itemIndex} p-1 rounded-lg w-[165px] mt-2 bg-gray-100 mr-2`}
                >
                  <p className="font-bold text-xs whitespace-nowrap overflow-hidden">{get(item, 'Product Name', '')}</p>
                  <span className="text-xs text-gray-600">ID: {get(item, 'Product ID', '')}</span>
                  {map(keys(item), (key) => {
                    if (key !== 'Product Name' && key !== 'Product ID') {
                      return (
                        <p key={key} className="text-xs">
                          {key}: {get(item, key, '')}
                        </p>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const handleSendMess = async (mess?: string) => {
    const question = mess || inputValue;
    const uploadedFiles = tempFiles;
    setError(null);

    if (!isEmpty(uploadedFiles)) {
      if (agent.key === 'Opportunity') {
        setError('File uploads are not supported for Opportunity.');
        setInputValue('');
        return;
      }
      try {
        setTempFiles([]);
        setResponding(true);
        if (
          (agent.key === 'pdf' || agent.key === 'contractPdf' || agent.key === 'askPdf') &&
          uploadedFiles[0].originFileObj
        ) {
          addMessage({ isUser: true, type: 'file', file: uploadedFiles[0].originFileObj, message_id: uuidv4() });
          const formData = new FormData();
          formData.set('pdf_files', uploadedFiles[0].originFileObj);
          let pdfRes: any = await uploadFile({
            agentType: agent,
            userId: userId.toString(),
            payload: formData
          });
          if (pdfRes?.data) {
            addMessage({
              isUser: false,
              type: 'text',
              message: 'File analysis is in progress, please check status in Files list'
            });
          } else {
            addMessage({
              isUser: false,
              type: 'text',
              message: pdfRes?.error?.data?.errors?.[0] || pdfRes?.error?.data?.error || 'Failed to upload file'
            });
            const fileName = pdfRes?.error?.data?.errors?.[0]?.split(' ')[0];
            const existingFile = find(allFiles, (_item) => _item.file?.name === fileName);
            if (existingFile && existingFile.file) handleGetPdfOutput(existingFile.file, existingFile.id);
          }
        } else {
          const fileNames: string[] = [];
          const uploadFilesPromise = map(uploadedFiles, async (file) => {
            fileNames.push(file?.name);
            addMessage({ isUser: true, type: 'file', file: file.originFileObj, message_id: uuidv4() });
            const formData = new FormData();
            formData.set('user_id', userId.toString());
            if (agent.key === 'advancedAnalytics') {
              formData.set('datasets', file.originFileObj as File);
            } else {
              formData.set('file', file.originFileObj as any);
            }
            const response: any = await uploadFile({
              agentType: agent,
              payload: formData
            });
            if (response?.data) {
              if (agent.key === 'advancedAnalytics') {
                return response.data.file_name;
              } else {
                return response.data.file_id;
              }
            }
          });
          const dataRes = await Promise.all(uploadFilesPromise);
          if (!isEmpty(dataRes)) {
            await updateChatContext(dataRes, dataRes[0]);
          }
        }
        setResponding(false);
        setInputValue('');
        onRefetchDataSet();
      } catch (error) {
        console.error('File upload error:', error);
        setError('Failed to process file upload.');
        setResponding(false);
        setInputValue('');
      }
    } else if (question) {
      const userMessage: IQPilotMessage = {
        isUser: true,
        message: question,
        type: 'text',
        tabular: agent.key === 'Opportunity' && /table|tabular/i.test(question),
        message_id: uuidv4()
      };
      addMessage(userMessage);
      setInputValue('');
      setResponding(true);
      setIsNewMessageSent(true);

      let botMessage: IQPilotMessage | null = null;

      if (agent.key === 'rasa') {
        try {
          const response: any = await sendMessage({
            sender: userId.toString(),
            message: question
          });
          const formatBotResponse = () => {
            if (response?.data?.length === 0) {
              return [{ text: 'I am facing some issues, please try again later!!!' }];
            } else if (response?.data?.length === 1) {
              if (response?.data[0].text.includes('Contract created')) {
                const idMatch = response?.data[0].text.match(/ID:\s*([a-zA-Z0-9-]+)/);
                const nameMatch = response?.data[0].text.match(/Name:\s*([^\s,]+)/);
                if (idMatch && nameMatch) {
                  const id = idMatch[1];
                  const name = nameMatch[1];
                  const url = window.location.origin + '/dashboard/clm/contract/' + id;
                  const updatedText = response?.data[0].text.replace(
                    name,
                    `<a target="_blank" href="${url}">${name}</a>`
                  );
                  return [{ ...response.data[0], text: updatedText }];
                }
              }
              return response?.data;
            } else {
              const groupedText = response?.data?.reduce((acc: any, item: any) => {
                if (!acc[item.recipient_id]) {
                  acc[item.recipient_id] = '';
                }
                acc[item.recipient_id] += item.text + '\n';
                return acc;
              }, {});
              const result = [];
              for (const id in groupedText) {
                result.push({
                  recipient_id: id,
                  text: groupedText[id].trim().replace(/\n/g, '<br>')
                });
              }
              return result;
            }
          };
          if (response?.data[0]?.custom?.id === undefined) {
            const botResponse = formatBotResponse();
            botMessage = {
              isUser: false,
              message: botResponse[0].text,
              type: 'text',
              message_id: uuidv4()
            };
            addMessage(botMessage);
          } else {
            botMessage = {
              isUser: false,
              message: response?.data[0]?.custom.text,
              conversationId: response?.data[0]?.recipient_id,
              type: 'checkbox',
              message_id: uuidv4()
            };
            addMessage(botMessage);
          }
        } catch (error) {
          console.error('Rasa message error:', error);
          setError('Failed to send message to Rasa agent.');
          const errorMessage: IQPilotMessage = {
            isUser: false,
            message: 'An error occurred while processing your request.',
            type: 'text',
            message_id: uuidv4()
          };
          addMessage(errorMessage);
        }
      } else {
        try {
          const response: ChatResponse = await chat({
            agentType: agent,
            payload: {
              user_id: userId.toString(),
              user_input: question,
              conversation_id: selectedConversation?.id || ''
            }
          }).unwrap();

          if (response.error) {
            const errorMessage = response.error.message || response.error.detail || 'An error occurred';
            setError(errorMessage);
            botMessage = {
              isUser: false,
              message: errorMessage,
              type: 'text',
              message_id: uuidv4()
            };
            addMessage(botMessage);
          } else {
            console.log('Setting FAQs:', { faqs: response.faqs, isArray: Array.isArray(response.faqs) });
            if (response.faqs && Array.isArray(response.faqs)) {
              setFaqs(response.faqs);
            }

            if (agent.key === 'q2c' && validateResponse(response)) {
              displayProducts(response);
            } else {
              const message = extractResponse(response, agent.key);
              if (message) {
                if (agent.key === 'Opportunity') {
                  const isTabular = isTabularResponse(message) || /table|tabular/i.test(question);
                  if (isTabular) {
                    const parsed = parseOpportunityResponse(message);
                    botMessage = {
                      isUser: false,
                      type: 'text',
                      message: parsed.type === 'list' ? (parsed.data as string) : message,
                      tabular: parsed.type === 'table' || /table|tabular/i.test(question),
                      data: parsed.type === 'table' ? parsed.data : undefined,
                      columns: parsed.type === 'table' ? parsed.columns : undefined,
                      footer: parsed.type === 'table' ? parsed.footer : undefined,
                      message_id: response.message_id || uuidv4()
                    };
                  } else {
                    botMessage = {
                      isUser: false,
                      type: 'text',
                      message,
                      message_id: response.message_id || uuidv4()
                    };
                  }
                } else {
                  botMessage = {
                    isUser: false,
                    message,
                    type: 'text',
                    message_id: response.message_id || uuidv4()
                  };
                }
                addMessage(botMessage);
              } else {
                console.log('No valid response received');
                botMessage = {
                  isUser: false,
                  message: 'No valid response received',
                  type: 'text',
                  message_id: uuidv4()
                };
                addMessage(botMessage);
              }
            }

            if (!selectedConversation?.id && response.conversation_id) {
              const newConversation: IQPilotItem = {
                id: response.conversation_id,
                name: question.slice(0, 30),
                type: 'conversation',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                user_id: userId,
                messages: botMessage ? [userMessage, botMessage] : [userMessage]
              };
              console.log('Creating new conversation:', newConversation);
              onConversationCreated(newConversation);
            }
            console.log('FAQs state after processing:', faqs);
          }
        } catch (err: any) {
          console.error('Chat error:', err);
          const errorMessage =
            err.data?.message ||
            err.data?.detail ||
            err.message ||
            'Failed to send message. Please check your input and try again.';
          setError(errorMessage);
          botMessage = {
            isUser: false,
            message: errorMessage,
            type: 'text',
            message_id: uuidv4()
          };
          addMessage(botMessage);
        }
      }
      setResponding(false);
      setInputValue('');
      onRefetchDataSet();
      setIsNewMessageSent(false);
      console.log('Reset isNewMessageSent immediately');
    }
  };

  console.log('Messages state:', messages);
  console.log('FAQs state before render:', faqs);

  return (
    <Flex vertical className="size-full">
      {error && <div style={{ color: 'red', padding: '8px', textAlign: 'center' }}>{error}</div>}
      <Flex
        className="h-[56px] px-3 py-2 justify-between items-center"
        style={{ borderBottom: `1px solid ${token.colorBorder}` }}
      >
        <Flex className={`h-14 items-center ${expand?.left ? '' : 'ml-[95px]'}`}>
          <Title>{selectedConversation?.name ? `#${selectedConversation.name}` : ''}</Title>
        </Flex>
        <Button onClick={onClickFile}>
          <FileOutlined />
        </Button>
        {selectedConversation?.id && <Button onClick={() => handleDeleteConversation()}>Delete conversation</Button>}
      </Flex>

      <PinnedAttachments pinnedFiles={pinnedFiles ?? []} />
      <div ref={chatBoxRef} style={{ height: 'calc(100% - 112px)' }} className="px-4 pt-4 w-full overflow-auto">
        {isEmpty(messages) && !responding && (
          <div style={{ textAlign: 'center', color: token.colorTextSecondary }}>
            No messages yet. Start a conversation!
          </div>
        )}
        {!isEmpty(messages) && (
          <>
            {messages.map((mess, index) => (
              <div key={mess?.message_id || mess?.message || index} style={{ marginBottom: '16px' }}>
                {mess.type === 'text' && mess.tabular && agent.key === 'Opportunity' && mess.data ? (
                  <div
                    style={{
                      maxWidth: '700px',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      boxShadow: token.boxShadowSecondary
                    }}
                  >
                    <Table
                      columns={mess.columns}
                      dataSource={mess.data}
                      pagination={false}
                      size="middle"
                      bordered
                      rowKey={(record) => record[mess.columns?.[0]?.dataIndex] || index}
                      rowClassName={(record, idx) => (idx % 2 === 0 ? 'bg-white' : 'bg-gray-50')}
                      style={{ background: token.colorBgContainer }}
                      className="custom-table"
                    />
                    {mess.footer && (
                      <div
                        style={{
                          padding: '12px 16px',
                          background: token.colorBgContainer,
                          borderTop: `1px solid ${token.colorBorder}`,
                          color: token.colorTextSecondary,
                          fontSize: '14px',
                          lineHeight: '1.5'
                        }}
                      >
                        {mess.footer}
                      </div>
                    )}
                  </div>
                ) : (
                  <MessageBubble
                    agent={agent}
                    {...mess}
                    message={mess.message}
                    showActions={false}
                    addMessage={addMessage}
                    handleGetPdfOutput={handleGetPdfOutput}
                  />
                )}
              </div>
            ))}
            {responding && <MessageBubble isUser={false} responding />}
          </>
        )}
      </div>

      <div className="p-3 text-center">
        {faqs?.length > 0 && (
          <Flex gap={8} wrap justify="center" style={{ marginBottom: '16px' }}>
            {faqs.map((faq, index) => (
              <Button
                key={index}
                type="default"
                size="middle"
                onClick={() => handleFaqClick(faq)}
                className="faq-button"
                style={{
                  borderRadius: '20px',
                  padding: '6px 16px',
                  background: token.colorBgElevated,
                  border: `1px solid ${token.colorPrimaryBorder}`,
                  color: token.colorPrimary,
                  fontWeight: '500',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
                  transition: 'all 0.3s ease',
                  maxWidth: '300px',
                  whiteSpace: 'normal',
                  height: 'auto',
                  lineHeight: '1.5'
                }}
              >
                {faq}
              </Button>
            ))}
          </Flex>
        )}

        {agent.key !== 'pdf' &&
          agent.key !== 'contractPdf' &&
          agent.key !== 'askPdf' &&
          agent.key !== 'Opportunity' && (
            <Flex gap={4} justify="flex-end" wrap>
              <QuestionCircleOutlined style={{ color: token.colorPrimary, marginRight: 8, fontSize: '20px' }} />
              {[
                'Short summary',
                'Highlight specific clauses',
                'Summary of key information',
                'Critical dates or deadlines?',
                'Explain terms or pricing'
              ].map((ques) => (
                <MessageBubble
                  key={ques}
                  type="suggestion"
                  message={ques}
                  isUser={true}
                  onClickSuggestion={() => handleSendMess(ques)}
                />
              ))}
            </Flex>
          )}
        {!isEmpty(tempFiles) && (
          <div style={{ boxShadow: inputDefaultShadow }} className="p-2 overflow-x-auto">
            <QPilotItemList
              horizontal
              type={'file' as any}
              items={tempFiles.map((file) => ({ id: file.uid, file: file.originFileObj, type: 'file' }))}
              onAction={handleTempFilesAction}
            />
          </div>
        )}
        <Flex gap={8} style={{ boxShadow: inputDefaultShadow, padding: '8px 12px' }}>
          <Upload
            fileList={tempFiles}
            beforeUpload={() => false}
            onChange={({ fileList }) => handleUploadFiles(fileList)}
            multiple
            disabled={agent.key === 'Opportunity'}
          >
            <Button type="text" disabled={agent.key === 'Opportunity'}>
              <LinkOutlined />
            </Button>
          </Upload>
          <Input
            value={inputValue}
            disabled={responding}
            onChange={(e) => setInputValue(e.target.value)}
            onPressEnter={() => handleSendMess()}
            placeholder="Type your message here..."
            style={{
              borderRadius: '20px',
              padding: '8px 16px',
              flex: 1
            }}
          />
          <Button
            type="primary"
            disabled={responding || (!inputValue && isEmpty(tempFiles))}
            icon={<SendOutlined />}
            onClick={() => handleSendMess()}
            style={{
              borderRadius: '20px',
              padding: '8px 16px'
            }}
          >
            Send
          </Button>
        </Flex>
      </div>
    </Flex>
  );
};

export default QPilotChatBox;
