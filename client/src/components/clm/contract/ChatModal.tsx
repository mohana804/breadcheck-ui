import React, { useEffect, useRef } from 'react';

import { SendOutlined } from '@ant-design/icons';
import { Button, Input, Modal } from 'antd';
import Link from 'next/link';
import styled, { keyframes } from 'styled-components';

import { IQPilotMessage } from './types';
import { formatPdfOutput } from './utils';

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const typing = keyframes`
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-10px); }
`;

// Styled components
const StyledModal = styled(Modal)`
  .ant-modal-header {
    background: linear-gradient(135deg, #7161f3 0%, #9c88ff 100%);
    border-radius: 8px 8px 0 0;
    border: none;

    .ant-modal-title {
      color: white;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;

      &::before {
        content: '🤖';
        font-size: 20px;
      }
    }
  }

  .ant-modal-close {
    top: 12px;
    right: 12px;
    width: 32px;
    height: 32px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    backdrop-filter: blur(10px);
    transition: all 0.3s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: scale(1.1);
    }

    .ant-modal-close-x {
      color: white;
      font-size: 18px;
      font-weight: 600;
      line-height: 32px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        color: white;
      }
    }
  }

  .ant-modal-content {
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 20px 40px rgba(113, 97, 243, 0.15);
  }

  .ant-modal-body {
    padding: 0;
  }
`;

const ModalContentContainer = styled.div`
  height: 500px;
  display: flex;
  flex-direction: column;
  background: #fafbfc;
`;

const ModalChatContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: linear-gradient(to bottom, #fafbfc 0%, #f5f7fa 100%);
  scroll-behavior: smooth;

  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;

    &:hover {
      background: #a8a8a8;
    }
  }
`;

const ModalInputContainer = styled.div`
  display: flex;
  gap: 12px;
  padding: 20px;
  background: white;
  border-top: 1px solid #e8e8e8;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
`;

const MessageContainer = styled.div<{ $isUser: boolean }>`
  display: flex;
  justify-content: ${(props) => (props.$isUser ? 'flex-end' : 'flex-start')};
  margin: 12px 0;
  animation: ${fadeIn} 0.3s ease-out;
`;

const MessageBubble = styled.div<{ $isUser: boolean }>`
  background: ${(props) => (props.$isUser ? 'linear-gradient(135deg, #7161f3 0%, #9c88ff 100%)' : 'white')};
  color: ${(props) => (props.$isUser ? 'white' : '#333')};
  padding: 14px 18px;
  border-radius: ${(props) => (props.$isUser ? '20px 20px 6px 20px' : '20px 20px 20px 6px')};
  display: inline-block;
  max-width: 75%;
  word-break: break-word;
  font-size: 14px;
  line-height: 1.5;
  position: relative;
  box-shadow: ${(props) => (props.$isUser ? '0 4px 12px rgba(113, 97, 243, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.1)')};
  border: ${(props) => (props.$isUser ? 'none' : '1px solid #e8e8e8')};

  /* Message formatting */
  strong {
    font-weight: 600;
    color: ${(props) => (props.$isUser ? 'white' : '#7161f3')};
  }

  /* Markdown-style formatting */
  p {
    margin: 0 0 8px 0;
    &:last-child {
      margin-bottom: 0;
    }
  }

  /* List styling */
  ul,
  ol {
    margin: 8px 0;
    padding-left: 20px;
  }

  li {
    margin: 4px 0;
  }
`;

const MessageAvatar = styled.div<{ $isUser: boolean }>`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${(props) =>
    props.$isUser
      ? 'linear-gradient(135deg, #667eea 0%, #667eea 100%)'
      : 'linear-gradient(135deg, #667eea 0%, #667eea 100%)'};
  display: flex;
  align-items: center;
  justify-content: center;
  margin: ${(props) => (props.$isUser ? '0 0 0 12px' : '0 12px 0 0')};
  font-size: 16px;
  color: white;
  flex-shrink: 0;
  align-self: flex-end;
`;

const ProcessingMessage = styled.div`
  display: flex;
  align-items: flex-end;
  margin: 12px 0;
  animation: ${fadeIn} 0.3s ease-out;
`;

const ProcessingBubble = styled.div`
  background: white;
  padding: 14px 18px;
  border-radius: 20px 20px 20px 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e8e8e8;

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #7161f3;
    animation: ${typing} 1.4s infinite ease-in-out;

    &:nth-child(1) {
      animation-delay: -0.32s;
    }
    &:nth-child(2) {
      animation-delay: -0.16s;
    }
    &:nth-child(3) {
      animation-delay: 0s;
    }
  }
