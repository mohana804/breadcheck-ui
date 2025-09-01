'use client';

// Import necessary dependencies from React and external libraries
import React, { useState, useEffect, useRef, useCallback } from 'react';

import {
  CloseOutlined,
  ToolOutlined,
  WarningOutlined,
  DownloadOutlined,
  CopyOutlined,
  CheckOutlined,
  ReloadOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined
} from '@ant-design/icons';
import { Spin, Typography, Button, Input, List, Divider, Rate, Tag, Tooltip } from 'antd';
import jsPDF from 'jspdf';
import { debounce } from 'lodash';
import styled from 'styled-components';
import { v4 as uuidv4 } from 'uuid';

import { usePostClauseGenerationObjectV1Mutation } from '@/redux/actions';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

// Styled components for the chatbot UI
const ChatbotContainer = styled.div<{ isOpen: boolean; isMaximized: boolean }>`
  position: fixed;
  top: 80px;
  right: 20px;
  width: ${(props) => (props.isMaximized ? '95vw' : '850px')};
  max-width: ${(props) => (props.isMaximized ? '1400px' : '95vw')};
  height: ${(props) => (props.isMaximized ? '92vh' : '720px')};
  max-height: ${(props) => (props.isMaximized ? '900px' : '85vh')};
  background: ${(props) => props.theme.antd.colorBgContainer};
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  display: ${(props) => (props.isOpen ? 'flex' : 'none')};
  flex-direction: column;
  overflow: hidden;
  transition: all 0.3s ease-in-out;
  z-index: 2000;
  font-family: 'Reddit Sans', sans-serif;
  ${(props) =>
    props.isMaximized &&
    `
    top: 70px;  /* Slightly adjusted for better positioning */
    left: 50%;
    transform: translateX(-50%);
  `}
`;

const ChatHeader = styled.div`
  padding: 12px 16px;
  background: ${(props) => props.theme.antd.colorPrimary};
  color: ${(props) => props.theme.antd.colorWhite};
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: nowrap;
  overflow: visible;
  font-family: 'Reddit Sans', sans-serif;
`;

const ChatTitle = styled.div`
  font-size: 16px;
  font-weight: 500;
  flex: 1;
  min-width: 0;
  font-family: 'Reddit Sans', sans-serif;
`;

const DisclaimerContainer = styled.div`
  padding: 8px 16px;
  background: ${(props) => props.theme.antd.colorBgElevated};
  color: ${(props) => props.theme.antd.colorTextSecondary};
  opacity: 0.5;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 300;
  font-style: italic;
  border-top: 1px solid ${(props) => props.theme.antd.colorBorder};
  font-family: 'Reddit Sans', sans-serif;
`;

const ChatContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: ${(props) => props.theme.antd.colorBgElevated};
  font-family: 'Reddit Sans', sans-serif;
  font-size: 16px;
`;

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: ${(props) => props.theme.antd.colorBgContainer};
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin: 12px 0;
  font-family: 'Reddit Sans', sans-serif;
`;

const LoadingText = styled(Text)`
  margin-left: 12px;
  font-size: 16px;
  color: ${(props) => props.theme.antd.colorTextSecondary};
  font-family: 'Reddit Sans', sans-serif;
`;

const DownloadButtonsContainer = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
  min-width: 140px;
  margin-right: 12px;
  z-index: 10;
  font-family: 'Reddit Sans', sans-serif;
`;

const MessageBubble = styled.div<{ isUser?: boolean }>`
  display: flex;
  justify-content: ${(props) => (props.isUser ? 'flex-end' : 'flex-start')};
  margin-bottom: 12px;
  position: relative;
  font-family: 'Reddit Sans', sans-serif;
`;

const MessageContent = styled.div<{ isUser?: boolean }>`
  max-width: 100%;
  padding: 8px;
  border-radius: 8px;
  background: ${(props) => (props.isUser ? props.theme.antd.colorPrimary : props.theme.antd.colorBgContainer)};
  color: ${(props) => (props.isUser ? 'white' : props.theme.antd.colorText)};
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  line-height: 1.6;
  position: relative;
  font-family: 'Reddit Sans', sans-serif;
  font-size: 16px;

  & .ant-typography,
  & .ant-typography strong,
  & .ant-typography p,
  & .ant-list-item,
  & .ant-rate-text {
    color: inherit;
    font-family: 'Reddit Sans', sans-serif;
    font-size: 16px;
  }
`;

const RiskCard = styled.div`
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  border-radius: 8px;
  padding: 12px;
  background: ${(props) => props.theme.antd.colorBgContainer};
  margin-bottom: 12px;
  font-family: 'Reddit Sans', sans-serif;
  font-size: 16px;
`;

const RiskHeader = styled.div`
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
  font-family: 'Reddit Sans', sans-serif;
`;

const RiskMeta = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  color: ${(props) => props.theme.antd.colorTextSecondary};
  font-family: 'Reddit Sans', sans-serif;
  font-size: 16px;
`;

const ClauseText = styled.div`
  margin-bottom: 12px;
  font-family: 'Reddit Sans', sans-serif;
  font-size: 16px;
`;

const SuggestedClause = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 12px;
  font-family: 'Reddit Sans', sans-serif;
  font-size: 16px;
`;

const HighlightedText = styled.div`
  background: #fffbe6;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
  margin: 2px 0;
  font-family: 'Reddit Sans', sans-serif;
  font-size: 16px;
`;

const InputContainer = styled.div`
  padding: 16px;
  background: ${(props) => props.theme.antd.colorBgElevated};
  border-top: 1px solid ${(props) => props.theme.antd.colorBorder};
  font-family: 'Reddit Sans', sans-serif;
