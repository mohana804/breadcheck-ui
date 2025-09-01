'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';

import {
  DownloadOutlined,
  StarOutlined,
  SnippetsOutlined,
  QuestionCircleOutlined,
  GlobalOutlined,
  ClockCircleOutlined,
  ThunderboltOutlined,
  RobotFilled,
  WarningOutlined,
  SaveOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { trackCommands, TrackChangesStatus } from '@manuscripts/track-changes-plugin';
import { Button, Flex, Tooltip, Radio, Popover, theme, Divider, Collapse, Typography } from 'antd';
import axios from 'axios';
import { isEqual } from 'lodash';
import { TextSelection } from 'prosemirror-state';
import { SketchPicker } from 'react-color';
import { pdfjs } from 'react-pdf';
import styled, { createGlobalStyle } from 'styled-components';
import * as Y from 'yjs';

import ContractSummaryChatbot from '@/components/clm/contract/ContractSummaryQnAModal';
import Loading from '@/components/common/loading/Loading';
import Responding from '@/components/common/loading/Responding';
import { generateModalTitle } from '@/components/common/modal/helper';
import ResizableBox from '@/components/common/ResizableBox';
import DocumentEditor from '@/components/inline-edit/DocumentEditor';
import { Toolbar } from '@/components/inline-edit/editor-toolbar';
import useComment, { Comment } from '@/components/inline-edit/hooks/useComment';
import { useDocumentHistory } from '@/components/inline-edit/hooks/UseDocumentHistoryProps';
import { useCompareDocxCC } from '@/components/inline-edit/hooks/useDocxMatcher';
import { useSyncContractFields } from '@/components/inline-edit/hooks/useSyncContractFields';
import { useToolbarState } from '@/components/inline-edit/hooks/useToolbarState';
import { useTrackChanges } from '@/components/inline-edit/hooks/useTrackChanges';
import { useYjsForEditor } from '@/components/inline-edit/hooks/useYjsForEditor';
import InlineEditModalBase from '@/components/inline-edit/InlineEditModalBase';
import ClausesSidebar from '@/components/inline-edit/left-sidebar/clauses/ClausesSidebar';
import CompareSidebar, { DocxWithInfo } from '@/components/inline-edit/left-sidebar/compare/CompareSidebar';
import SideBySideCompare from '@/components/inline-edit/left-sidebar/compare/SideBySideCompare';
import ContractFieldsSidebar from '@/components/inline-edit/left-sidebar/contract-fields/ContractFieldsSidebar';
import FieldsSidebar from '@/components/inline-edit/left-sidebar/fields/FieldsSidebar';
import InlineEditPreview from '@/components/inline-edit/preview-mode/InlineEditPreview';
import ClauseHistorySideBar from '@/components/inline-edit/right-sidebar/clause-history/ClauseHistorySideBar';
import CommentList from '@/components/inline-edit/right-sidebar/comments/CommentList';
import DocumentHistorySideBar from '@/components/inline-edit/right-sidebar/document-history/DocumentHistorySideBar';
import TrackChanges from '@/components/inline-edit/right-sidebar/track-changes/TrackChanges';
import { renderDocx } from '@/components/inline-edit/utils/convertDocxToHtml';
import { preprocessContent } from '@/components/inline-edit/utils/preprocessContent';
import { uploadTemplateDocx } from '@/components/inline-edit/utils/templateUtils';
import { runWithoutTracking } from '@/components/inline-edit/utils/trackChangesUtils';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  docGen_uri,
  useGenerateHtmlToDocxMutation,
  useGetClmObjectQuery,
  useGetCommentsByAgreementIdQuery,
  useGetContractAgreementByIdQuery,
  useGetContractByIdQuery,
  usePostAgreementCommentsMutation,
  usePostClmObjectMutation,
  usePostDocumentHistoryMutation,
  useUpsertContractMutation,
  useUpsertNotificationsObjectMutation
} from '@/redux/actions';
import { IAgreement } from '@/types/clm';
import { processHtmlForSave } from '@/utils/htmlUtils';
import { getLocalStorage } from '@/utils/localStorage';

import { useGetDocumentHistoryQuery } from '../../../redux/actions/clmAPI';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const GlobalModalStyles = createGlobalStyle`
  .ant-modal-wrap.inline-edit-modal-custom {
    width: 100vw !important;
  }
`;

const ActionIcon = styled.span<{ color?: string; disabled?: boolean }>`
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
  font-size: 22px;
  color: ${({ color, disabled, theme }) => (disabled ? '#ccc' : color || theme.antd.colorPrimary)};
  transition: color 0.2s;
  display: inline-flex;
  align-items: center;
`;

const FullPageModal = styled(InlineEditModalBase)`
  max-width: 100vw !important;

  .ant-modal {
    max-width: 100vw !important;
    margin: 0 !important;
    padding: 0 !important;
    height: 100vh !important;
  }

  .ant-modal-content {
    height: 100vh !important;
    border-radius: 0 !important;
    max-height: 100vh !important;
    overflow: scroll !important;
  }

  .ant-modal-body {
    max-height: 100vh !important;
    height: 100vh !important;
  }

  .pt-3.overflow-auto.pr-3.w-full {
    max-height: 100vh !important;
    padding-top: 0 !important;
  }
`;

const PreviewFile = styled('div')`
  display: flex;
  justify-content: center;
  position: relative;
  background: white;
  width: 100%;
  overflow: auto;
`;

const RightSidebar = styled('div')<{ open: boolean }>`
  flex-shrink: 0;
  background: ${(props) => props.theme.antd.colorWhite};
  border: ${(props) => (props.open ? `1px solid ${props.theme.antd.colorBorder}` : 'none')};
  border-radius: ${(props) => (props.open ? '8px' : '0')};
  padding: ${(props) => (props.open ? '16px' : '0')};
  height: 100%;
  width: ${(props) => (props.open ? '300px' : '0px')};
  overflow: auto;
  transition:
    width 0.3s ease,
    padding 0.3s ease,
    border 0.3s ease;
  display: flex;
  flex-direction: column;
`;

const RiskSection = styled('div')`
  background: ${(props) => props.theme.antd.colorBgContainer};
  padding: 12px;
  border-radius: ${(props) => props.theme.antd.borderRadiusSM};
  margin-top: 16px;
`;

const StyledRadioGroup = styled(Radio.Group)`
  display: flex;
  gap: 6px;
  width: calc(100% * 2 / 3);
  .ant-radio-button-wrapper {
    width: 50%;
    border-radius: 6px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 500;
    transition: all 0.3s ease;
    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &::before {
      display: none;
    }
  }
`;

const BaseRadioButton = styled(Radio.Button)<{
  $active?: boolean;
  $borderColor: string;
  $textColor: string;
  $backgroundColor: string;
  $activeBackgroundColor: string;
  $hoverColor: string;
  $shadowColor: string;
  $width?: string;
  disabled?: boolean;
}>`
  && {
    border-radius: 6px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 500;
    width: ${({ $width }) => $width || '50%'};
    border: 1px solid ${({ $borderColor }) => $borderColor};
    color: ${({ $active, disabled, $textColor }) =>
      disabled ? `${$textColor.replace('0.79', '0.3')}` : $active ? 'white' : $textColor};
    background: ${({ $active, disabled, $backgroundColor, $activeBackgroundColor }) =>
      disabled ? '#f5f5f5' : $active ? $activeBackgroundColor : $backgroundColor};
    box-shadow: ${({ $active, $shadowColor }) => ($active ? `0 2px 8px ${$shadowColor}` : 'none')};
    z-index: ${({ $active }) => ($active ? 1 : 0)};
    cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
    opacity: ${({ disabled }) => (disabled ? 0.6 : 1)};
    pointer-events: ${({ disabled }) => (disabled ? 'none' : 'auto')};

    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &::before {
      display: none !important;
    }

    &:hover {
      color: ${({ disabled, $textColor }) => (disabled ? `${$textColor.replace('0.79', '0.3')}` : 'white')};
      border-color: ${({ disabled, $borderColor }) =>
        disabled ? `${$borderColor.replace('0.79', '0.3')}` : $borderColor};
      background: ${({ disabled, $hoverColor }) => (disabled ? '#f5f5f5' : $hoverColor)};
    }

    &.ant-radio-button-wrapper-checked {
      color: white;
      background: ${({ $activeBackgroundColor }) => $activeBackgroundColor};
      border-color: ${({ $borderColor }) => $borderColor};
      box-shadow: 0 2px 8px ${({ $shadowColor }) => $shadowColor};
      z-index: 1;

      &:hover {
        background: ${({ $hoverColor }) => $hoverColor};
        border-color: ${({ $hoverColor }) => $hoverColor};
      }
    }
  }
`;

const SwitchHeader = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
  padding: 8px 0;
  gap: 6px;
`;

const ColorPickerContainer = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
  font-family: 'Reddit Sans', sans-serif;
`;