`;

const StyledInput = styled(Input)`
  border-radius: 25px;
  padding: 12px 20px;
  font-size: 14px;
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;

  &:hover {
    border-color: #7161f3;
  }

  &:focus {
    border-color: #7161f3;
    box-shadow: 0 0 0 2px rgba(113, 97, 243, 0.1);
  }

  &::placeholder {
    color: #999;
    font-style: italic;
  }
`;

const StyledButton = styled(Button)`
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #7161f3 0%, #9c88ff 100%);
  border: none;
  box-shadow: 0 4px 12px rgba(113, 97, 243, 0.3);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(113, 97, 243, 0.4);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    background: #ccc;
    box-shadow: none;
    transform: none;
  }

  .anticon {
    font-size: 18px;
  }
`;

const ContractLink = styled.div`
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);

  a {
    color: white;
    text-decoration: none;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 15px;
    font-size: 13px;
    transition: all 0.2s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: translateY(-1px);
    }

    &::before {
      content: '👀';
    }
  }
`;

interface ChatModalProps {
  isChatbotOpen: boolean;
  chatMessages: IQPilotMessage[];
  userInput: string;
  isSubmitting: boolean;
  isContractCreated: boolean;
  setUserInput: (input: string) => void; // eslint-disable-line
  handleSendMessage: () => void;
  setIsChatbotOpen: (open: boolean) => void; // eslint-disable-line
}

const ChatModal: React.FC<ChatModalProps> = ({
  isChatbotOpen,
  chatMessages,
  userInput,
  isSubmitting,
  isContractCreated,
  setUserInput,
  setIsChatbotOpen,
  handleSendMessage
}) => {
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (chatContainerRef.current && chatMessages.length > 0) {
      const scrollToBottom = () => {
        chatContainerRef.current!.scrollTop = chatContainerRef.current!.scrollHeight;
      };

      // Use setTimeout to ensure the DOM has updated
      setTimeout(scrollToBottom, 100);
    }
  }, [chatMessages, isSubmitting]);

  // Auto-scroll when modal opens
  useEffect(() => {
    if (isChatbotOpen && chatContainerRef.current) {
      setTimeout(() => {
        chatContainerRef.current!.scrollTop = chatContainerRef.current!.scrollHeight;
      }, 300);
    }
  }, [isChatbotOpen]);

  return (
    <StyledModal
      title="NDA Creation Assistant"
      open={isChatbotOpen}
      onCancel={() => setIsChatbotOpen(false)}
      footer={null}
      width={700}
    >
      <ModalContentContainer>
        <ModalChatContainer ref={chatContainerRef}>
          {chatMessages.map((msg, index) => (
            <MessageContainer key={msg.message_id || index} $isUser={msg.isUser}>
              {!msg.isUser && <MessageAvatar $isUser={false}>🤖</MessageAvatar>}
              <MessageBubble $isUser={msg.isUser}>
                {msg.type === 'text' ? msg.message : msg.type === 'file' ? msg.message : formatPdfOutput(msg.parsedPdf)}
                {msg.contractId && (
                  <ContractLink>
                    <Link href={`/dashboard/clm/contract/${msg.contractId}`} target="_blank">
                      View Contract
                    </Link>
                  </ContractLink>
                )}
              </MessageBubble>
              {msg.isUser && <MessageAvatar $isUser={true}>👤</MessageAvatar>}
            </MessageContainer>
          ))}
          {isSubmitting && (
            <ProcessingMessage>
              <MessageAvatar $isUser={false}>🤖</MessageAvatar>
              <ProcessingBubble>
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
                <span style={{ marginLeft: '8px', color: '#7161f3', fontSize: '14px' }}>AI is thinking...</span>
              </ProcessingBubble>
            </ProcessingMessage>
          )}
        </ModalChatContainer>
        <ModalInputContainer>
          <StyledInput
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="💬 Tell me about your NDA requirements..."
            onPressEnter={handleSendMessage}
            disabled={isSubmitting || isContractCreated}
          />
          <StyledButton
            type="primary"
            onClick={handleSendMessage}
            disabled={isSubmitting || isContractCreated || !userInput.trim()}
            loading={isSubmitting}
            icon={<SendOutlined />}
          />
        </ModalInputContainer>
      </ModalContentContainer>
    </StyledModal>
  );
};

export default ChatModal;