`;

const MetadataItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-family: 'Reddit Sans', sans-serif;
  font-size: 16px;

  & > strong {
    min-width: 200px; /* Increased to ensure "Description" fits */
    text-align: left;
    color: ${(props) => props.theme.antd.colorText};
    white-space: nowrap;
    flex-shrink: 0; /* Prevent label from shrinking */
  }

  & > div,
  & > span {
  }

  @media (max-width: 600px) {
    & > strong {
      min-width: 140px;
    }
    font-size: 14px;
  }
`;

// Interfaces for type safety
interface ContractSummaryChatbotProps {
  contractId: string;
  documentId: string;
  contractName: string;
  fileType: string;
  open: boolean;
  autoStartAnalysis: boolean;
  chatbotType: 'summary' | 'translate' | 'reminder' | 'clauses' | 'risks' | 'qna';
  onCancel: () => void;
}

interface ParsedSection {
  title: string;
  content: string | string[];
  isList?: boolean;
  riskRating?: number;
  suggestedClause?: string;
  level?: number;
}

interface ChatMessage {
  id: string;
  type: 'status' | 'summary' | 'clauses' | 'risks' | 'error' | 'question' | 'answer' | 'translation' | 'reminder';
  title?: string;
  content: string | ParsedSection[];
  failedAction?: 'summary' | 'clauses' | 'risks' | 'qna' | 'translate' | 'reminder' | 'prepareData';
}

interface Clause {
  clause_name: string;
  standard_clause?: string;
  extracted_clause?: string;
}

interface Risk {
  clause_name: string;
  description?: string;
  risk_rating?: number;
  explanation?: string;
}

interface SummaryResponse {
  summary?: string;
}

interface ClauseResponse {
  classified_clauses?: Clause[];
  risks?: Risk[];
}

interface QnAResponse {
  answer?: string;
}

interface TranslationResponse {
  translated_content?: string;
}

interface ReminderResponse {
  reminder?: string;
}

interface StatusResponse {
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
}

