import React, { useState } from 'react';

import {
  DeleteOutlined,
  FileTextOutlined,
  FolderOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PushpinOutlined,
  ReloadOutlined,
  UploadOutlined,
  CloudUploadOutlined,
  FileAddOutlined,
  CheckCircleOutlined} from '@ant-design/icons';
import { Button, Drawer, Layout, Popconfirm, Spin, Tooltip, Typography, Upload, Progress, Badge, Card, Space, Divider } from 'antd';
import styled from 'styled-components';

import { IQPilotMessage, VaultDocument } from './types';

const { Title } = Typography;
const { Sider } = Layout;

// Styled components
const DrawerTitle = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const DrawerButton = styled(Button)`
  background-color: #7161f3 !important;
  border-color: #7161f3 !important;
  transition: transform 0.2s ease;
  &:hover {
    transform: scale(1.05);
  }
`;

const SiderHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid #e8e8e8;
  background: #fafafa;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #f0f0f0;
  }
`;


const UploadAreaStyled = styled.div<{ $isDragging?: boolean }>`
  border: 2px dashed ${(props) => (props.$isDragging ? '#7161f3' : '#d9d9d9')};
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  margin: 16px;
  background: ${(props) => (props.$isDragging ? '#f0f8ff' : '#fafafa')};
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    border-color: #7161f3;
    background: #f0f8ff;
    transform: scale(1.02);
  }

  .ant-upload {
    width: 100%;
  }
`;

const ChatContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
`;

const ChatMessages = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #fff;
  margin: 10px;
  border-radius: 12px;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.06);
`;

const MessageBubble = styled.div<{ $isUser: boolean }>`
  display: flex;
  margin: 12px 0;
  justify-content: ${(props) => (props.$isUser ? 'flex-end' : 'flex-start')};
`;

const MessageContent = styled.div<{ $isUser: boolean }>`
  max-width: 80%;
  padding: 12px 16px;
  border-radius: 16px;
  background: ${(props) => (props.$isUser ? '#7161f3' : '#f0f0f0')};
  color: ${(props) => (props.$isUser ? '#fff' : '#333')};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  word-break: break-word;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    width: 0;
    height: 0;
    ${(props) => props.$isUser ? `
      right: -8px;
      border-left: 8px solid #7161f3;
      border-top: 8px solid transparent;
      border-bottom: 8px solid transparent;
    ` : `
      left: -8px;
      border-right: 8px solid #f0f0f0;
      border-top: 8px solid transparent;
      border-bottom: 8px solid transparent;
    `}
  }
`;


const DocumentCard = styled(Card)<{ $isProcessing?: boolean; $isSelected?: boolean }>`
  margin: 8px;
  border-radius: 12px;
  transition: all 0.3s ease;
  border: 2px solid ${(props) => (props.$isSelected ? '#7161f3' : 'transparent')};
  cursor: ${(props) => (props.$isProcessing ? 'not-allowed' : 'pointer')};
  opacity: ${(props) => (props.$isProcessing ? 0.7 : 1)};

  &:hover {
    transform: ${(props) => (props.$isProcessing ? 'none' : 'translateY(-4px)')};
    box-shadow: ${(props) => (props.$isProcessing ? 'none' : '0 8px 25px rgba(0, 0, 0, 0.15)')};
  }

  .ant-card-body {
    padding: 16px;
  }
`;

const EmptyStateContainer = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #8c8c8c;

  .empty-icon {
    font-size: 48px;
    color: #d9d9d9;
    margin-bottom: 16px;
  }

  .empty-title {
    font-size: 16px;
    font-weight: 500;
    margin-bottom: 8px;
    color: #595959;
  }

  .empty-description {
    font-size: 14px;
    line-height: 1.5;
  }
`;