const ColorPickerButtonSmall = styled.button<{ color: string }>`
  width: 20px;
  height: 20px;
  border: 2px solid ${({ theme }) => theme.antd.colorBorder};
  background-color: ${(props) => props.color};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: ${({ theme }) => theme.antd.colorPrimary};
    transform: scale(1.1);
  }
`;

const Label = styled.span`
  font-size: 14px;
  margin-left: 3px;
  display: block;
  text-align: center;
  color: ${({ theme }) => theme.antd.colorText};
  font-family: 'Reddit Sans', sans-serif;
`;

const { Text } = Typography;
const { Panel } = Collapse;

interface RiskItem {
  clause_name: string;
  description: string;
  risk_rating?: number;
  explanation?: string;
}

const DetectedRisks: React.FC<{ risks: RiskItem[]; editor: any }> = ({ risks, editor }) => {
  const { token: themeToken } = theme.useToken();

  const highlightClause = (clauseName: string) => {
    if (!editor || !clauseName) return;

    const doc = editor.state.doc;
    let paragraphFrom = -1;
    let paragraphTo = -1;

    // Clear previous highlights
    const tr = editor.state.tr;
    const highlightMark = editor.state.schema.marks.highlight;
    if (highlightMark) {
      tr.removeMark(0, doc.content.size, highlightMark);
    }

    // Traverse the document to find the clause
    doc.descendants((node: any, pos: number) => {
      if (node.isText) {
        const text = node.text || '';
        const index = text.toLowerCase().indexOf(clauseName.toLowerCase());
        if (index !== -1) {
          // Found the clause; now get the parent paragraph
          const resolvedPos = doc.resolve(pos);
          let depth = resolvedPos.depth;
          let parentNode = resolvedPos.node(depth);

          // Traverse up to find the paragraph node
          while (depth >= 0 && parentNode && parentNode.type.name !== 'paragraph') {
            depth--;
            parentNode = resolvedPos.node(depth);
          }

          if (parentNode && parentNode.type.name === 'paragraph') {
            // Get the start and end positions of the paragraph
            paragraphFrom = resolvedPos.start(depth);
            paragraphTo = resolvedPos.end(depth);
            return false; // Stop traversal
          }
        }
      }
      return true;
    });

    if (paragraphFrom !== -1 && paragraphTo !== -1) {
      // Add highlight to the entire paragraph
      const markType =
        editor.state.schema.marks.highlight ||
        editor.state.schema.marks.create({
          name: 'highlight',
          attrs: { class: 'highlight' }
        });
      tr.addMark(paragraphFrom, paragraphTo, markType.create({ class: 'highlight' }));
      editor.view.dispatch(tr);

      // Scroll to and select the highlighted paragraph
      const selection = TextSelection.create(editor.state.doc, paragraphFrom, paragraphTo);
      editor.view.dispatch(editor.state.tr.setSelection(selection).scrollIntoView());
    } else {
      // If clause is not found, dispatch the transaction to clear any existing highlights
      editor.view.dispatch(tr);
      console.warn(`Clause "${clauseName}" not found in a paragraph or no paragraph parent exists.`);
    }
  };

  const isClauseInDocument = (clauseName: string): boolean => {
    if (!editor || !clauseName) return false;
    const doc = editor.state.doc;
    let isFound = false;

    doc.descendants((node: any) => {
      if (node.isText) {
        const text = node.text || '';
        if (text.toLowerCase().includes(clauseName.toLowerCase())) {
          isFound = true;
          return false;
        }
      }
      return true;
    });

    return isFound;
  };

  const hasMissingClauses = risks.some((risk) => !isClauseInDocument(risk.clause_name));

  return (
    <Collapse
      defaultActiveKey={[]} // Closed by default
      style={{
        marginTop: themeToken.marginMD,
        background: themeToken.colorBgContainer,
        borderRadius: themeToken.borderRadiusLG
      }}
    >
      <Panel
        header={
          <Flex align="center" gap={8}>
            <WarningOutlined style={{ color: hasMissingClauses ? themeToken.colorError : themeToken.colorWarning }} />
            <Text strong style={{ color: hasMissingClauses ? themeToken.colorError : themeToken.colorText }}>
              Detected Risks ({risks.length})
            </Text>
          </Flex>
        }
        key="1"
      >
        {risks.length === 0 ? (
          <Text>No risks detected.</Text>
        ) : (
          <Flex vertical gap={16}>
            {risks.map((risk, index) => (
              <Collapse
                key={index}
                defaultActiveKey={[]} // Closed by default
                style={{ borderRadius: themeToken.borderRadiusSM }}
              >
                <Panel
                  header={
                    <Text
                      strong
                      style={{
                        cursor: 'pointer',
                        color: isClauseInDocument(risk.clause_name) ? themeToken.colorPrimary : themeToken.colorError
                      }}
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent collapse from opening
                        highlightClause(risk.clause_name);
                      }}
                    >
                      Clause: {risk.clause_name}
                    </Text>
                  }
                  key={index.toString()}
                >
                  <Flex vertical gap={8}>
                    <Text style={{ fontSize: '14px' }}>
                      Explanation: {risk.explanation || 'No explanation provided.'}
                    </Text>
                    {risk.risk_rating && <Text>Rating: {risk.risk_rating}</Text>}
                  </Flex>
                </Panel>
              </Collapse>
            ))}
          </Flex>
        )}
      </Panel>
    </Collapse>
  );
};

type Props = {
  editedData: any;
  open: boolean;
  onClose: () => any;
  onRefetchData: any;
  agreements?: IAgreement[];
  token?: string;
  onError?: () => void;
  onCheckinSuccess?: () => void;
  entityType?: 'agreement' | 'template';
  editMode?: 'online-edit' | 'normal';
  onlineEditEmail?: string;
};

type AgreementData = {
  userId?: string;
  agreementId: string;
  operation: string;
  fileName: string;
  comments: string;
  fileType: string;
  status?: string;
};

export type Reviewer = {
  id: string;
  email: string;
  name?: string;
  role?: string;
};