const ContractSummaryQnAModal: React.FC<ContractSummaryChatbotProps> = ({
  contractId,
  documentId,
  contractName,
  fileType,
  open,
  chatbotType,
  onCancel
}) => {
  // State to manage the user's question input
  const [question, setQuestion] = useState('');
  // State to store chat messages
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  // State to indicate if data is being loaded
  // eslint-disable-next-line
  const [isLoading, setIsLoading] = useState(false);
  // State to track if data preparation is complete
  const [dataPrepared, setDataPrepared] = useState(false);
  // State to indicate if Q&A or translation is loading
  const [isQnALoading, setIsQnALoading] = useState(false);
  // State to track pending actions to prevent duplicate requests
  const [pendingActions, setPendingActions] = useState<Set<string>>(new Set());
  // State to manage maximized/minimized state
  const [isMaximized, setIsMaximized] = useState(false);
  // Ref to track if the sequence has been initiated
  const hasInitiatedSequence = useRef(false);
  // Ref to track the last used chatbotType
  const lastChatbotType = useRef(chatbotType);
  // State to manage copy button states for each message
  const [copyState, setCopyState] = useState<{ [key: string]: boolean }>({});

  // Redux mutation hook for API calls
  const [postQnA] = usePostClauseGenerationObjectV1Mutation();
  // Ref for the chat container to handle auto-scrolling
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Unique storage key for localStorage
  const storageKey = `chatbot_state_${contractId}_${documentId}_${chatbotType}`;

  // Format date strings for display
  const formatDate = (value: string | undefined): string => {
    if (!value || value === '(none)') return 'N/A';
    const date = new Date(value);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Parse markdown content into structured sections
  const parseMarkdownContent = (content: string): ParsedSection[] => {
    if (!content || content.trim() === '') {
      return [];
    }

    const sections = content
      .replace(/\r\n/g, '\n')
      .split(/\n(?=\s*(?:#{1,3}\s|\d+\.\s|[-*]\s))/)
      .map((s) => s.trim())
      .filter((s) => s);

    const parsedSections: ParsedSection[] = [];
    const titleSet = new Set<string>();

    sections.forEach((section) => {
      const lines = section
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line);

      let title = '';
      let titleLevel = 0;
      const contentLines: string[] = [];
      let isList = false;

      lines.forEach((line) => {
        const headingMatch = line.match(/^(#{1,3})\s(.+)/);
        const numberedHeadingMatch = line.match(/^(\d+\.)\s(.+)/);
        const listMatch = line.match(/^[-*]\s(.+)/);

        if (headingMatch) {
          titleLevel = headingMatch[1].length;
          title = headingMatch[2].trim();
        } else if (numberedHeadingMatch) {
          titleLevel = 2;
          title = numberedHeadingMatch[2].trim();
        } else if (listMatch) {
          isList = true;
          contentLines.push(listMatch[1].trim());
        } else {
          contentLines.push(line.trim());
        }
      });

      if (title && !titleSet.has(title)) {
        titleSet.add(title);
        const content = isList ? contentLines : contentLines.join('\n').trim();
        parsedSections.push({ title, content, isList, level: titleLevel });
      } else if (contentLines.length > 0) {
        const content = isList ? contentLines : contentLines.join('\n').trim();
        if (parsedSections.length > 0) {
          const lastSection = parsedSections[parsedSections.length - 1];
          if (isList && typeof lastSection.content === 'string') {
            lastSection.content = [lastSection.content];
            lastSection.isList = true;
          }
          if (isList) {
            (lastSection.content as string[]).push(...contentLines);
          } else {
            lastSection.content = `${lastSection.content}\n${content}`.trim();
          }
        } else {
          parsedSections.push({ title: '', content, isList, level: 0 });
        }
      }
    });

    return parsedSections;
  };

  // Download chat content as a PDF
  const downloadPDF = useCallback(() => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    let yOffset = 20;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 15;
    const maxWidth = 180;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(12);

    // Filter out the specific status messages
    const filteredMessages = chatMessages.filter((msg) => {
      if (msg.type === 'status') {
        const content = typeof msg.content === 'string' ? msg.content : '';
        return (
          !content.includes('Data preparation completed successfully.') &&
          !content.includes('Summary generated successfully.')
        );
      }
      return true;
    });

    filteredMessages.forEach((msg, index) => {
      const prefix = msg.type === 'question' ? 'You: ' : 'AI: ';
      const title = msg.title ? `${msg.title}` : '';
      let body: string;

      if (typeof msg.content === 'string') {
        body = msg.content;
      } else {
        body = msg.content
          .map((section) =>
            section.title
              ? `${section.title}\n${Array.isArray(section.content) ? section.content.join('\n') : section.content}`
              : Array.isArray(section.content)
                ? section.content.join('\n')
                : section.content
          )
          .join('\n\n');
      }

      const cleanBody = body
        // eslint-disable-next-line
        .replace(/\*\*([^\*]+)\*\*/g, '$1')
        .replace(/[-*]\s/g, '')
        .replace(/#{1,3}\s/g, '')
        .replace(/\n{2,}/g, '\n\n');

      const sectionText = `${prefix}${title ? title + '\n' : ''}${cleanBody}`;
      const splitText = doc.splitTextToSize(sectionText, maxWidth);

      splitText.forEach((line: string) => {
        if (yOffset + 10 > pageHeight - margin) {
          doc.addPage();
          yOffset = margin;
        }
        doc.text(line, margin, yOffset);
        yOffset += 7;
      });

      if (index < filteredMessages.length - 1) {
        if (yOffset + 10 > pageHeight - margin) {
          doc.addPage();
          yOffset = margin;
        }
        doc.setLineWidth(0.5);
        doc.line(margin, yOffset, maxWidth + margin, yOffset);
        yOffset += 10;
      }
    });

    doc.save(`${contractName}_${chatbotType}_chat.pdf`);
  }, [chatMessages, contractName, chatbotType]);

  // Load saved state from localStorage when the modal opens
  useEffect(() => {
    if (open) {
      try {
        const savedState = localStorage.getItem(storageKey);
        if (savedState) {
          const { messages, prepared } = JSON.parse(savedState) as { messages: ChatMessage[]; prepared: boolean };
          setChatMessages(messages || []);
          setDataPrepared(prepared || false);
        }
      } catch (error) {
        console.error('Failed to load state from local storage:', error);
      }
    }
  }, [open, storageKey]);

  // Save state to localStorage when chatMessages or dataPrepared change
  useEffect(() => {
    if (open && (chatMessages.length > 0 || dataPrepared)) {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ messages: chatMessages, prepared: dataPrepared }));
      } catch (error) {
        console.error('Failed to save state to local storage:', error);
      }
    }
  }, [chatMessages, dataPrepared, open, storageKey]);

  // Auto-scroll to the latest message
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // Add a new message to the chat with optional failedAction
  const addMessage = useCallback(
    (
      type: ChatMessage['type'],
      title: string | undefined,
      content: string | ParsedSection[],
      failedAction?: ChatMessage['failedAction']
    ) => {
      setChatMessages((prev) => {
        const messageId = uuidv4();
        const normalizedContent = JSON.stringify(content);
        const exists = prev.some(
          (msg) => msg.type === type && msg.title === title && JSON.stringify(msg.content) === normalizedContent
        );
        if (
          exists &&
          type !== 'question' &&
          type !== 'answer' &&
          type !== 'status' &&
          type !== 'error' &&
          type !== 'translation' &&
          type !== 'reminder'
        ) {
          return prev;
        }
        return [...prev, { id: messageId, type, title, content, failedAction }];
      });
    },
    []
  );

  // Check prepare-data status
  const checkPrepareDataStatus = async (): Promise<boolean> => {
    try {
      const statusPayload = { document_id: documentId, file_type: fileType };
      const statusUrl = `contracts/${contractId}/prepare-data/status`;
      const response = (await postQnA({ requestBody: statusPayload, pathName: statusUrl }).unwrap()) as StatusResponse;
      return response.status === 'SUCCESS';
    } catch (error) {
      console.error('Status check error:', error);
      return false;
    }
  };

  // Poll the status of data preparation
  const pollStatus = async (payload: { document_id: string; file_type: string }, url: string): Promise<void> => {
    const response = (await postQnA({ requestBody: payload, pathName: url }).unwrap()) as StatusResponse;
    const status = response.status;

    if (status === 'SUCCESS') {
      return;
    } else if (status === 'FAILED') {
      throw new Error('Data preparation failed. Please try again.');
    } else {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return pollStatus(payload, url);
    }
  };

  // Prepare data if needed
  const prepareDataIfNeeded = async (): Promise<boolean> => {
    try {
      // First check if data is already prepared
      const isAlreadyPrepared = await checkPrepareDataStatus();
      if (isAlreadyPrepared) {
        console.log('Data already prepared, skipping preparation');
        setDataPrepared(true);
        return true;
      }

      // If not prepared, trigger preparation
      console.log('Data not prepared, starting preparation process');
      const preparePayload = { document_id: documentId, file_type: fileType };
      const prepareUrl = `contracts/${contractId}/prepare-data`;

      await postQnA({ requestBody: preparePayload, pathName: prepareUrl }).unwrap();
      console.log('Prepare-data API called, now polling status...');

      // Poll status until SUCCESS or FAILED
      const statusUrl = `contracts/${contractId}/prepare-data/status`;
      await pollStatus(preparePayload, statusUrl);

      setDataPrepared(true);
      return true;
    } catch (error) {
      console.error('Data preparation error:', error);
      throw error;
    }
  };

  // Handle contract summary generation
  const handleSummary = useCallback(async () => {
    if (pendingActions.has('summary')) return;
    setPendingActions((prev) => new Set(prev).add('summary'));
    setIsLoading(true);

    try {
      // Check/ensure data is prepared before calling summary
      const isDataReady = await prepareDataIfNeeded();
      if (!isDataReady) {
        throw new Error('Data preparation failed');
      }

      console.log('Data is ready, calling summary API...');
      const summaryPayload = { document_id: documentId };
      const summaryUrl = `contracts/${contractId}/summary`;
      const summaryResponse = (await postQnA({
        requestBody: summaryPayload,
        pathName: summaryUrl
      }).unwrap()) as SummaryResponse;

      const parsedSummary = parseMarkdownContent(summaryResponse.summary || '');
      if (parsedSummary.length > 0) {
        addMessage('summary', '', parsedSummary);
        addMessage('status', undefined, 'Summary generated successfully.');
      } else {
        addMessage('summary', '', [{ title: '', content: 'No summary available.', isList: false }]);
      }
    } catch (err: unknown) {
      console.error('Summary error:', err);
      const message = err instanceof Error ? err.message : 'Failed to generate summary. Please try again.';
      addMessage('error', undefined, message, 'summary');
    } finally {
      setIsLoading(false);
      setPendingActions((prev) => {
        const next = new Set(prev);
        next.delete('summary');
        return next;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contractId, documentId, postQnA, addMessage]);

  // Handle clause classification
  const handleClauses = useCallback(async () => {
    if (pendingActions.has('clauses')) return;
    setPendingActions((prev) => new Set(prev).add('clauses'));
    setIsLoading(true);

    try {
      // Check/ensure data is prepared before calling clauses
      const isDataReady = await prepareDataIfNeeded();
      if (!isDataReady) {
        throw new Error('Data preparation failed');
      }

      console.log('Data is ready, calling clause classification API...');
      const clausesPayload = { document_id: documentId };
      const clausesUrl = `contracts/${contractId}/clause-classification`;
      const clausesResponse = (await postQnA({
        requestBody: clausesPayload,
        pathName: clausesUrl
      }).unwrap()) as ClauseResponse;

      if (clausesResponse.classified_clauses?.length) {
        const clausesItems = clausesResponse.classified_clauses.map((clause) => ({
          title: clause.clause_name,
          content: [
            `**Standard Clause**: ${clause.standard_clause || 'N/A'}`,
            `**Extracted Clause**: ${clause.extracted_clause || 'N/A'}`
          ],
          isList: true
        }));
        addMessage('clauses', 'Classified Clauses', clausesItems);
      } else {
        addMessage('clauses', 'Classified Clauses', [{ title: '', content: 'No clauses detected.', isList: false }]);
      }
      addMessage('status', undefined, 'Clause classification completed successfully.');
    } catch (err: unknown) {
      console.error('Clauses error:', err);
      const message = err instanceof Error ? err.message : 'Failed to classify clauses. Please try again.';
      addMessage('error', undefined, message, 'clauses');
    } finally {
      setIsLoading(false);
      setPendingActions((prev) => {
        const next = new Set(prev);
        next.delete('clauses');
        return next;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contractId, documentId, postQnA, addMessage]);

  // Handle risk detection
  const handleRisks = useCallback(async () => {
    if (pendingActions.has('risks')) return;
    setPendingActions((prev) => new Set(prev).add('risks'));
    setIsLoading(true);

    try {
      // Check/ensure data is prepared before calling risks
      const isDataReady = await prepareDataIfNeeded();
      if (!isDataReady) {
        throw new Error('Data preparation failed');
      }

      console.log('Data is ready, calling risk detection API...');
      const risksPayload = { document_id: documentId };
      const risksUrl = `contracts/${contractId}/clause-classification`;
      const risksResponse = (await postQnA({
        requestBody: risksPayload,
        pathName: risksUrl
      }).unwrap()) as ClauseResponse;

      if (risksResponse.risks?.length) {
        const risksItems = risksResponse.risks.map((risk) => ({
          title: risk.clause_name,
          content: risk.description || 'N/A',
          riskRating: risk.risk_rating || 2,
          suggestedClause: risk.explanation
        }));
        addMessage('risks', 'AI Clause Risk Recommendation', risksItems);
      } else {
        addMessage('risks', 'AI Clause Risk Recommendation', [
          { title: '', content: 'No risks detected.', isList: false }
        ]);
      }
      addMessage('status', undefined, 'Risk detection completed successfully.');
    } catch (err: unknown) {
      console.error('Risks error:', err);
      const message = err instanceof Error ? err.message : 'Failed to detect risks. Please try again.';
      addMessage('error', undefined, message, 'risks');
    } finally {
      setIsLoading(false);
      setPendingActions((prev) => {
        const next = new Set(prev);
        next.delete('risks');
        return next;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contractId, documentId, postQnA, addMessage]);

  // Handle reminder generation
  const handleReminder = useCallback(async () => {
    if (pendingActions.has('reminder')) return;
    setPendingActions((prev) => new Set(prev).add('reminder'));
    setIsLoading(true);

    try {
      // Check/ensure data is prepared before calling reminder
      const isDataReady = await prepareDataIfNeeded();
      if (!isDataReady) {
        throw new Error('Data preparation failed');
      }

      console.log('Data is ready, calling obligation generation API...');
      const qnaPayload = { document_id: documentId };
      const qnaUrl = `contracts/${contractId}/generate-obligation`;
      const response = (await postQnA({ requestBody: qnaPayload, pathName: qnaUrl }).unwrap()) as ReminderResponse;
      const responseContent = response.reminder || '';
      const parsedResponse = parseMarkdownContent(responseContent);
      addMessage(
        'reminder',
        undefined,
        parsedResponse.length > 0 ? parsedResponse : [{ title: '', content: 'No Obligations provided', isList: false }]
      );
      addMessage('status', undefined, 'Obligations generated successfully.');
    } catch (err: unknown) {
      console.error('Reminder error:', err);
      const message = err instanceof Error ? err.message : 'Failed to generate Obligations. Please try again.';
      addMessage('error', undefined, message, 'reminder');
    } finally {
      setIsLoading(false);
      setPendingActions((prev) => {
        const next = new Set(prev);
        next.delete('reminder');
        return next;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contractId, documentId, postQnA, addMessage]);
  const textAreaRef = useRef<any>(null);

  useEffect(() => {
    if (open && dataPrepared && (chatbotType === 'qna' || chatbotType === 'translate') && textAreaRef.current) {
      setTimeout(() => {
        textAreaRef.current?.focus();
      }, 100);
    }
  }, [open, dataPrepared, chatbotType]);
  // Handle Q&A submission
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleQnA = useCallback(
    debounce(async () => {
      if (!question.trim() || pendingActions.has('qna')) return;
      setPendingActions((prev) => new Set(prev).add('qna'));
      setIsQnALoading(true);
      addMessage('question', undefined, question);
      try {
        // Check/ensure data is prepared before Q&A
        const isDataReady = await prepareDataIfNeeded();
        if (!isDataReady) {
          throw new Error('Data preparation failed');
        }

        console.log('Data is ready, calling Q&A API...');
        const qnaPayload = { document_id: documentId, question: question };
        const qnaUrl = `contracts/${contractId}/qa`;
        const response = (await postQnA({ requestBody: qnaPayload, pathName: qnaUrl }).unwrap()) as QnAResponse;
        const responseContent = response.answer || '';
        const parsedResponse = parseMarkdownContent(responseContent);
        addMessage(
          'answer',
          undefined,
          parsedResponse.length > 0 ? parsedResponse : [{ title: '', content: 'No answer provided', isList: false }]
        );
        setQuestion('');
      } catch (error) {
        console.error('Q&A error:', error);
        addMessage('answer', undefined, 'Error: Could not fetch answer', 'qna');
      } finally {
        setIsQnALoading(false);
        setPendingActions((prev) => {
          const next = new Set(prev);
          next.delete('qna');
          return next;
        });
      }
    }, 300),
    [contractId, documentId, question, postQnA, addMessage]
  );

  // Handle translation submission
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleTranslate = useCallback(
    debounce(async () => {
      if (!question.trim() || pendingActions.has('translate')) return;
      setPendingActions((prev) => new Set(prev).add('translate'));
      setIsQnALoading(true);
      addMessage('question', undefined, question);

      try {
        // Check/ensure data is prepared before translation
        const isDataReady = await prepareDataIfNeeded();
        if (!isDataReady) {
          throw new Error('Data preparation failed');
        }

        const qnaPayload = { document_id: documentId, question: question };
        const qnaUrl = `contracts/${contractId}/translate`;
        const response = (await postQnA({ requestBody: qnaPayload, pathName: qnaUrl }).unwrap()) as TranslationResponse;
        const responseContent = response.translated_content || '';
        const parsedResponse = parseMarkdownContent(responseContent);
        addMessage(
          'translation',
          undefined,
          parsedResponse.length > 0
            ? parsedResponse
            : [{ title: '', content: 'No translation provided', isList: false }]
        );
        setQuestion('');
      } catch (error) {
        console.error('Translation error:', error);
        addMessage('translation', undefined, 'Error: Could not fetch translation', 'translate');
      } finally {
        setIsQnALoading(false);
        setPendingActions((prev) => {
          const next = new Set(prev);
          next.delete('translate');
          return next;
        });
      }
    }, 300),
    [contractId, documentId, question, postQnA, addMessage]
  );

  // Handle retry for failed actions
  const handleRetry = useCallback(
    (failedAction: ChatMessage['failedAction']) => {
      if (!failedAction) return;
      switch (failedAction) {
        case 'summary':
          handleSummary();
          break;
        case 'clauses':
          handleClauses();
          break;
        case 'risks':
          handleRisks();
          break;
        case 'reminder':
          handleReminder();
          break;
        case 'qna':
          handleQnA();
          break;
        case 'translate':
          handleTranslate();
          break;
        case 'prepareData':
          // Retry data preparation
          // eslint-disable-next-line
          const initiateDataPreparation = async () => {
            if (pendingActions.has('prepareData')) return;
            setPendingActions((prev) => new Set(prev).add('prepareData'));
            setIsLoading(true);
            try {
              await prepareDataIfNeeded();
              addMessage('status', undefined, 'Data preparation completed successfully.');
              // Optionally retry the original chatbotType action
              switch (chatbotType) {
                case 'summary':
                  await handleSummary();
                  break;
                case 'clauses':
                  await handleClauses();
                  break;
                case 'risks':
                  await handleRisks();
                  break;
                case 'reminder':
                  await handleReminder();
                  break;
                case 'qna':
                case 'translate':
                  addMessage('status', undefined, 'Ready to answer your questions or translate text.');
                  break;
              }
            } catch (err: unknown) {
              console.error('Prepare data retry error:', err);
              const message = err instanceof Error ? err.message : 'Failed to prepare data. Please try again.';
              addMessage('error', undefined, message, 'prepareData');
            } finally {
              setIsLoading(false);
              setPendingActions((prev) => {
                const next = new Set(prev);
                next.delete('prepareData');
                return next;
              });
            }
          };
          initiateDataPreparation();
          break;
        default:
          console.warn('Unknown action for retry:', failedAction);
      }
    },
    [handleSummary, handleClauses, handleRisks, handleReminder, handleQnA, handleTranslate, chatbotType, addMessage]
  );

  // Handle refresh to reset chat state and re-initiate sequence
  const handleRefresh = useCallback(() => {
    // Reset state
    setChatMessages([]);
    setDataPrepared(false);
    setPendingActions(new Set());
    setQuestion('');
    setIsMaximized(false);
    hasInitiatedSequence.current = false;

    // Re-initiate sequence
    const initiateSequence = async () => {
      setIsLoading(true);
      try {
        if (['summary', 'qna', 'translate', 'clauses', 'risks', 'reminder'].includes(chatbotType)) {
          console.log(`Refreshing ${chatbotType} chatbot...`);

          // Check if data is already prepared
          const isAlreadyPrepared = await checkPrepareDataStatus();
          setDataPrepared(isAlreadyPrepared);

          if (isAlreadyPrepared) {
            addMessage('status', undefined, 'Data is ready for processing.');
          }

          switch (chatbotType) {
            case 'summary':
              await handleSummary();
              break;
            case 'clauses':
              await handleClauses();
              break;
            case 'risks':
              await handleRisks();
              break;
            case 'reminder':
              await handleReminder();
              break;
            case 'qna':
            case 'translate':
              if (isAlreadyPrepared) {
                addMessage('status', undefined, 'Ready to answer your questions or translate text.');
              } else {
                addMessage('status', undefined, 'Preparing data... Please wait before asking questions.');
              }
              break;
            default:
              addMessage('error', undefined, 'Unknown chatbot type.');
          }
        }
      } catch (err: unknown) {
        console.error('Refresh sequence error:', err);
        const message = err instanceof Error ? err.message : 'An error occurred during refresh. Please try again.';
        addMessage('error', undefined, message, 'prepareData');
      } finally {
        setIsLoading(false);
      }
    };
    initiateSequence();
  }, [chatbotType, addMessage, handleSummary, handleClauses, handleRisks, handleReminder]);

  // Toggle maximize/minimize state
  const toggleMaximize = useCallback(() => {
    setIsMaximized((prev) => !prev);
  }, []);

  // Trigger initial actions based on chatbot type
  useEffect(() => {
    if (!open) return;

    const hasExistingData = chatMessages.some(
      (msg) => msg.type === chatbotType || msg.type === 'status' || msg.type === 'error'
    );

    if (hasInitiatedSequence.current && lastChatbotType.current === chatbotType) {
      return;
    }

    const initiateSequence = async () => {
      hasInitiatedSequence.current = true;
      setIsLoading(true);

      try {
        // For all chatbot types, we need to ensure data is prepared first
        if (['summary', 'qna', 'translate', 'clauses', 'risks', 'reminder'].includes(chatbotType)) {
          console.log(`Initializing ${chatbotType} chatbot...`);

          // Check if data is already prepared
          const isAlreadyPrepared = await checkPrepareDataStatus();
          setDataPrepared(isAlreadyPrepared);

          if (isAlreadyPrepared) {
            addMessage('status', undefined, 'Data is ready for processing.');
          }

          // Only proceed with auto-actions if no existing data
          if (!hasExistingData) {
            switch (chatbotType) {
              case 'summary':
                await handleSummary();
                break;
              case 'clauses':
                await handleClauses();
                break;
              case 'risks':
                await handleRisks();
                break;
              case 'reminder':
                await handleReminder();
                break;
              case 'qna':
              case 'translate':
                if (isAlreadyPrepared) {
                  addMessage('status', undefined, 'Ready to answer your questions or translate text.');
                } else {
                  addMessage('status', undefined, 'Preparing data... Please wait before asking questions.');
                }
                break;
              default:
                addMessage('error', undefined, 'Unknown chatbot type.');
            }
          }
        }
      } catch (err: unknown) {
        console.error('Sequence error:', err);
        const message = err instanceof Error ? err.message : 'An error occurred during processing. Please try again.';
        addMessage('error', undefined, message, 'prepareData');
      } finally {
        setIsLoading(false);
      }
    };

    initiateSequence();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    open,
    chatbotType,
    documentId,
    fileType,
    contractId,
    postQnA,
    addMessage,
    handleSummary,
    handleClauses,
    handleRisks,
    handleReminder,
    chatMessages
  ]);

  // Update lastChatbotType when chatbotType changes
  useEffect(() => {
    if (lastChatbotType.current !== chatbotType) {
      hasInitiatedSequence.current = false;
      lastChatbotType.current = chatbotType;
    }
  }, [chatbotType]);

  // Reset hasInitiatedSequence and state on close
  useEffect(() => {
    if (!open) {
      hasInitiatedSequence.current = false;
      setChatMessages([]);
      setDataPrepared(false);
      setPendingActions(new Set());
      setQuestion('');
      setIsMaximized(false);
    }
  }, [open, storageKey]);

  // Close the modal and reset state
  const handleClose = useCallback(() => {
    onCancel();
  }, [onCancel]);

  // Convert message content to plain text for copying
  const getContentText = (content: string | ParsedSection[]): string => {
    if (typeof content === 'string') {
      return content;
    }
    return content
      .map((section) =>
        section.title
          ? `${section.title}\n${Array.isArray(section.content) ? section.content.join('\n') : section.content}`
          : Array.isArray(section.content)
            ? section.content.join('\n')
            : section.content
      )
      .join('\n\n');
  };

  // Copy message content to clipboard
  const handleCopy = (messageId: string, content: string | ParsedSection[]) => {
    const textToCopy = getContentText(content);
    navigator.clipboard.writeText(textToCopy).then(
      () => {
        setCopyState((prev) => ({ ...prev, [messageId]: true }));
        setTimeout(() => {
          setCopyState((prev) => {
            const newState = { ...prev };
            delete newState[messageId];
            return newState;
          });
        }, 1500);
      },
      (err) => console.error('Failed to copy content: ', err)
    );
  };

  // Render message content based on message type
  const renderContent = (item: ChatMessage) => {
    if (item.type === 'status') {
      return (
        <Text type="secondary" italic>
          {item.content as string}
        </Text>
      );
    }
    if (item.type === 'error') {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Text type="danger">
            <WarningOutlined style={{ marginRight: 8 }} />
            {item.content as string}
          </Text>
          {item.failedAction && (
            <Button
              type="link"
              icon={<ReloadOutlined />}
              onClick={() => handleRetry(item.failedAction)}
              disabled={pendingActions.size > 0}
              aria-label="Retry failed action"
            >
              Retry
            </Button>
          )}
        </div>
      );
    }
    if (item.type === 'risks') {
      return (
        <div>
          {item.title && <Title level={4}>{item.title}</Title>}
          {typeof item.content === 'string' ? (
            <Paragraph>{item.content}</Paragraph>
          ) : (
            item.content.map((risk, index) => (
              <RiskCard key={index}>
                {risk.title ? (
                  <>
                    <RiskHeader>{risk.title}</RiskHeader>
                    <RiskMeta>
                      <Text>Clause Category: {risk.title}</Text>
                      <div>
                        <Text>AI Risk Rating: </Text>
                        <Rate disabled value={risk.riskRating || 0} count={3} />
                      </div>
                    </RiskMeta>
                    <ClauseText>{risk.content}</ClauseText>
                    {risk.suggestedClause && (
                      <SuggestedClause>
                        <ToolOutlined style={{ color: '#8c8c8c', marginTop: '4px' }} />
                        <div>
                          <Text strong>Explanation</Text>
                          <Paragraph>{risk.suggestedClause}</Paragraph>
                        </div>
                      </SuggestedClause>
                    )}
                  </>
                ) : (
                  <Paragraph>{risk.content as string}</Paragraph>
                )}
              </RiskCard>
            ))
          )}
        </div>
      );
    }
    const metadataPatterns = [
      {
        pattern: /^\*\*Status\*\*: (.+)/,
        key: 'Status',
        color: (value: string) => (value === 'Draft' ? 'blue' : 'default')
      },
      { pattern: /^\*\*Frequency\*\*: (.+)/, key: 'Frequency', color: () => 'green' },
      { pattern: /^\*\*DueDate\*\*: (.+)/, key: 'Due Date', color: () => 'default', format: formatDate },
      { pattern: /^\*\*ContractName\*\*: (.+)/, key: 'Contract Name', color: () => 'default' },
      { pattern: /^\*\*Type\*\*: (.+)/, key: 'Type', color: () => 'default' },
      {
        pattern: /^\*\*Description\*\*: (.+)/,
        key: 'Description',
        render: (value: string) => <Text>{value || 'N/A'}</Text>
      },
      { pattern: /^\*\*Owner\*\*: (.+)/, key: 'Owner', color: () => 'default' },
      { pattern: /^\*\*CreatedBy\*\*: (.+)/, key: 'Created By', color: () => 'default' },
      { pattern: /^\*\*CreatedDate\*\*: (.+)/, key: 'Created Date', color: () => 'default', format: formatDate },
      { pattern: /^\*\*Name\*\*: (.+)/, key: 'Name', color: () => 'default' }
    ];

    return (
      <div>
        {item.title && <Title level={4}>{item.title}</Title>}
        {typeof item.content === 'string' ? (
          <Paragraph>{item.content}</Paragraph>
        ) : (
          item.content.map((subItem, index) => (
            <div key={index} style={{ marginBottom: 16 }}>
              {subItem.title &&
                (subItem.level === 1 ? (
                  <Title level={5}>{subItem.title}</Title>
                ) : subItem.level === 2 ? (
                  <Title level={5}>{subItem.title}</Title>
                ) : subItem.level === 3 ? (
                  <Title level={5}>{subItem.title}</Title>
                ) : (
                  <Text strong>{subItem.title}</Text>
                ))}
              {subItem.isList ? (
                <List
                  dataSource={subItem.content as string[]}
                  // eslint-disable-next-line
                  renderItem={(line, lineIndex) => {
                    const matched = metadataPatterns.find(({ pattern }) => line.match(pattern));
                    if (matched) {
                      const value = line.match(matched.pattern)![1];
                      if (matched.render) {
                        return (
                          <List.Item>
                            <MetadataItem>
                              <Text strong>{matched.key}:</Text>
                              {matched.render(value)}
                            </MetadataItem>
                          </List.Item>
                        );
                      }
                      return (
                        <List.Item>
                          <MetadataItem>
                            <Text strong>{matched.key}:</Text>
                            <Tag color={matched.color(value)}>{matched.format ? matched.format(value) : value}</Tag>
                          </MetadataItem>
                        </List.Item>
                      );
                    }
                    return (
                      <List.Item>
                        {line.startsWith('**Extracted Clause**') ? (
                          <HighlightedText>
                            <Text strong>{line.replace(/\*\*/g, '')}</Text>
                          </HighlightedText>
                        ) : (
                          <Text>
                            {line
                              .split(/(\*\*.*?\*\*)/)
                              .map((part, i) =>
                                part.match(/\*\*.*?\*\*/g) ? <strong key={i}>{part.replace(/\*\*/g, '')}</strong> : part
                              )}
                          </Text>
                        )}
                      </List.Item>
                    );
                  }}
                />
              ) : (
                <Paragraph>
                  {(subItem.content as string).split('\n').map((line, lineIndex) => {
                    const matched = metadataPatterns.find(({ pattern }) => line.match(pattern));
                    if (matched) {
                      const value = line.match(matched.pattern)![1];
                      if (matched.render) {
                        return (
                          <MetadataItem key={lineIndex}>
                            <Text strong>{matched.key}:</Text>
                            {matched.render(value)}
                          </MetadataItem>
                        );
                      }
                      return (
                        <MetadataItem key={lineIndex}>
                          <Text strong>{matched.key}:</Text>
                          <Tag color={matched.color(value)}>{matched.format ? matched.format(value) : value}</Tag>
                        </MetadataItem>
                      );
                    }
                    return (
                      <span key={lineIndex}>
                        {line
                          .split(/(\*\*.*?\*\*)/)
                          .map((part, i) =>
                            part.match(/\*\*.*?\*\*/g) ? <strong key={i}>{part.replace(/\*\*/g, '')}</strong> : part
                          )}
                        <br />
                      </span>
                    );
                  })}
                </Paragraph>
              )}
              {index < (item.content as ParsedSection[]).length - 1 && <Divider />}
            </div>
          ))
        )}
      </div>
    );
  };

  // Map pending actions to user-friendly status messages
  const getLoadingMessage = () => {
    if (pendingActions.has('prepareData')) {
      return 'Preparing data...';
    } else if (pendingActions.has('summary')) {
      return 'Generating summary...';
    } else if (pendingActions.has('clauses')) {
      return 'Classifying clauses...';
    } else if (pendingActions.has('risks')) {
      return 'Detecting risks...';
    } else if (pendingActions.has('reminder')) {
      return 'Generating Obligations...';
    } else if (pendingActions.has('qna')) {
      return 'Processing question...';
    } else if (pendingActions.has('translate')) {
      return 'Translating text...';
    }
    return 'Processing...';
  };

  return (
    <ChatbotContainer isOpen={open} isMaximized={isMaximized}>
      <ChatHeader>
        <ChatTitle>
          {chatbotType === 'summary'
            ? 'Contract Summary'
            : chatbotType === 'clauses'
              ? 'Clause Classification'
              : chatbotType === 'risks'
                ? 'Risk Detection'
                : chatbotType === 'qna'
                  ? 'Q&A'
                  : chatbotType === 'translate'
                    ? 'Translate Document'
                    : 'Obligation Renewal and Tracker'}
          : {contractName}
        </ChatTitle>
        <DownloadButtonsContainer>
          <Tooltip title="Download as PDF">
            <Button
              icon={<DownloadOutlined style={{ fontSize: '16px', color: '#000' }} />}
              onClick={downloadPDF}
              disabled={chatMessages.length === 0}
              style={{ backgroundColor: '#fff', color: '#000', padding: '4px', fontWeight: '500' }}
              aria-label="Download chat content as PDF"
            >
              PDF
            </Button>
          </Tooltip>
          <Tooltip title={isMaximized ? 'Minimize Chatbot' : 'Maximize Chatbot'}>
            <Button
              icon={
                isMaximized ? (
                  <FullscreenExitOutlined style={{ fontSize: '16px', color: '#000' }} />
                ) : (
                  <FullscreenOutlined style={{ fontSize: '16px', color: '#000' }} />
                )
              }
              onClick={toggleMaximize}
              style={{ backgroundColor: '#fff', color: '#000', padding: '4px', fontWeight: '500', zIndex: 10 }}
              aria-label={isMaximized ? 'Minimize chatbot' : 'Maximize chatbot'}
            >
              {isMaximized ? 'Minimize' : 'Maximize'}
            </Button>
          </Tooltip>
          <Tooltip title="Refresh Chatbot">
            <Button
              icon={<ReloadOutlined style={{ fontSize: '16px', color: '#000' }} />}
              onClick={handleRefresh}
              style={{ backgroundColor: '#fff', color: '#000', padding: '4px', fontWeight: '500', zIndex: 10 }}
              aria-label="Refresh chatbot"
            >
              Refresh
            </Button>
          </Tooltip>
        </DownloadButtonsContainer>
        <Button
          type="text"
          icon={<CloseOutlined />}
          onClick={handleClose}
          style={{ color: '#fff', zIndex: 10 }}
          aria-label="Close chatbot"
        />
      </ChatHeader>
      <ChatContainer ref={chatContainerRef}>
        {pendingActions.size > 0 && (
          <LoadingContainer>
            <Spin />
            <LoadingText>{getLoadingMessage()}</LoadingText>
          </LoadingContainer>
        )}
        {chatMessages.length > 0 ? (
          <List
            dataSource={chatMessages}
            renderItem={(item) => (
              <MessageBubble key={item.id} isUser={item.type === 'question'}>
                <MessageContent isUser={item.type === 'question'}>
                  {renderContent(item)}
                  {item.type !== 'status' && item.type !== 'error' && (
                    <Button
                      type="text"
                      icon={copyState[item.id] ? <CheckOutlined /> : <CopyOutlined />}
                      onClick={() => handleCopy(item.id, item.content)}
                      style={{ position: 'absolute', bottom: 8, right: 8, color: '#1890ff' }}
                      aria-label="Copy message content"
                    />
                  )}
                </MessageContent>
              </MessageBubble>
            )}
          />
        ) : pendingActions.size === 0 ? (
          <Text type="secondary" style={{ display: 'block', textAlign: 'center', margin: '20px 0' }}>
            No messages yet.
          </Text>
        ) : null}
      </ChatContainer>
      {(chatbotType === 'qna' || chatbotType === 'translate') && (
        <InputContainer>
          <TextArea
            ref={textAreaRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              chatbotType === 'qna'
                ? 'Ask a question about the contract...'
                : 'Enter text to translate and specify the target language...'
            }
            rows={3}
            disabled={!dataPrepared || isQnALoading}
            aria-label={chatbotType === 'qna' ? 'Ask a question' : 'Enter text to translate'}
            onPressEnter={(e) => {
              e.preventDefault();
              if (question.trim() && dataPrepared && !isQnALoading) {
                if (chatbotType === 'qna') {
                  handleQnA();
                } else if (chatbotType === 'translate') {
                  handleTranslate();
                }
              }
            }}
          />
          <Button
            type="primary"
            onClick={chatbotType === 'qna' ? handleQnA : handleTranslate}
            loading={isQnALoading}
            disabled={!question.trim() || !dataPrepared}
            style={{ marginTop: 8 }}
            aria-label={chatbotType === 'qna' ? 'Submit question' : 'Submit translation'}
          >
            {chatbotType === 'qna' ? 'Ask' : 'Translate'}
          </Button>
        </InputContainer>
      )}
      <DisclaimerContainer>
        <WarningOutlined style={{ color: '#8c8c8c', fontSize: '16px' }} />
        <Text italic>AI Generated. Please verify.</Text>
      </DisclaimerContainer>
    </ChatbotContainer>
  );
};

export default ContractSummaryQnAModal;
