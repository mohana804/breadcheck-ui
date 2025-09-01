'use client';
import React from 'react';

import {
  MessageOutlined,
  ReloadOutlined,
  SendOutlined,
  UserOutlined,
  RobotOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { Avatar, Badge, Button, Input, Spin, Tooltip, Typography, message } from 'antd';

import Modal from '@/components/custom/Modal';
import { usePostChatWithSupervisorAgentMutation } from '@/redux/actions/QuoteAgentAPI';

interface QuoteAIModalProps {
  isVisible: boolean;
  onCancel: () => void;
  chatHistory: { sender: 'user' | 'agent'; message: string }[];
  chatMessage: string;
  // eslint-disable-next-line
  setChatMessage: (value: string) => void;
  handleResetSession: () => void;
  setChatHistory: React.Dispatch<React.SetStateAction<{ sender: 'user' | 'agent'; message: string }[]>>;
  sessionId: string;
  handleFilter: () => Promise<void>;
}

const QuoteAIModal: React.FC<QuoteAIModalProps> = ({
  isVisible,
  onCancel,
  chatHistory,
  chatMessage,
  setChatMessage,
  handleResetSession,
  setChatHistory,
  sessionId,
  handleFilter
}) => {
  const [postChatWithSupervisorAgent, { isLoading: isChatLoading }] = usePostChatWithSupervisorAgentMutation();

  const handleSendMessage = async () => {
    if (!chatMessage.trim()) {
      message.warning('Please enter a message.');
      return;
    }

    console.log('handleSendMessage triggered with:', { session_id: sessionId, message: chatMessage });
    const userMessage = { sender: 'user' as const, message: chatMessage };
    const currentMessage = chatMessage;

    // Update chat history with user message and clear input
    setChatHistory((prev) => [...prev, userMessage]);
    setChatMessage('');

    try {
      const response = await postChatWithSupervisorAgent({ session_id: sessionId, message: currentMessage }).unwrap();
      console.log('Chat response:', response);

      // Structure the response for better UI display
      let structuredMessage = '';

      // Add the text response
      if (response.response) {
        structuredMessage += response.response;
      }

      // Add quote details if available
      if (response.quote_details) {
        const details = response.quote_details;
        structuredMessage += '\n\n📋 **Quote Details:**\n';

        if (details.name) structuredMessage += `• **Quote Name**: ${details.name}\n`;
        if (details.id) structuredMessage += `• **Quote ID**: ${details.id}\n`;
        if (details.status)
          structuredMessage += `• **Status**: ${details.status.charAt(0).toUpperCase() + details.status.slice(1)}\n`;
        if (details.accountName) structuredMessage += `• **Account Name**: ${details.accountName}\n`;
        if (details.costProfileName) structuredMessage += `• **Cost Profile**: ${details.costProfileName}\n`;
        if (details.profileName) structuredMessage += `• **Profile Name**: ${details.profileName}\n`;
        if (details.paymentTerm) structuredMessage += `• **Payment Term**: ${details.paymentTerm}\n`;
        if (details.expirationDays) structuredMessage += `• **Expiration Days**: ${details.expirationDays} days\n`;

        // Format dates properly
        if (details.createdDate) {
          const createdDate = new Date(details.createdDate);
          structuredMessage += `• **Created Date**: ${createdDate.toLocaleDateString()} ${createdDate.toLocaleTimeString()}\n`;
        }

        if (details.expirationDate) {
          const expirationDate = new Date(details.expirationDate);
          structuredMessage += `• **Expiration Date**: ${expirationDate.toLocaleDateString()} ${expirationDate.toLocaleTimeString()}\n`;
        }

        if (details.startDate) {
          const startDate = new Date(details.startDate);
          structuredMessage += `• **Start Date**: ${startDate.toLocaleDateString()}\n`;
        }

        if (details.endDate) {
          const endDate = new Date(details.endDate);
          structuredMessage += `• **End Date**: ${endDate.toLocaleDateString()}\n`;
        }

        if (details.totalContractValue)
          structuredMessage += `• **Total Contract Value**: ${details.totalContractValue}\n`;
        if (details.monthlyRecurringRevenue)
          structuredMessage += `• **Monthly Recurring Revenue**: ${details.monthlyRecurringRevenue}\n`;
        if (details.annualContractValue)
          structuredMessage += `• **Annual Contract Value**: ${details.annualContractValue}\n`;
        if (details.oneTimeValue) structuredMessage += `• **One Time Value**: ${details.oneTimeValue}\n`;
        if (details.createdBy) structuredMessage += `• **Created By**: ${details.createdBy}\n`;
        if (details.lastModifiedBy) structuredMessage += `• **Last Modified By**: ${details.lastModifiedBy}\n`;
      }

      setChatHistory((prev) => [...prev, { sender: 'agent' as const, message: structuredMessage }]);

      // Refresh quotes after successful chat response
      await handleFilter();
      message.success('Quote data refreshed successfully.');
    } catch (error: any) {
      console.error('Chat request failed:', error);
      message.error(`Failed to send message: ${error?.data?.detail || error?.message || 'Unknown error'}`);
      // Add error message to chat history
      setChatHistory((prev) => [
        ...prev,
        { sender: 'agent' as const, message: 'Sorry, I encountered an error. Please try again.' }
      ]);
    }
  };

  return (
    <Modal
      width="700px"
      open={isVisible}
      title={
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '8px 0'
          }}
        >
          <Avatar
            size="small"
            style={{
              backgroundColor: '#7161F3',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <MessageOutlined />
          </Avatar>
          <span
            style={{
              fontSize: '16px',
              fontWeight: 600,
              color: '#262626'
            }}
          >
            Quote.ai Assistant
          </span>
          <Badge
            count="AI"
            style={{
              backgroundColor: '#7161F3',
              fontSize: '10px',
              height: '18px',
              minWidth: '24px',
              lineHeight: '18px'
            }}
          />
        </div>
      }
      onCancel={onCancel}
      footer={null}
      styles={{
        body: { padding: 0 },
        header: {
          borderBottom: '1px solid #d9d9d9',
          marginBottom: 0
        }
      }}
      closeIcon={
        <CloseOutlined
          style={{
            fontSize: '16px',
            color: '#595959',
            transition: 'color 0.2s'
          }}
        />
      }
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '500px',
          background: '#ffffff'
        }}
      >
        {/* Chat Header Info */}
        <div
          style={{
            padding: '16px 24px 12px',
            background: '#fafafa',
            borderBottom: '1px solid #d9d9d9',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Typography.Text
            type="secondary"
            style={{
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: '#595959'
            }}
          >
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#52c41a',
                animation: 'pulse 2s infinite'
              }}
            />
            AI Assistant is ready to help with your quotes
          </Typography.Text>

          <Button
            size="small"
            type="default"
            icon={<ReloadOutlined />}
            onClick={handleResetSession}
            style={{
              borderRadius: '6px',
              fontSize: '12px',
              height: '28px',
              border: '1px solid #d9d9d9',
              color: '#595959'
            }}
          >
            Reset Session
          </Button>
        </div>

        {/* Chat Messages Area */}
        <div
          style={{
            flex: 1,
            padding: '16px 24px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            background: '#ffffff'
          }}
        >
          {chatHistory.length === 0 && !isChatLoading && (
            <div
              style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: '#8c8c8c'
              }}
            >
              <MessageOutlined style={{ fontSize: '32px', marginBottom: '12px', color: '#bfbfbf' }} />
              <Typography.Text style={{ color: '#8c8c8c' }}>
                Start a conversation with Quote.ai to get assistance with your quotes
              </Typography.Text>
            </div>
          )}

          {chatHistory.map((msg, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-start',
                flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row',
                animation: `slideIn 0.3s ease-out ${index * 0.1}s both`
              }}
            >
              <Avatar
                size="small"
                style={{
                  backgroundColor: msg.sender === 'user' ? '#7161F3' : '#595959',
                  flexShrink: 0,
                  marginTop: '4px'
                }}
                icon={msg.sender === 'user' ? <UserOutlined /> : <RobotOutlined />}
              />

              <div
                style={{
                  maxWidth: '75%',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  lineHeight: '1.5',
                  wordBreak: 'break-word',
                  boxShadow: msg.sender === 'user' ? 'none' : '0 1px 2px rgba(0,0,0,0.1)',
                  background: msg.sender === 'user' ? '#7161F3' : '#fafafa',
                  color: msg.sender === 'user' ? '#ffffff' : '#262626',
                  border: msg.sender === 'agent' ? '1px solid #d9d9d9' : 'none'
                }}
              >
                {msg.message.split('\n').map((line, lineIndex) => {
                  // Handle markdown-style bold text
                  if (line.includes('**')) {
                    const parts = line.split(/(\*\*.*?\*\*)/g);
                    return (
                      <div key={lineIndex}>
                        {parts.map((part, partIndex) => {
                          if (part.startsWith('**') && part.endsWith('**')) {
                            return <strong key={partIndex}>{part.slice(2, -2)}</strong>;
                          }
                          return part;
                        })}
                      </div>
                    );
                  }
                  // Handle bullet points
                  if (line.startsWith('• ')) {
                    return (
                      <div key={lineIndex} style={{ marginLeft: '12px', marginBottom: '4px' }}>
                        {line}
                      </div>
                    );
                  }
                  // Handle section headers (lines that end with :)
                  if (line.trim().endsWith(':') && line.includes('📋')) {
                    return (
                      <div
                        key={lineIndex}
                        style={{
                          fontWeight: '600',
                          marginTop: '12px',
                          marginBottom: '8px',
                          fontSize: '15px'
                        }}
                      >
                        {line}
                      </div>
                    );
                  }
                  return <div key={lineIndex}>{line}</div>;
                })}
              </div>
            </div>
          ))}

          {isChatLoading && (
            <div
              style={{
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-start',
                animation: 'slideIn 0.3s ease-out'
              }}
            >
              <Avatar
                size="small"
                style={{
                  backgroundColor: '#595959',
                  flexShrink: 0,
                  marginTop: '4px'
                }}
                icon={<RobotOutlined />}
              />
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: '8px',
                  background: '#fafafa',
                  border: '1px solid #d9d9d9',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Spin size="small" />
                <Typography.Text style={{ fontSize: '14px', color: '#595959' }}>
                  Quote.ai is thinking...
                </Typography.Text>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid #d9d9d9',
            background: '#fafafa'
          }}
        >
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <Input.TextArea
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Ask Quote.ai anything about your quotes..."
                onPressEnter={(e) => {
                  if (!e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isChatLoading}
                autoSize={{ minRows: 1, maxRows: 4 }}
                style={{
                  borderRadius: '6px',
                  fontSize: '14px',
                  border: '1px solid #d9d9d9'
                }}
              />
              <div
                style={{
                  marginTop: '8px',
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center'
                }}
              >
                <Typography.Text style={{ fontSize: '11px', color: '#8c8c8c' }}>
                  Press Enter to send, Shift+Enter for new line
                </Typography.Text>
              </div>
            </div>

            <Tooltip title={chatMessage.trim() ? 'Send message' : 'Enter a message first'}>
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleSendMessage}
                disabled={isChatLoading || !chatMessage.trim()}
                style={{
                  borderRadius: '6px',
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: chatMessage.trim() ? '#7161F3' : '#d9d9d9',
                  borderColor: chatMessage.trim() ? '#7161F3' : '#d9d9d9'
                }}
              />
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Add CSS animations */}
      <style>
        {`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes pulse {
            0%, 100% {
              opacity: 1;
            }
            50% {
              opacity: 0.5;
            }
          }
        `}
      </style>
    </Modal>
  );
};

export default QuoteAIModal;