const InlineEditModal: React.FC<Props & { disableComments?: boolean }> = ({
  editedData,
  open,
  onClose,
  onRefetchData,
  agreements,
  token,
  onError,
  onCheckinSuccess,
  disableComments = false,
  entityType = 'agreement',
  editMode = 'normal',
  onlineEditEmail
}) => {
  const { token: themeToken } = theme.useToken();
  const [isHovering, setIsHovering] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [cachedAnalyses, setCachedAnalyses] = useState<{ [documentId: string]: boolean }>({});
  const [chatbotModal, setChatbotModal] = useState<{
    open: boolean;
    documentId: string;
    contractName: string;
    fileType: string;
    autoStartAnalysis: boolean;
    chatbotType: 'summary' | 'clauses' | 'risks' | 'qna' | 'translate' | 'reminder';
  }>({
    open: false,
    documentId: editedData?.documentId || '',
    contractName: editedData?.fileInfo?.name || '',
    fileType: editedData?.fileInfo?.fileType || 'docx',
    autoStartAnalysis: false,
    chatbotType: 'summary'
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('accessToken', token);
    }
  }, [token]);

  useEffect(() => {
    if (chatbotModal.documentId) {
      const storageKey = `chatbot_state_${editedData?.contractId}_${chatbotModal.documentId}_${chatbotModal.chatbotType}`;
      try {
        const savedState = localStorage.getItem(storageKey);
        if (savedState) {
          const { prepared } = JSON.parse(savedState);
          setCachedAnalyses((prev) => ({ ...prev, [chatbotModal.documentId]: !!prepared }));
        } else {
          setCachedAnalyses((prev) => ({ ...prev, [chatbotModal.documentId]: false }));
        }
      } catch (error) {
        console.error('Failed to load state from local storage:', error);
        setCachedAnalyses((prev) => ({ ...prev, [chatbotModal.documentId]: false }));
      }
    }
  }, [editedData?.contractId, chatbotModal.documentId, chatbotModal.chatbotType]);

  const notifications_url = process.env.NEXT_PUBLIC_NOTIFICATIONS_URI;
  const email = onlineEditEmail || getLocalStorage('email') || '';
  const isFinalStatus = editedData?.fileInfo?.status === 'Accepted' || editedData?.fileInfo?.status === 'Rejected';

  const isOnlineEditMode = editMode === 'online-edit';

  // refs
  const contentRef = useRef<HTMLDivElement>(null);
  const modalPortalRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(document.createElement('div'));
  const styleRef = useRef<HTMLDivElement>(document.createElement('div'));

  // Main States
  const [content, setContent] = useState('');
  const [editor, setEditor] = useState<any>(null);

  // Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [contentInitialized, setContentInitialized] = useState(false);

  // Sidebar States
  const [rightSidebar, setRightSidebar] = useState<{
    open: boolean;
    tab: 'track-changes' | 'comments' | 'clause-history' | 'document-history' | null;
  }>({
    open: true,
    tab: isOnlineEditMode ? 'comments' : 'track-changes'
  });
  const [leftSidebar, setLeftSidebar] = useState<{
    open: boolean;
    type?: 'compare' | 'clause' | 'contract' | 'fields';
  }>({
    open: false
  });
  const [compareSidebarOpen, setCompareSidebarOpen] = useState({ left: false, right: true });
  const [position, setPosition] = useState('track-changes');

  // Comparison States
  const [showTabs, setShowTabs] = useState(false);
  const [originalDocx, setOriginalDocx] = useState<DocxWithInfo | null>(null);
  const [revisedDocx, setRevisedDocx] = useState<DocxWithInfo | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [diffContent, setDiffContent] = useState<string | null>(null);
  // Tracks which files contain <ins> or <del> tags for change comparison
  const [filesWithTags, setFilesWithTags] = useState<Record<string, boolean>>({});
  const [isComparing, setIsComparing] = useState(false);
  const [showComparisonPreview, setShowComparisonPreview] = useState(false);
  const [showCompareResult, setShowCompareResult] = useState(false);

  // Tracking States
  const [isTracking, setIsTracking] = useState(true);
  const trackingState = { isTracking, setIsTracking };
  const [selectKey, setSelectKey] = useState(Date.now());
  const [selectedReviewer, setSelectedReviewer] = useState<Reviewer | undefined>(undefined);

  // Preview States
  const [previewMode, setPreviewMode] = useState(false);
  const [prevSidebarState, setPrevSidebarState] = useState<{
    leftSidebar: typeof leftSidebar;
    rightSidebar: typeof rightSidebar;
  } | null>(null);

  // Search States
  const [externalSearchTerm, setExternalSearchTerm] = useState<string>('');
  const [searchSource, setSearchSource] = useState<'clause' | 'toolbar'>('toolbar');

  // Clause States
  const [clausePage, setClausePage] = useState(0);
  const [clauseSize, setClauseSize] = useState(5);
  const [clauseSearchTerm, setClauseSearchTerm] = useState('');
  const [selectedClauseInfo, setSelectedClauseInfo] = useState<{
    docxId: string | number | null;
    matchedId: string | number | null;
  } | null>(null);

  // Clause History States
  const [clauseChanges, setClauseChanges] = useState<any[]>([]);
  const [clauseComments, setClauseComments] = useState<{ [ccId: string]: Comment[] }>({});
  const [originalHtml, setOriginalHtml] = useState<string | null>(null);

  // Function Handlers
  //eslint-disable-next-line
  const [insertClauseFn, setInsertClauseFn] = useState<((clause: any) => void) | null>(null);
  //eslint-disable-next-line
  const [insertContractFieldFn, setInsertContractFieldFn] = useState<((field: any) => void) | null>(null);
  //eslint-disable-next-line
  const [insertFieldFn, setInsertFieldFn] = useState<((clause: any) => void) | null>(null);

  const {
    data: agreementIdQuery,
    isLoading: isLoadingAgreementId,
    isFetching: isFetchingAgreementId,
    refetch
  } = useGetCommentsByAgreementIdQuery(
    { pathName: ApiPathNames.DocGen.agreement_comments, agreementId: editedData?.documentId },
    { skip: !editedData?.documentId, refetchOnMountOrArgChange: true }
  );
  const latestItem = agreementIdQuery?.latestItem || null;
  const { data: contractData } = useGetContractByIdQuery(editedData?.contractId, {
    skip: !editedData?.contractId
  });
  const { data: contractAgreementByIdQuery, refetch: refetchContractAgreement } = useGetContractAgreementByIdQuery(
    {
      pathName: ApiPathNames.Clm.contract_agreements,
      id: editedData?.documentId
    },
    { skip: !editedData?.documentId }
  );
  const allClausesByContractIdQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.clauses_by_entityId}${editedData?.contractId}` },
    { skip: !editedData?.contractId }
  );
  const totalPagesContract = Math.ceil((allClausesByContractIdQuery?.data?.length || 0) / clauseSize);
  const { data: documentHistory, refetch: refetchDocumentHistory } = useGetDocumentHistoryQuery(
    { id: editedData?.documentId },
    {
      skip: !editedData?.documentId
    }
  );

  const [filterClause, { data: allClauseResponse, isLoading: isClauseLoading }] = usePostClmObjectMutation();

  const [postAgreementComments] = usePostAgreementCommentsMutation();
  const [generateHtmlToDocx] = useGenerateHtmlToDocxMutation();
  const [upsertContract] = useUpsertContractMutation();
  const [upsertTemplate] = useUpsertNotificationsObjectMutation();
  const [sendDocument] = useUpsertNotificationsObjectMutation();
  const [postDocumentHistory] = usePostDocumentHistoryMutation();

  const toolbarState = useToolbarState(editor, isTracking, setIsTracking);

  const handleSubmitWithFields = useSyncContractFields();

  const { ydoc, provider, plugins, isSolo, clearNow } = useYjsForEditor({
    documentId: editedData?.documentId,
    collaborative: true,
    email
  });

  const yjsProps = {
    yDoc: ydoc,
    provider,
    plugins,
    collaborative: true,
    documentId: editedData?.documentId
  };

  const {
    changesList,
    setChangesList,
    getChanges,
    acceptChanges,
    rejectChanges,
    docxCCChanges,
    processedChangeIds,
    getClauseGroups
  } = useTrackChanges(editor, setIsTracking, true, ydoc, onlineEditEmail || email);

  const handleClauseComment = useCallback((comment: Comment, ccId: string) => {
    const commentWithCcId = {
      ...comment,
      ccId
    };

    const yMap = yClauseCommentsMapRef.current;
    if (yMap) {
      let yArr = yMap.get(ccId);
      if (!yArr) {
        yArr = new Y.Array<any>();
        yMap.set(ccId, yArr);
      }

      const toY = {
        ...commentWithCcId,
        createdAt: (commentWithCcId.createdAt instanceof Date
          ? commentWithCcId.createdAt
          : new Date(commentWithCcId.createdAt || Date.now())
        ).toISOString(),
        replies: (commentWithCcId.replies || []).map((r) => ({
          ...r,
          createdAt: (r.createdAt instanceof Date ? r.createdAt : new Date(r.createdAt || Date.now())).toISOString()
        }))
      };
      yArr.push([toY]);
    } else {
      setClauseComments((prev) => {
        const updated = {
          ...prev,
          [ccId]: [...(prev[ccId] || []), commentWithCcId]
        };
        return updated;
      });
    }
  }, []);

  const commentHook = useComment(editor, email, handleClauseComment, ydoc, true, latestItem);

  const yClauseCommentsMapRef = useRef<Y.Map<Y.Array<any>> | null>(null);

  useEffect(() => {
    if (!ydoc) return;
    const ydocInstance = ydoc;
    yClauseCommentsMapRef.current = ydocInstance.getMap<Y.Array<any>>('clauseComments');

    const rebuildFromY = () => {
      const map = yClauseCommentsMapRef.current!;
      const next: { [ccId: string]: Comment[] } = {};

      map.forEach((arr, ccId) => {
        const items = (arr?.toArray?.() || []).map((c: any) => ({
          ...c,
          createdAt: new Date(c.createdAt),
          replies: (c.replies || []).map((r: any) => ({ ...r, createdAt: new Date(r.createdAt) }))
        }));
        next[ccId] = items;
      });

      commentHook.comments.forEach((comment) => {
        const ccId = comment.meta?.ccId || comment.ccId;
        if (ccId) {
          if (!next[ccId]) next[ccId] = [];
          if (!next[ccId].some((c) => c.id === comment.id)) {
            next[ccId].push(comment);
          }
        }
      });

      setClauseComments(next);
    };

    rebuildFromY();
    const handleUpdate = () => rebuildFromY();
    ydoc.on('update', handleUpdate);
    return () => {
      ydoc.off('update', handleUpdate);
    };
  }, [ydoc, commentHook.comments]);

  useEffect(() => {
    if (!provider) return;
    if (rightSidebar.tab === 'document-history') {
      provider.disconnect?.();
    } else {
      provider.connect?.();
    }
  }, [provider, rightSidebar.tab]);

  useEffect(() => {
    if (open && rightSidebar.tab === 'document-history' && editor) {
      setOriginalHtml(editor.getHTML());
    }
  }, [open, rightSidebar.tab, editor]);

  const compareState = {
    selectedItems,
    setSelectedItems,
    compareSidebarOpen,
    setCompareSidebarOpen,
    filesWithTags,
    setFilesWithTags,
    isComparing,
    setIsComparing,
    setShowTabs,
    setShowComparisonPreview,
    setShowCompareResult,
    setOriginalDocx,
    setRevisedDocx,
    setDiffContent,
    setIsTracking
  };

  const { originalPayload, currentPayload } = useDocumentHistory({
    content,
    editor,
    clauseChanges,
    clauseComments,
    documentId: editedData?.documentId,
    rightSidebarTab: rightSidebar.tab
  });

  const { matchedItems } = useCompareDocxCC(contentRef, allClausesByContractIdQuery?.data, editor, open);

  const changeActions = useMemo(
    () => ({
      accept: acceptChanges,
      reject: rejectChanges
    }),
    [acceptChanges, rejectChanges]
  );

  useEffect(() => {
    if (isTracking) {
      setRightSidebar((prev) => ({ ...prev, open: true }));
    }
  }, [isTracking]);

  const checkIsReviewer = useCallback(
    (reviewer: any): boolean => {
      if (entityType === 'template') {
        return true;
      }
      if (editedData?.fileInfo?.status === 'Draft') {
        return true;
      }
      if (!reviewer || reviewer === '{}' || (typeof reviewer === 'object' && Object.keys(reviewer).length === 0)) {
        return true;
      }

      const localEmail = localStorage.getItem('email');
      let reviewerEmail: string | undefined = undefined;
      if (typeof reviewer === 'string') {
        try {
          const parsed = JSON.parse(reviewer);
          if (!parsed || Object.keys(parsed).length === 0) return true;
          reviewerEmail = parsed.email;
        } catch {
          reviewerEmail = undefined;
        }
      } else {
        reviewerEmail = reviewer.email;
      }
      return !!localEmail && !!reviewerEmail && localEmail === reviewerEmail;
    },
    [entityType, editedData?.fileInfo?.status]
  );

  const isReviewer = checkIsReviewer(contractAgreementByIdQuery?.reviewer);
  const reviewerExists =
    entityType !== 'template' &&
    !!contractAgreementByIdQuery?.reviewer &&
    contractAgreementByIdQuery?.reviewer !== '{}' &&
    (typeof contractAgreementByIdQuery?.reviewer !== 'object' ||
      Object.keys(contractAgreementByIdQuery?.reviewer).length > 0);

  const getReviewerFromContract = useCallback((): Reviewer | undefined => {
    const reviewer = contractAgreementByIdQuery?.reviewer;

    if (!reviewer || reviewer === '{}') {
      return undefined;
    }

    if (typeof reviewer === 'string') {
      try {
        const parsed = JSON.parse(reviewer);
        if (!parsed || Object.keys(parsed).length === 0) return undefined;
        return parsed;
      } catch {
        return undefined;
      }
    }

    if (typeof reviewer === 'object' && Object.keys(reviewer).length > 0) {
      return reviewer;
    }

    return undefined;
  }, [contractAgreementByIdQuery?.reviewer]);

  const fetchAgreementComments = useCallback(
    async (id: string, entityType: 'agreement' | 'template' = 'agreement'): Promise<string | null> => {
      try {
        const token = getLocalStorage('accessToken');
        const url =
          entityType === 'template'
            ? `${notifications_url}/templates/downloadFile?id=${id}`
            : `${docGen_uri}/download-agreement-comments/${id}`;

        const response = await axios({
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          method: 'GET',
          responseType: 'blob',
          url
        });
        if (entityType === 'template') {
          const arrayBuffer = await response.data;
          return arrayBuffer ?? null;
        }

        const contentHtml = await response.data.text();
        return contentHtml;
      } catch (error: any) {
        if (error?.response?.status === 401 || error?.response?.status === 403) {
          if (typeof onError === 'function') onError();
        }
        return null;
      }
    },
    [onError, notifications_url]
  );

  useEffect(() => {
    const fetchData = async () => {
      if (entityType === 'template') {
        const arrayBuffer = await fetchAgreementComments(editedData?.contract?.id, 'template');

        const contentHtml = await renderDocx(arrayBuffer, bodyRef, styleRef, setIsTracking);
        setContent(preprocessContent(contentHtml || '') || '');
        return;
      }

      if (isLoadingAgreementId || isFetchingAgreementId) {
        return;
      }
      if (agreementIdQuery && latestItem) {
        const contentHtml = await fetchAgreementComments(latestItem?.id);
        setContent(preprocessContent(contentHtml || '') || '');
      } else {
        setContent(editedData?.html);
      }
    };

    fetchData();
  }, [
    editedData,
    agreementIdQuery,
    isLoadingAgreementId,
    isFetchingAgreementId,
    latestItem,
    fetchAgreementComments,
    entityType
  ]);

  useEffect(() => {
    if (editor) {
      const canEdit =
        (checkIsReviewer(contractAgreementByIdQuery?.reviewer) || isFinalStatus) &&
        rightSidebar.tab !== 'document-history' &&
        !previewMode &&
        editedData?.source !== 'preview';
      editor.setEditable(canEdit);
    }
  }, [
    editor,
    contractAgreementByIdQuery?.reviewer,
    checkIsReviewer,
    previewMode,
    editedData?.source,
    editedData?.fileInfo?.status,
    rightSidebar.tab,
    isFinalStatus
  ]);

  useEffect(() => {
    if (open && editedData?.source === 'preview') {
      setPreviewMode(true);
    } else if (open) {
      setPreviewMode(false);
    }
  }, [open, editedData?.source]);

  useEffect(() => {
    if (open) setSelectKey(Date.now());
  }, [open]);

  useEffect(() => {
    if (open && editor && content) {
      const setContentFromServer = () => {
        setIsInitializing(true);
        trackCommands.setTrackingStatus(TrackChangesStatus.disabled)(editor.state, editor.view.dispatch, editor.view);
        editor.commands.clearContent();
        setChangesList([]);
        editor.commands.setContent(preprocessContent(content));
        getChanges();
        setTimeout(() => {
          setIsInitializing(false);
          setContentInitialized(true);
        }, 10);
      };

      if (ydoc) {
        const checkYjsContent = () => {
          const yProsemirror = ydoc.getXmlFragment('prosemirror');

          if (yProsemirror.length === 0) {
            setContentFromServer();
          } else {
            setContentInitialized(true);
          }
        };
        setTimeout(checkYjsContent, 500);
      } else {
        setContentFromServer();
      }
    }
  }, [open, editor, content, ydoc, getChanges, setChangesList]);

  useEffect(() => {
    if (editor && !isInitializing && contentInitialized && isTracking) {
      trackCommands.setTrackingStatus(TrackChangesStatus.enabled)(editor.state, editor.view.dispatch, editor.view);
      getChanges();
    }
  }, [editor, isInitializing, contentInitialized, getChanges, isTracking]);

  useEffect(() => {
    if (!editor && !isTracking) return;

    const handleUpdate = () => {
      if (!isInitializing && isTracking && contentInitialized) {
        getChanges();
      }
    };
    editor?.on('update', handleUpdate);

    return () => {
      editor?.off('update', handleUpdate);
    };
  }, [editor, isInitializing, getChanges, isTracking, contentInitialized]);

  useEffect(() => {
    if (!open) {
      setContentInitialized(false);
    }
  }, [open]);

  useEffect(() => {
    if (!editor) return;
    if (isTracking) {
      trackCommands.setTrackingStatus(TrackChangesStatus.enabled)(editor.state, editor.view.dispatch, editor.view);
      getChanges();
    } else {
      trackCommands.setTrackingStatus(TrackChangesStatus.disabled)(editor.state, editor.view.dispatch, editor.view);
    }
  }, [editor, isTracking, getChanges]);

  useEffect(() => {
    setClauseChanges((prev) => {
      if (!isEqual(prev, docxCCChanges)) {
        return docxCCChanges;
      }
      return prev;
    });
  }, [docxCCChanges]);

  useEffect(() => {
    if (open && isOnlineEditMode) {
      setRightSidebar({ open: true, tab: 'comments' });
      setPosition('comments');
    }
  }, [open, isOnlineEditMode, setIsTracking]);

  useEffect(() => {
    if (showComparisonPreview) {
      setCompareSidebarOpen((prev) => ({ ...prev, left: false }));
      setLeftSidebar({ open: false });
    }
  }, [showComparisonPreview]);

  useEffect(() => {
    if (!clauseSearchTerm || clauseSearchTerm.trim() === '') {
      if (clausePage < totalPagesContract) return;
      const restPage = clausePage - totalPagesContract;
      filterClause({
        pathName: `${ApiPathNames.Clm.clauses_filter}?page=${restPage}&size=${clauseSize}&sort=string`,
        requestBody: {
          isActive: true,
          clauseAppliedTo: editedData?.fileInfo?.templateType
        }
      });
    } else {
      filterClause({
        pathName: `${ApiPathNames.Clm.clauses_filter}?page=${clausePage}&size=${clauseSize}&sort=string`,
        requestBody: {
          isActive: true,
          clauseAppliedTo: editedData?.fileInfo?.templateType,
          clauseName: clauseSearchTerm
        }
      });
    }
  }, [clausePage, clauseSize, filterClause, totalPagesContract, editedData?.fileInfo?.templateType, clauseSearchTerm]);

  const handleClauseFilter = (value: string) => {
    setClausePage(0);
    setClauseSearchTerm(value);
    if (!value || value.trim() === '') {
      // setClausePage(0);
      setClausePage(totalPagesContract);
    }
  };

  //check and postDocumentHistory -- first time
  useEffect(() => {
    let didSend = false;
    const trySendOriginal = async () => {
      await refetchDocumentHistory();

      setTimeout(async () => {
        if (
          open &&
          rightSidebar.tab === 'document-history' &&
          (!documentHistory || documentHistory.length === 0) &&
          originalPayload &&
          !didSend
        ) {
          didSend = true;
          await postDocumentHistory({ requestBody: originalPayload })
            .unwrap()
            .then(() => {
              refetchDocumentHistory();
            })
            .catch((err) => {
              console.error('Failed to post original document history:', err);
              didSend = false;
            });
        }
      }, 300);
    };

    const isInlineEditModal = typeof window !== 'undefined' && window.location.search.includes('modal=inlineEdit');

    if (open && rightSidebar.tab === 'document-history' && (isInlineEditModal || editMode === 'online-edit')) {
      trySendOriginal();
    }
    // eslint-disable-next-line
  }, [open, rightSidebar.tab, originalPayload, editMode]);

  //Generates a DOCX file from the provided HTML string and handles the associated metadata.
  const handleGenerateHtmlToDocx = async (
    html: string,
    reviewer?: Reviewer,
    status: string = 'pending',
    fromSave: boolean = false
  ) => {
    try {
      const { fileInfo } = editedData;

      let idField = {};
      if (entityType === 'template') {
        idField = fileInfo?.id ? { contractId: fileInfo?.id } : fileInfo?.id ? { quoteId: fileInfo?.id } : {};
      } else {
        idField = fileInfo?.contractId
          ? { contractId: fileInfo.contractId }
          : fileInfo?.quoteId
            ? { quoteId: fileInfo.quoteId }
            : {};
      }

      let statusText = 'Rejected';

      if (fromSave) {
        if (status === 'accepted') statusText = 'Accepted';
        else if (status === 'rejected') statusText = 'Rejected';
        else statusText = fileInfo?.status;
      } else if (isOnlineEditMode) {
        statusText = 'Draft';
      } else {
        const currentStatus = editedData?.fileInfo?.status;

        if (currentStatus === 'Draft') {
          if (status === 'accepted') statusText = 'Accepted';
          else if (status === 'rejected') statusText = 'Rejected';
          else if (status === 'pending') statusText = 'Pending Review';
        } else {
          if (status === 'pending') statusText = 'Pending Review';
          else if (status === 'accepted') statusText = 'Accepted';
          else if (status === 'rejected') statusText = 'Rejected';
        }
      }

      const payload: any = {
        commentsList: commentHook.comments,
        documentType: fileInfo?.documentType,
        templateType: fileInfo?.templateType,
        templateName: fileInfo?.templateName,
        createdBy: email,
        ...idField,
        status: statusText,
        version: fromSave ? fileInfo?.version : fileInfo?.version + 1,
        fileType: 'docx',
        htmlString: html,
        reviewer: fromSave
          ? selectedReviewer
            ? JSON.stringify({
                id: selectedReviewer.id,
                name: selectedReviewer.name,
                email: selectedReviewer.email
              })
            : editedData?.fileInfo?.reviewer
          : isOnlineEditMode
            ? JSON.stringify({
                id: '',
                name: '',
                email: contractAgreementByIdQuery?.sentBy
              })
            : status === 'accepted' || status === 'rejected'
              ? editedData?.fileInfo?.reviewer
              : selectedReviewer
                ? JSON.stringify({
                    id: selectedReviewer.id,
                    name: selectedReviewer.name,
                    email: selectedReviewer.email
                  })
                : editedData?.fileInfo?.reviewer
      };

      if (fromSave && fileInfo?.id) {
        payload.id = fileInfo.id;
      }

      const result = await generateHtmlToDocx(payload).unwrap();

      onRefetchData?.();
      return result;
    } catch (error) {
      console.log('error ', error);
    }
  };

  //Updates contract fields using the current editor HTML.
  const handleUpdateContractFields = async () => {
    const html = editor.getHTML();
    const { result, cleanedHtml, success, error } = await handleSubmitWithFields(html, upsertContract, contractData);
    return { result, cleanedHtml, success, error };
  };

  //eslint-disable-next-line
  const handleSendDocument = async (
    document: any,
    comments: Comment[] = [],
    extractMentionEmails: (content: string) => string[] //eslint-disable-line
  ) => {
    let reciepients: string[] = [];

    try {
      const reviewerObj = typeof document.reviewer === 'string' ? JSON.parse(document.reviewer) : document.reviewer;
      if (reviewerObj?.email) {
        reciepients.push(reviewerObj.email);
      }
    } catch (error) {
      console.log('error: ', error);
    }

    comments.forEach((comment) => {
      reciepients.push(...extractMentionEmails(comment.content));
      comment.replies.forEach((reply) => {
        reciepients.push(...extractMentionEmails(reply.content));
      });
    });

    if (editMode === 'online-edit') {
      if (Array.isArray(contractAgreementByIdQuery?.sentBy)) {
        reciepients = [...reciepients, ...contractAgreementByIdQuery.sentBy];
      } else if (contractAgreementByIdQuery?.sentBy) {
        reciepients.push(contractAgreementByIdQuery.sentBy);
      }
    }

    reciepients = Array.from(new Set(reciepients));

    const payload = {
      event: 'Contract-review',
      reciepients,
      data: [
        {
          document: document?.displayName,
          contractName: contractData?.name,
          subject: `Please Review the ${document?.displayName} Document for Contract: ${contractData?.name}`
        }
      ]
    };

    const response = await sendDocument({
      pathName: `queues/send-notification`,
      payload
    });
    return response;
  };

  const handlePostDocumentHistory = async () => {
    try {
      if (originalPayload && currentPayload) {
        await postDocumentHistory({ requestBody: currentPayload }).unwrap();
      } else {
        console.error('Payloads are not ready yet');
      }
    } catch (error) {
      console.error('Failed to post document history:', error);
    }
  };

  // Simplify comments and replies
  const processComments = (comments: Comment[]) => {
    return comments.map((comment) => ({
      id: comment?.id,
      author: comment?.author,
      content: comment?.content,
      createdAt: comment?.createdAt instanceof Date ? comment.createdAt.toISOString() : comment?.createdAt,
      meta: comment?.meta,
      replies: comment.replies.map((reply) => ({
        id: reply?.id,
        author: reply?.author,
        content: reply?.content,
        createdAt: comment?.createdAt instanceof Date ? comment.createdAt.toISOString() : comment?.createdAt
      }))
    }));
  };

  // Prepare new version agreement data
  const createAgreementForNewVersion = (resultId: string, comments: Comment[], email: string, status: string) => {
    const updatedComments = processComments(comments);
    const agreementStatus = status === 'pending' ? 'Pending Review' : status === 'accepted' ? 'Accepted' : 'Rejected';

    return {
      userId: email,
      agreementId: resultId,
      operation: 'create',
      fileName: `C-${Date.now()}_${Math.floor(Math.random() * 100000)}.html`,
      comments: JSON.stringify(updatedComments),
      fileType: 'html',
      status: agreementStatus
    };
  };

  // Prepare save agreement data
  const createAgreementForSave = (documentId: string, comments: Comment[]): AgreementData => {
    const updatedComments = processComments(comments);

    return {
      agreementId: documentId,
      operation: 'create',
      fileName: `C-${Date.now()}_${Math.floor(Math.random() * 100000)}.html`,
      comments: JSON.stringify(updatedComments),
      fileType: 'html'
    };
  };

  // Send agreement comments to server
  const submitAgreementComments = async (
    agreementData: AgreementData,
    sanitizedHtmlContent: string,
    // eslint-disable-next-line no-unused-vars
    postAgreementComments: (params: { pathName: string; requestBody: FormData }) => Promise<any>
  ): Promise<any> => {
    const formData = new FormData();
    formData.append('agreementComment', JSON.stringify(agreementData));
    formData.append('file', new Blob([sanitizedHtmlContent], { type: 'text/html' }));

    return await postAgreementComments({
      pathName: ApiPathNames.DocGen.agreement_comments,
      requestBody: formData
    });
  };

  const handleSaveNewVersion = async (status: string = 'pending', fileInfo = editedData?.fileInfo) => {
    commentHook.commentActions.cancel();
    if (!editor) return;
    setIsLoading(true);
    try {
      const reviewer = getReviewerFromContract();

      if (!isOnlineEditMode && getChanges()?.length > 0 && entityType !== 'template') {
        if (!selectedReviewer) {
          dispatchResponseMessage({
            messageType: 'error',
            title: 'Reviewer Required',
            entity: 'Please select a reviewer before saving changes or accept/reject all changes!'
          });
          return;
        }
      }

      const { cleanedHtml } = await handleUpdateContractFields();
      await handlePostDocumentHistory();

      const sanitizedHtmlContent = await processHtmlForSave(cleanedHtml || editor.getHTML());

      const result = await handleGenerateHtmlToDocx(sanitizedHtmlContent, reviewer, status);
      if (!result?.id) throw new Error('Failed to generate docx');

      await handleSendDocument(result, commentHook.comments, commentHook.extractMentionEmails);

      if (entityType === 'template') {
        await uploadTemplateDocx(result.id, fileInfo, upsertTemplate);
        onRefetchData?.();
        handleClose();
        return;
      }

      const agreementData = createAgreementForNewVersion(result.id, commentHook.comments, email, status);
      await submitAgreementComments(agreementData, sanitizedHtmlContent, postAgreementComments);

      if (typeof onCheckinSuccess === 'function') onCheckinSuccess();
      onRefetchData?.();
      refetch();
      handleClose();
    } catch (err: any) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        if (typeof onError === 'function') onError();
      }
      console.log('handleSaveNewVersion error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (status?: string, shouldClose: boolean = false) => {
    commentHook.commentActions.cancel();
    if (!editor) return;
    setIsLoading(true);
    try {
      const { cleanedHtml } = await handleUpdateContractFields();
      await handlePostDocumentHistory();

      const sanitizedHtmlContent = await processHtmlForSave(cleanedHtml || editor.getHTML());

      if (entityType === 'template') {
        const result = await handleGenerateHtmlToDocx(sanitizedHtmlContent);
        if (!result?.id) throw new Error('Failed to generate docx');
        await uploadTemplateDocx(result.id, editedData?.fileInfo, upsertTemplate);
        onRefetchData?.();
        handleClose();
        return result;
      }

      const result = await handleGenerateHtmlToDocx(sanitizedHtmlContent, selectedReviewer, status, true);

      if (!result?.id) throw new Error('Failed to generate docx');

      await handleSendDocument(result, commentHook.comments, commentHook.extractMentionEmails);

      const agreementData = createAgreementForSave(editedData?.documentId, commentHook.comments);
      const response = await submitAgreementComments(agreementData, sanitizedHtmlContent, postAgreementComments);

      dispatchResponseMessage({
        response,
        title: 'Save',
        type: 'save',
        entity: 'Document has been saved successfully!'
      });
      if (shouldClose) handleClose();
      return response;
    } catch (err: any) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        if (typeof onError === 'function') onError();
      } else {
        dispatchResponseMessage({
          messageType: 'error',
          title: 'Save',
          entity: 'An error occurred during save!'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (fileInfo: any) => {
    try {
      const token = getLocalStorage('accessToken');
      const response = await axios({
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'GET',
        responseType: 'blob',
        url: `${docGen_uri}/download-agreement/${fileInfo?.id}`
      });

      if (fileInfo?.fileType === 'docx') {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileInfo?.name || 'document.docx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      }
      return null;
    } catch (error: any) {
      return null;
    }
  };

  const handleClose = async () => {
    if (editor) {
      // editor.commands.clearContent();

      if (isSolo) {
        commentHook.commentActions.clearAllYjs?.();
        clearNow();
      }

      editor.destroy();
      setChangesList([]);
      setSelectedItems([]);
      setCompareSidebarOpen({ left: false, right: false });
    }
    if (provider) {
      provider.awareness?.setLocalState?.(null);
      provider.disconnect?.();
      provider.destroy?.();
    }
    setIsTracking(true);
    setRightSidebar((prev) => ({ ...prev, open: true }));
    setIsComparing(false);
    setShowComparisonPreview(false);
    setPosition('track-changes');
    setShowTabs(false);
    setLeftSidebar({ open: false });
    setChatbotModal({ ...chatbotModal, open: false });
    setSelectedReviewer(undefined);
    setSearchSource('toolbar');
    setPreviewMode(false);
    onRefetchData?.();
    refetch();
    refetchContractAgreement();
    onClose();
  };

  const openRightSidebarTab = (tabOrFn: any) => {
    setRightSidebar((prev) => {
      const tab = typeof tabOrFn === 'function' ? tabOrFn(prev) : tabOrFn;
      if (tab) return { open: true, tab };
      return { open: false, tab: null };
    });
    setPosition(typeof tabOrFn === 'function' ? tabOrFn(rightSidebar) || 'track-changes' : tabOrFn || 'track-changes');
    setCompareSidebarOpen({ left: false, right: false });
  };

  const togglePreview = () => {
    if (!previewMode) {
      if (editor) {
        setContent(editor.getHTML());
      }
      setPrevSidebarState({
        leftSidebar,
        rightSidebar
      });
      setLeftSidebar({ open: false });
      setRightSidebar({ open: false, tab: null });
      setPreviewMode(true);
    } else {
      if (editor) {
        setContent(editor.getHTML());
      }
      if (prevSidebarState) {
        setLeftSidebar(prevSidebarState.leftSidebar);
        setRightSidebar(prevSidebarState.rightSidebar);
      }
      setPreviewMode(false);
    }
  };

  const handleCompareClick = () => {
    setShowTabs(true);
  };

  const handleClauseSelect = useCallback(
    (clause: any) => {
      if (insertClauseFn) {
        insertClauseFn(clause);
      }
    },
    [insertClauseFn]
  );

  const handleClausePageChange = (newPage: number, newSize?: number) => {
    setClauseSize(newSize || clauseSize);
    setClausePage(newPage - 1);
  };

  const refetchClauses = () => {
    const restPage = clausePage - totalPagesContract;
    filterClause({
      pathName: `${ApiPathNames.Clm.clauses_filter}?page=${restPage}&size=${clauseSize}&sort=string`,
      requestBody: {
        isActive: true,
        clauseAppliedTo: editedData?.fileInfo?.templateType
      }
    });
  };

  const handleContractFieldSelect = useCallback(
    (field: any) => {
      if (insertContractFieldFn) {
        insertContractFieldFn(field);
      }
    },
    [insertContractFieldFn]
  );

  const handleFieldSelect = useCallback(
    (field: any) => {
      if (insertFieldFn) {
        insertFieldFn(field);
      }
    },
    [insertFieldFn]
  );

  const handleRestoreVersion = (html: string) => {
    openRightSidebarTab(null);

    setTimeout(() => {
      provider?.connect?.();
      if (editor) {
        runWithoutTracking(editor, !!isTracking, setIsTracking ?? (() => {}), () => {
          editor.commands.setContent(html);
        });
      }
    }, 400);
  };

  const handleDocumentHistoryBack = () => {
    if (editMode === 'online-edit') {
      openRightSidebarTab('comments');
    } else {
      openRightSidebarTab('track-changes');
    }
    provider?.connect?.();
    if (editor && originalHtml) {
      runWithoutTracking(editor, !!isTracking, setIsTracking ?? (() => {}), () => {
        editor.commands.setContent(originalHtml);
      });
    }
  };

  //eslint-disable-next-line
  const handleInsertClauseCallback = useCallback((insertFn: (clause: any) => void) => {
    setInsertClauseFn(() => insertFn);
  }, []);
  //eslint-disable-next-line
  const handleInsertContractFieldCallback = useCallback((insertFn: (field: any) => void) => {
    setInsertContractFieldFn(() => insertFn);
  }, []);

  //eslint-disable-next-line
  const handleInsertFieldCallback = useCallback((insertFn: (field: any) => void) => {
    setInsertFieldFn(() => insertFn);
  }, []);

  const handleOpenChatbot = (chatbotType: 'summary' | 'clauses' | 'risks' | 'qna' | 'translate' | 'reminder') => {
    if (editedData?.documentId) {
      setChatbotModal({
        open: true,
        documentId: editedData.documentId,
        contractName: editedData?.fileInfo?.name || contractData?.name || '',
        fileType: editedData?.fileInfo?.fileType || 'docx',
        autoStartAnalysis: !cachedAnalyses[editedData.documentId],
        chatbotType
      });
      setIsPopoverOpen(false); // Close the Popover when chatbot opens
    } else {
      console.warn('No document available to open chatbot');
    }
  };

  const settingsTrackChanges = (
    <div>
      <ColorPickerContainer>
        <div className="flex items-center" style={{ textAlign: 'center', flex: 1 }}>
          <Popover
            content={
              <SketchPicker
                color={toolbarState.insertColor}
                onChange={(color) => toolbarState.setInsertColor(color.hex)}
              />
            }
            title="Pick Insert Color"
            trigger="click"
            placement="bottom"
            getPopupContainer={() => document.body}
          >
            <ColorPickerButtonSmall color={toolbarState.insertColor} />
          </Popover>
          <Label>Insertions</Label>
        </div>
        <div className="flex items-center" style={{ textAlign: 'center', flex: 1 }}>
          <Popover
            content={
              <SketchPicker
                color={toolbarState.deleteColor}
                onChange={(color: any) => toolbarState.setDeleteColor(color.hex)}
              />
            }
            title="Pick Delete Color"
            trigger="click"
            placement="bottom"
            getPopupContainer={() => document.body}
          >
            <ColorPickerButtonSmall color={toolbarState.deleteColor} />
          </Popover>
          <Label>Deletions</Label>
        </div>
      </ColorPickerContainer>
    </div>
  );

  const renderToolbarHeaderActions = () => {
    if (showComparisonPreview) return null;

    return (
      <>
        {!isOnlineEditMode && (
          <Popover
            key="ai-agents"
            content={
              <Flex
                wrap="wrap"
                gap={16}
                style={{
                  padding: themeToken.paddingLG,
                  maxWidth: 400,
                  background: '#fff',
                  borderRadius: themeToken.borderRadiusLG,
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                }}
              >
                {[
                  { key: 'summary', label: 'Summary', icon: <StarOutlined /> },
                  { key: 'clauses', label: 'Clause Classification', icon: <SnippetsOutlined /> },
                  { key: 'qna', label: 'Q&A', icon: <QuestionCircleOutlined /> },
                  { key: 'translate', label: 'Multilingual Agent', icon: <GlobalOutlined /> },
                  { key: 'reminder', label: 'Obligation & Renewal', icon: <ClockCircleOutlined /> },
                  { key: 'risks', label: 'Risk Detection', icon: <ThunderboltOutlined /> }
                ].map((option) => (
                  <Button
                    key={option.key}
                    type="default"
                    icon={option.icon}
                    style={{
                      width: 167,
                      height: 120,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: themeToken.borderRadiusLG,
                      background: themeToken.colorBgContainer,
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
                      transition: 'all 0.3s ease',
                      fontSize: 14,
                      color: themeToken.colorText,
                      border: '1px solid #f0f0f0'
                    }}
                    onClick={() => handleOpenChatbot(option.key as any)}
                    disabled={!editedData?.documentId}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = themeToken.colorPrimaryBg;
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = themeToken.colorBgContainer;
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)';
                    }}
                  >
                    {option.label}
                  </Button>
                ))}
              </Flex>
            }
            trigger="click"
            placement="bottomRight"
            overlayStyle={{ padding: 0 }}
            open={isPopoverOpen}
            onOpenChange={(visible) => setIsPopoverOpen(visible)}
          >
            <Tooltip title="AI Agents" placement="bottom" overlayStyle={{ fontSize: '14px', fontWeight: 500 }}>
              <Button
                type="primary"
                size="large"
                icon={<RobotFilled style={{ fontSize: 20 }} />}
                style={{
                  borderRadius: '50%',
                  width: 48,
                  height: 48,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  background: isHovering ? themeToken.colorPrimaryHover : themeToken.colorPrimary,
                  transition: 'background 0.3s ease'
                }}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                disabled={!editedData?.documentId}
              >
                <span />
              </Button>
            </Tooltip>
          </Popover>
        )}
        <Tooltip title="Preview">
          <ActionIcon color={themeToken.colorPrimary} onClick={togglePreview}>
            <EyeOutlined />
          </ActionIcon>
        </Tooltip>
        <Tooltip title="Save">
          <ActionIcon color={themeToken.colorPrimary} onClick={async () => await handleSave(latestItem)}>
            <SaveOutlined />
          </ActionIcon>
        </Tooltip>
        <Tooltip title="Download">
          <ActionIcon color={themeToken.colorPrimary} onClick={async () => await handleDownload(editedData?.fileInfo)}>
            <DownloadOutlined />
          </ActionIcon>
        </Tooltip>

        <Button
          key="save-new-version"
          type="primary"
          onClick={async () => {
            await handleSaveNewVersion();
          }}
        >
          Version + 1
        </Button>
      </>
    );
  };

  return (
    <>
      <GlobalModalStyles />
      <FullPageModal
        zIndex={2000}
        width="100vw"
        open={open}
        wrapClassName="inline-edit-modal-custom"
        onCancel={handleClose}
        footer={null}
      >
        {/* Portal host for suggestions, placed inside modal but outside scroll section */}
        <div ref={modalPortalRef} />
        {previewMode ? (
          <div
            style={{
              width: '100%',
              padding: '0 20px 20px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <InlineEditPreview
              contractData={contractData}
              previewMode={previewMode}
              togglePreview={togglePreview}
              source={editedData?.source}
              title={generateModalTitle([
                entityType === 'template' ? `${editedData?.fileInfo?.name}` : `${editedData?.fileInfo?.displayName}`
              ])}
              onClose={handleClose}
            >
              <DocumentEditor
                content={content}
                editMode={editMode}
                rightSidebar={rightSidebar}
                openRightSidebarTab={openRightSidebarTab}
                setEditor={setEditor}
                isTracking={isTracking}
                setIsTracking={setIsTracking}
                leftSidebar={leftSidebar}
                setLeftSidebar={setLeftSidebar}
                externalSearchTerm={externalSearchTerm}
                onInsertClause={handleInsertClauseCallback}
                onInsertContractField={handleInsertContractFieldCallback}
                onInsertField={handleInsertFieldCallback}
                searchSource={searchSource}
                comments={commentHook.comments}
                email={email}
                clauseChanges={clauseChanges}
                processedChangeIds={processedChangeIds}
                clauseComments={clauseComments}
              />
            </InlineEditPreview>
          </div>
        ) : (
          <>
            <Toolbar
              editor={editor}
              editMode={editMode}
              trackingState={trackingState}
              toggleTracking={toolbarState.toggleTracking}
              setLink={toolbarState.setLink}
              leftSidebar={leftSidebar}
              setLeftSidebar={setLeftSidebar}
              rightSidebar={rightSidebar}
              openRightSidebarTab={openRightSidebarTab}
              settingsTrackChanges={settingsTrackChanges}
              searchTerm={toolbarState.searchTerm}
              setSearchTerm={toolbarState.setSearchTerm}
              handleSearchKeyDown={toolbarState.handleSearchKeyDown}
              title={generateModalTitle([
                entityType === 'template'
                  ? `Edit ${editedData?.fileInfo?.name}`
                  : `Edit ${editedData?.fileInfo?.displayName}`
              ])}
              toolbarHeaderActions={renderToolbarHeaderActions}
              onClose={handleClose}
              previewMode={previewMode}
              togglePreview={togglePreview}
            />
            <ContractSummaryChatbot
              open={chatbotModal.open}
              contractId={editedData?.contractId}
              documentId={chatbotModal.documentId}
              contractName={chatbotModal.contractName}
              fileType={chatbotModal.fileType}
              autoStartAnalysis={chatbotModal.autoStartAnalysis}
              chatbotType={chatbotModal.chatbotType}
              onCancel={() => setChatbotModal({ ...chatbotModal, open: false })}
            />
            <Flex className="w-full h-[85vh]" gap={16}>
              <div style={{ flexShrink: 0 }}>
                <ResizableBox
                  placement="right"
                  initialWidth={300}
                  toggleExpand={{ isExpanded: leftSidebar.open, minWidth: 0, maxWidth: 300 }}
                >
                  {leftSidebar.open && leftSidebar.type === 'compare' && (
                    <div className="overflow-auto h-full">
                      <CompareSidebar
                        agreements={agreements}
                        editedData={editedData}
                        editor={editor}
                        fetchAgreementComments={fetchAgreementComments}
                        onCompareClick={handleCompareClick}
                        compareState={compareState}
                        setLeftSidebar={setLeftSidebar}
                        setRightSidebar={setRightSidebar}
                      />
                    </div>
                  )}
                  {leftSidebar.open && leftSidebar.type === 'clause' && (
                    <div className="overflow-auto h-full">
                      <ClausesSidebar
                        allClauseResponse={allClauseResponse}
                        allClausesByContractId={allClausesByContractIdQuery?.data}
                        isLoading={isClauseLoading}
                        page={clausePage}
                        size={clauseSize}
                        onChange={handleClausePageChange}
                        clauseSearchTerm={clauseSearchTerm}
                        onClauseSelect={handleClauseSelect}
                        setLeftSidebar={setLeftSidebar}
                        onClauseSearch={(clause: any) => {
                          setExternalSearchTerm(clause);
                          setSearchSource('clause');
                        }}
                        matchedItems={matchedItems}
                        editor={editor}
                        onReject={rejectChanges}
                        selectedClauseInfo={selectedClauseInfo ?? undefined}
                        setSelectedClauseInfo={setSelectedClauseInfo}
                        isTracking={isTracking}
                        setIsTracking={setIsTracking}
                        onClauseFilter={handleClauseFilter}
                        refetchClauses={refetchClauses}
                      />
                    </div>
                  )}
                  {leftSidebar.open && leftSidebar.type === 'contract' && (
                    <div className="overflow-auto h-full">
                      <ContractFieldsSidebar
                        contractData={contractData}
                        onAddField={handleContractFieldSelect}
                        setLeftSidebar={setLeftSidebar}
                      />
                    </div>
                  )}
                  {leftSidebar.open && leftSidebar.type === 'fields' && (
                    <div className="overflow-auto h-full">
                      <FieldsSidebar onAddField={handleFieldSelect} setLeftSidebar={setLeftSidebar} />
                    </div>
                  )}
                </ResizableBox>
              </div>

              {!showTabs && !showComparisonPreview && !showCompareResult ? (
                <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
                  <PreviewFile onDragOver={(e) => e.preventDefault()} className="h-full overflow-y-auto">
                    {isComparing ? (
                      <div className="relative h-full overflow-y-auto">
                        <Responding />
                      </div>
                    ) : content ? (
                      <div ref={contentRef} style={{ position: 'relative', maxWidth: '100%' }}>
                        <DocumentEditor
                          content={content}
                          editMode={editMode}
                          rightSidebar={rightSidebar}
                          openRightSidebarTab={openRightSidebarTab}
                          setEditor={setEditor}
                          isTracking={isTracking}
                          setIsTracking={setIsTracking}
                          leftSidebar={leftSidebar}
                          setLeftSidebar={setLeftSidebar}
                          externalSearchTerm={externalSearchTerm}
                          onInsertClause={handleInsertClauseCallback}
                          onInsertContractField={handleInsertContractFieldCallback}
                          onInsertField={handleInsertFieldCallback}
                          searchSource={searchSource}
                          comments={commentHook.comments}
                          email={email}
                          changeActions={changeActions}
                          clauseChanges={clauseChanges}
                          processedChangeIds={processedChangeIds}
                          clauseComments={clauseComments}
                          yjs={yjsProps}
                        />
                      </div>
                    ) : (
                      <div className="relative h-full overflow-y-auto">
                        <Responding />
                      </div>
                    )}
                  </PreviewFile>
                </div>
              ) : (
                showComparisonPreview && (
                  <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
                    <PreviewFile onDragOver={(e) => e.preventDefault()} className="h-full overflow-y-auto">
                      <SideBySideCompare
                        originalDocx={originalDocx}
                        revisedDocx={revisedDocx}
                        diffContent={diffContent}
                        onBack={() => {
                          setShowComparisonPreview(false);
                          setCompareSidebarOpen((prev) => ({ ...prev, left: true }));
                          setIsTracking(true);
                          setSelectedItems([]);
                          setOriginalDocx(null);
                          setRevisedDocx(null);
                          setDiffContent(null);
                          setShowTabs(false);
                          setLeftSidebar({ open: true, type: 'compare' });
                          setRightSidebar({ open: true, tab: 'track-changes' });
                          setPosition('track-changes');
                        }}
                      />
                    </PreviewFile>
                  </div>
                )
              )}
              <div style={{ flexShrink: 0 }}>
                {!isComparing && (
                  <RightSidebar open={rightSidebar.open}>
                    <div className="flex justify-end mb-2">
                      <Button
                        shape="circle"
                        size="small"
                        onClick={() => setRightSidebar((prev) => ({ ...prev, open: false }))}
                      >
                        X
                      </Button>
                    </div>
                    {isFinalStatus || !reviewerExists || isReviewer ? (
                      <>
                        <>
                          {rightSidebar.tab !== 'clause-history' && !isOnlineEditMode && (
                            <SwitchHeader className="flex justify-center mb-3">
                              <StyledRadioGroup
                                className="flex"
                                value={position}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  commentHook.commentActions.cancel();
                                  if (value === 'comments') {
                                    setPosition(value);
                                    setRightSidebar({ open: true, tab: 'comments' });
                                    setCompareSidebarOpen({ left: false, right: false });
                                  } else if (value === 'track-changes') {
                                    setPosition(value);
                                    setRightSidebar({ open: true, tab: 'track-changes' });
                                    setCompareSidebarOpen({ left: false, right: false });
                                  }
                                }}
                              >
                                <Tooltip title="Track Changes">
                                  <BaseRadioButton
                                    $borderColor={themeToken.colorPrimary}
                                    $textColor={themeToken.colorPrimary}
                                    $backgroundColor="#e6f4ff"
                                    $activeBackgroundColor={themeToken.colorPrimary}
                                    $hoverColor={themeToken.colorPrimaryHover}
                                    $shadowColor="rgba(24, 144, 255, 0.25)"
                                    $width="50%"
                                    value="track-changes"
                                  >
                                    <span
                                      style={{
                                        fontSize: '12px',
                                        textAlign: 'center',
                                        lineHeight: '1.03',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '1px'
                                      }}
                                    >
                                      <span>Track</span>
                                      <span>Changes</span>
                                    </span>
                                  </BaseRadioButton>
                                </Tooltip>

                                <Tooltip title="Comments">
                                  <BaseRadioButton
                                    $borderColor="rgba(197, 69, 150, 0.79)"
                                    $textColor="rgba(197, 69, 150, 0.79)"
                                    $backgroundColor="#fff0f6"
                                    $activeBackgroundColor="rgba(197, 69, 150, 0.79)"
                                    $hoverColor="rgba(197, 69, 150, 0.79)"
                                    $shadowColor="rgba(197, 69, 150, 0.15)"
                                    $width="50%"
                                    value="comments"
                                  >
                                    <span>Comments</span>
                                  </BaseRadioButton>
                                </Tooltip>
                              </StyledRadioGroup>

                              <Tooltip title="Compare">
                                <BaseRadioButton
                                  value="compare"
                                  $active={leftSidebar.open && leftSidebar.type === 'compare'}
                                  $borderColor={themeToken.colorSuccess}
                                  $textColor={themeToken.colorSuccess}
                                  $backgroundColor="#f6ffed"
                                  $activeBackgroundColor={themeToken.colorSuccess}
                                  $hoverColor={themeToken.colorSuccessHover}
                                  $shadowColor="rgba(82, 196, 26, 0.15)"
                                  $width="calc(100% * 1 / 3)"
                                  onClick={() =>
                                    setLeftSidebar(
                                      leftSidebar.open && leftSidebar.type === 'compare'
                                        ? { open: false }
                                        : { open: true, type: 'compare' }
                                    )
                                  }
                                >
                                  <span>Compare</span>
                                </BaseRadioButton>
                              </Tooltip>
                            </SwitchHeader>
                          )}

                          {rightSidebar.tab === 'track-changes' && (
                            <TrackChanges
                              changesList={changesList}
                              onAccept={acceptChanges}
                              onReject={rejectChanges}
                              onSaveNewVersion={handleSaveNewVersion}
                              onSave={handleSave}
                              selectedReviewer={selectedReviewer}
                              setSelectedReviewer={setSelectedReviewer}
                              reviewer={contractAgreementByIdQuery?.reviewer}
                              entityType={entityType}
                              fileInfo={editedData?.fileInfo}
                              selectKey={selectKey}
                            />
                          )}
                          {rightSidebar.tab === 'comments' && (
                            <CommentList
                              {...commentHook}
                              latestItem={latestItem}
                              editedData={editedData}
                              modalPortalRef={modalPortalRef}
                              disableComments={disableComments}
                              email={email}
                              editMode={editMode}
                            />
                          )}
                          {rightSidebar.tab === 'clause-history' && (
                            <ClauseHistorySideBar
                              clauseChanges={clauseChanges}
                              processedChangeIds={processedChangeIds}
                              getClauseGroups={getClauseGroups}
                              clauseComments={clauseComments}
                              documentHistory={documentHistory}
                            />
                          )}
                          {rightSidebar.tab === 'document-history' && (
                            <DocumentHistorySideBar
                              documentHistory={documentHistory}
                              editor={editor}
                              isTracking={isTracking}
                              setIsTracking={setIsTracking}
                              onRestoreVersion={handleRestoreVersion}
                              originalPayload={originalPayload}
                              currentPayload={currentPayload}
                              onBack={handleDocumentHistoryBack}
                              onSave={handleSave}
                            />
                          )}
                        </>

                        <Divider />
                        {!isOnlineEditMode && (
                          <RiskSection>
                            <DetectedRisks risks={editedData?.risks || []} editor={editor} />
                          </RiskSection>
                        )}
                      </>
                    ) : (
                      <>
                        {!isOnlineEditMode && (
                          <TrackChanges
                            changesList={changesList}
                            onAccept={acceptChanges}
                            onReject={rejectChanges}
                            onSaveNewVersion={handleSaveNewVersion}
                            onSave={handleSave}
                            selectedReviewer={selectedReviewer}
                            setSelectedReviewer={setSelectedReviewer}
                            reviewer={contractAgreementByIdQuery?.reviewer}
                            fileInfo={editedData?.fileInfo}
                          />
                        )}
                        {isOnlineEditMode && (
                          <CommentList
                            {...commentHook}
                            latestItem={latestItem}
                            editedData={editedData}
                            modalPortalRef={modalPortalRef}
                            disableComments={disableComments}
                            email={email}
                            editMode={editMode}
                          />
                        )}
                        <Divider />
                        {!isOnlineEditMode && (
                          <RiskSection>
                            <DetectedRisks risks={editedData?.risks || []} editor={editor} />
                          </RiskSection>
                        )}
                      </>
                    )}
                  </RightSidebar>
                )}
              </div>
            </Flex>
            {isLoading && <Loading />}
          </>
        )}
      </FullPageModal>
    </>
  );
};

export default InlineEditModal;