interface PdfDrawerProps {
  isPdfAiOpen: boolean;
  vaultDocuments: VaultDocument[];
  isVaultLoading: boolean;
  selectedDocument: VaultDocument | null;
  isSidebarCollapsed: boolean;
  uploadProps: any;
  chatMessages: IQPilotMessage[];
  isSubmitting: boolean;
  chatBoxRef: React.RefObject<HTMLDivElement>;
  refetchFiles: () => void;
  formatPdfOutput: (pdfData: any) => React.ReactNode; // eslint-disable-line
  setIsPdfAiOpen: (open: boolean) => void; // eslint-disable-line
  setIsSidebarCollapsed: (collapsed: boolean) => void; // eslint-disable-line
  handleDocumentClick: (document: VaultDocument) => void; // eslint-disable-line
  handleFileAction: (action: 'pin' | 'unpin' | 'delete', document: VaultDocument) => void; // eslint-disable-line
}

const PdfDrawer: React.FC<PdfDrawerProps> = ({
  chatBoxRef,
  isPdfAiOpen,
  vaultDocuments,
  isVaultLoading,
  selectedDocument,
  isSidebarCollapsed,
  uploadProps,
  chatMessages,
  isSubmitting,
  handleDocumentClick,
  handleFileAction,
  refetchFiles,
  setIsSidebarCollapsed,
  setIsPdfAiOpen,
  formatPdfOutput
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return <FileTextOutlined style={{ color: '#ff4d4f', fontSize: '20px' }} />;
      case 'doc':
      case 'docx':
        return <FileTextOutlined style={{ color: '#7161f3', fontSize: '20px' }} />;
      default:
        return <FileAddOutlined style={{ color: '#52c41a', fontSize: '20px' }} />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge status="success" text="Ready" />;
      case 'inprogress':
        return <Badge status="processing" text="Processing" />;
      case 'error':
        return <Badge status="error" text="Error" />;
      case 'unknown':
      default:
        return <Badge status="default" text="Pending" />;
    }
  };
  return (
    <Drawer
      title={
        <DrawerTitle>
          <Space align="center">
            <CloudUploadOutlined style={{ fontSize: '24px', color: '#7161f3' }} />
            <Title level={4} style={{ margin: 0, color: '#1f1f1f' }}>
              SmartDocs AI
            </Title>
            <Badge 
              count={vaultDocuments.length} 
              style={{ backgroundColor: '#52c41a' }}
              title={`${vaultDocuments.length} documents in vault`}
            />
          </Space>
          <Space>
            <Tooltip title="Upload documents (PDF, DOC, DOCX)">
              <Upload 
                {...uploadProps} 
                showUploadList={false}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
              >
                <DrawerButton icon={<UploadOutlined />} type="primary">
                  Upload Files
                </DrawerButton>
              </Upload>
            </Tooltip>
          </Space>
        </DrawerTitle>
      }
      closable
      onClose={() => setIsPdfAiOpen(false)}
      open={isPdfAiOpen}
      width={'100%'}
      style={{
        height: 'calc(100vh - 100px)',
        position: 'absolute',
        top: '50px',
        left: '0%',
        right: '20%',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        zIndex: 1000
      }}
      styles={{ 
        body: { 
          padding: 0, 
          display: 'flex', 
          flexDirection: 'row',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        } 
      }}
    >
      <Sider
        width={isSidebarCollapsed ? 80 : 350}
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderRight: '1px solid rgba(255, 255, 255, 0.2)',
          height: '100%',
          overflowY: 'auto',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          opacity: isSidebarCollapsed ? 0.9 : 1,
          transform: isSidebarCollapsed ? 'translateX(-10px)' : 'translateX(0)',
          boxShadow: '2px 0 8px rgba(0, 0, 0, 0.1)'
        }}
      >
        <SiderHeader>
          {!isSidebarCollapsed && (
            <Space align="center">
              <FolderOutlined style={{ fontSize: '18px', color: '#7161f3' }} />
              <Title level={5} style={{ margin: 0, transition: 'opacity 0.3s ease', color: '#7161f3' }}>
                Document Vault
              </Title>
            </Space>
          )}
          {isSidebarCollapsed && (
            <Tooltip title="Document Vault">
              <FolderOutlined
                style={{
                  fontSize: '20px',
                  color: '#7161f3',
                  transition: 'transform 0.2s ease, color 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.2)';
                  e.currentTarget.style.color = '#096dd9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = '#7161f3';
                }}
              />
            </Tooltip>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Tooltip title="Refresh documents">
              <Button
                type="text"
                icon={<ReloadOutlined />}
                onClick={refetchFiles}
                disabled={isVaultLoading}
                style={{
                  fontSize: '16px',
                  transition: 'transform 0.2s ease, color 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.1)';
                  e.currentTarget.style.color = '#7161f3';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = 'inherit';
                }}
              />
            </Tooltip>
            <Button
              type="text"
              icon={isSidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              style={{
                fontSize: '16px',
                transition: 'transform 0.2s ease, color 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.1)';
                e.currentTarget.style.color = '#7161f3';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.color = 'inherit';
              }}
            />
          </div>
        </SiderHeader>
        {!isSidebarCollapsed && (
          <>
            {/* Enhanced Drag & Drop Upload Area */}
            <UploadAreaStyled $isDragging={isDragging}>
              <Upload
                {...uploadProps}
                showUploadList={false}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={() => setIsDragging(false)}
              >
                <div>
                  <CloudUploadOutlined 
                    style={{ 
                      fontSize: '32px', 
                      color: isDragging ? '#7161f3' : '#8c8c8c',
                      marginBottom: '8px',
                      display: 'block'
                    }} 
                  />
                  <div style={{ fontSize: '16px', fontWeight: '500', color: '#595959', marginBottom: '4px' }}>
                    {isDragging ? 'Drop files here' : 'Drag & drop files here'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    or click to browse • PDF, DOC, DOCX
                  </div>
                </div>
              </Upload>
            </UploadAreaStyled>

            <Divider style={{ margin: '16px 0' }}>
              <Space align="center">
                <FolderOutlined style={{ color: '#7161f3' }} />
                <span style={{ color: '#595959', fontSize: '12px' }}>
                  {vaultDocuments.length} Document{vaultDocuments.length !== 1 ? 's' : ''}
                </span>
                {vaultDocuments.some((doc) => doc.status === 'inprogress') && (
                  <Badge 
                    count={vaultDocuments.filter(doc => doc.status === 'inprogress').length} 
                    style={{ backgroundColor: '#7161f3' }}
                    title="Processing"
                  />
                )}
              </Space>
            </Divider>

            {/* Enhanced Document Cards */}
            <div style={{ padding: '0 8px', maxHeight: 'calc(100vh - 300px)', overflowY: 'auto' }}>
              {isVaultLoading ? (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <Spin size="large" />
                  <div style={{ marginTop: '16px', color: '#8c8c8c' }}>Loading documents...</div>
                </div>
              ) : vaultDocuments.length === 0 ? (
                <EmptyStateContainer>
                  <div className="empty-icon">📄</div>
                  <div className="empty-title">No documents yet</div>
                  <div className="empty-description">
                    Upload your first document to get started with SmartDocs AI analysis
                  </div>
                </EmptyStateContainer>
              ) : (
                vaultDocuments.map((item: VaultDocument) => (
                  <DocumentCard
                    key={item.id}
                    $isProcessing={item.status === 'inprogress'}
                    $isSelected={selectedDocument?.id === item.id}
                    size="small"
                    hoverable={item.status === 'completed'}
                    onClick={() => (item.status === 'completed' ? handleDocumentClick(item) : null)}
                    actions={[
                      <Tooltip key="pin" title={item.pinned ? 'Unpin document' : 'Pin document'}>
                        <Button
                          type="text"
                          icon={<PushpinOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFileAction(item.pinned ? 'unpin' : 'pin', item);
                          }}
                          style={{
                            color: item.pinned ? '#7161f3' : '#8c8c8c',
                            transition: 'all 0.2s ease'
                          }}
                        />
                      </Tooltip>,
                      <Popconfirm
                        key="delete"
                        title={`Delete "${item.name}"?`}
                        description="This action cannot be undone"
                        onConfirm={(e) => {
                          e?.stopPropagation();
                          handleFileAction('delete', item);
                        }}
                        okText="Delete"
                        cancelText="Cancel"
                        okType="danger"
                      >
                        <Tooltip title="Delete document">
                          <Button
                            type="text"
                            icon={<DeleteOutlined />}
                            onClick={(e) => e.stopPropagation()}
                            danger
                            style={{ transition: 'all 0.2s ease' }}
                          />
                        </Tooltip>
                      </Popconfirm>
                    ]}
                  >
                    <Card.Meta
                      avatar={
                        <div style={{ position: 'relative' }}>
                          {getFileIcon(item.name)}
                          {item.pinned && (
                            <PushpinOutlined 
                              style={{ 
                                position: 'absolute', 
                                top: '-8px', 
                                right: '-8px', 
                                color: '#7161f3',
                                fontSize: '10px'
                              }} 
                            />
                          )}
                        </div>
                      }
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Tooltip title={item.name}>
                            <span style={{ 
                              fontSize: '14px', 
                              fontWeight: '500',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: '180px'
                            }}>
                              {item.name}
                            </span>
                          </Tooltip>
                          {item.status === 'inprogress' && (
                            <Spin size="small" />
                          )}
                          {item.status === 'completed' && (
                            <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '14px' }} />
                          )}
                        </div>
                      }
                      description={
                        <div>
                          <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                            {new Date(item.uploadDate).toLocaleDateString()}
                          </div>
                          {getStatusBadge(item.status || 'unknown')}
                          {item.status === 'inprogress' && (
                            <div style={{ marginTop: '8px' }}>
                              <Progress 
                                percent={100} 
                                status="active" 
                                size="small"
                                showInfo={false}
                                strokeColor={{
                                  '0%': '#108ee9',
                                  '100%': '#87d068',
                                }}
                              />
                              <div style={{ fontSize: '11px', color: '#7161f3', marginTop: '4px' }}>
                                Processing document...
                              </div>
                            </div>
                          )}
                        </div>
                      }
                    />
                  </DocumentCard>
                ))
              )}
            </div>
          </>
        )}
      </Sider>
      <ChatContainer>
        <ChatMessages ref={chatBoxRef}>
          {chatMessages.length === 0 && !isSubmitting && (
            <EmptyStateContainer>
              {selectedDocument && selectedDocument.status === 'inprogress' ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                  <div className="empty-icon">⏳</div>
                  <div className="empty-title">Document Processing</div>
                  <div className="empty-description">
                    Your document is being analyzed by our AI engine. 
                    <br />This usually takes a few minutes...
                  </div>
                  <Progress 
                    percent={100} 
                    status="active" 
                    strokeColor={{
                      '0%': '#108ee9',
                      '100%': '#87d068',
                    }}
                  />
                </div>
              ) : selectedDocument ? (
                <div>
                  <div className="empty-icon">💬</div>
                  <div className="empty-title">Ready to chat!</div>
                  <div className="empty-description">
                    Ask questions about &quot;{selectedDocument.name}&quot; 
                    <br />Try: &quot;What is this document about?&quot; or &quot;Summarize the key points&quot;
                  </div>
                </div>
              ) : (
                <div>
                  <div className="empty-icon">📁</div>
                  <div className="empty-title">Choose a document</div>
                  <div className="empty-description">
                    Select a document from the vault to start an AI-powered conversation
                  </div>
                </div>
              )}
            </EmptyStateContainer>
          )}
          
          {chatMessages.map((msg, index) => (
            <MessageBubble key={msg.message_id || index} $isUser={msg.isUser}>
              <MessageContent $isUser={msg.isUser}>
                {msg.type === 'text' ? (
                  <div style={{ whiteSpace: 'pre-wrap' }}>{msg.message}</div>
                ) : msg.type === 'file' ? (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      {getFileIcon(msg.file?.name || 'file')}
                      <span style={{ fontWeight: '500' }}>File uploaded</span>
                    </div>
                    <div style={{ fontSize: '14px', opacity: 0.9 }}>{msg.message}</div>
                  </div>
                ) : (
                  <div style={{ 
                    background: 'rgba(255, 255, 255, 0.1)', 
                    padding: '12px', 
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}>
                    {formatPdfOutput(msg.parsedPdf)}
                  </div>
                )}
              </MessageContent>
            </MessageBubble>
          ))}
          
          {isSubmitting && (
            <MessageBubble $isUser={false}>
              <MessageContent $isUser={false}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Spin size="small" />
                  <span>Analyzing your question...</span>
                </div>
              </MessageContent>
            </MessageBubble>
          )}
        </ChatMessages>
      </ChatContainer>
    </Drawer>
  );
};

export default PdfDrawer;
