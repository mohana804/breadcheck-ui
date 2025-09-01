import React, { useCallback, useEffect, useState, useMemo, useRef } from 'react';

import { RobotOutlined } from '@ant-design/icons';
import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react';
import { Editor } from '@tiptap/react';
import { Tooltip, Popover, message, Modal, Button, Input, Collapse, Typography } from 'antd';
import { TextSelection } from 'prosemirror-state';
import { createPortal } from 'react-dom';
import styled, { keyframes } from 'styled-components';

import {
  usePostTextSummarizeMutation,
  usePostClauseGenerationObjectMutation
} from '@/redux/actions/clauseGenerationAPI';

import { YjsPluginsExtension } from './extensions/custom-extension/custom-yjs-extension';
import { Match } from './extensions/custom-extension/languagetool-extension';
import { getExtensions } from './extensions/editor-extensions';
import './inline-edit.scss';
import { useToolbarState } from './hooks/useToolbarState';
import { ClauseActionBubble, ClauseHoverBubble } from './right-sidebar/clause-history/ClauseActionBubble';
import { preprocessContent } from './utils/preprocessContent';

const { Panel } = Collapse;
const { Title, Paragraph } = Typography;

const GlobalStyles = styled.div`
  .ProseMirror,
  .tiptap,
  .ant-typography,
  .ant-input,
  .ant-collapse,
  .ant-modal,
  .ant-btn,
  .ant-tooltip-inner,
  .bubble-menu-section-container {
    font-family: 'Reddit Sans', sans-serif !important;
  }
`;

const StyledTooltip = styled(Tooltip)`
  .ant-tooltip-inner {
    background-color: ${({ theme }) => theme.antd.colorBgBase};
    color: ${({ theme }) => theme.colorText};
    font-family: 'Reddit Sans', sans-serif;
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const ContextMenu = styled.div`
  background: white;
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 8px 0;
  z-index: 1000;
  min-width: 180px;
  animation: ${fadeIn} 0.2s ease-out;
  font-family: 'Reddit Sans', sans-serif;
`;

const ContextMenuItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  color: ${(props) => props.theme.antd.colorText};
  transition: background 0.2s ease;
  font-family: 'Reddit Sans', sans-serif;

  &:hover {
    background: ${(props) => props.theme.antd.colorPrimaryBgHover};
  }

  .anticon {
    font-size: 16px;
    color: ${(props) => props.theme.antd.colorPrimary};
  }
`;

const DraftlinesModalContent = styled.div`
  margin-top: 16px;
  padding: 12px;
  border-radius: 4px;
  background-color: ${({ theme }) => theme.antd.colorBgBase};
  color: ${({ theme }) => theme.antd.colorText};
  font-family: 'Reddit Sans', sans-serif;
`;

const SelectedTextContainer = styled.div`
  margin-bottom: 16px;
  padding: 12px;
  background-color: ${({ theme }) => theme.antd.colorBgContainer};
  border: 1px solid ${({ theme }) => theme.antd.colorBorder};
  border-radius: 4px;
  max-height: 100px;
  overflow-y: auto;
  transition: all 0.3s ease;
  font-family: 'Reddit Sans', sans-serif;
`;

const ResultContainer = styled.div`
  margin-top: 16px;
  padding: 12px;
  background-color: ${({ theme }) => theme.antd.colorBgElevated};
  border: 1px dashed ${({ theme }) => theme.antd.colorPrimaryBorder};
  border-radius: 4px;
  max-height: 100px;
  overflow-y: auto;
  transition: all 0.3s ease;
  font-family: 'Reddit Sans', sans-serif;
`;

const FeedbackContainer = styled.div`
  padding: 12px;
  background-color: ${({ theme }) => theme.antd.colorBgBase};
  border-radius: 4px;
  font-family: 'Reddit Sans', sans-serif;
`;

const SuggestionItem = styled.div`
  padding: 8px;
  cursor: pointer;
  border: 2px solid #800080;
  border-radius: 8px;
  background-color: #f3e8ff;
  margin-bottom: 4px;
  transition: all 0.2s ease;
  font-family: 'Reddit Sans', sans-serif;

  &:hover {
    background-color: #e6d9ff;
    box-shadow: 0 2px 4px rgba(128, 0, 128, 0.2);
    transform: translateX(4px);
  }

  &:last-child {
    margin-bottom: 0;
  }
`;

interface DocumentEditorProps {
  content: string;
  editMode?: 'online-edit' | 'normal';
  rightSidebar?: { open: boolean; tab: 'track-changes' | 'comments' | 'clause-history' | 'document-history' | null };
  openRightSidebarTab?: (tab: 'track-changes' | 'comments' | 'clause-history' | 'document-history') => void; //eslint-disable-line
  setEditor?: (editor: Editor | null) => void; //eslint-disable-line
  isTracking?: boolean;
  setIsTracking?: React.Dispatch<React.SetStateAction<boolean>>;
  leftSidebar?: { open: boolean; type?: 'compare' | 'clause' | 'contract' | 'fields' };
  setLeftSidebar?: React.Dispatch<
    React.SetStateAction<{ open: boolean; type?: 'compare' | 'clause' | 'contract' | 'fields' }>
  >;
  externalSearchTerm?: any;
  searchSource?: 'clause' | 'toolbar';
  setSearchTerm?: (fn: (term: string) => void) => void; //eslint-disable-line
  onInsertClause?: (insertFn: (clause: any) => void) => void; //eslint-disable-line
  onInsertContractField?: (insertFn: (field: any) => void) => void; //eslint-disable-line
  onInsertField?: (insertFn: (field: any) => void) => void; //eslint-disable-line
  comments?: any[];
  email?: string;
  changeActions?: {
    accept: (changeIds: any[]) => void; //eslint-disable-line
    reject: (changeIds: any[]) => void; //eslint-disable-line
  };
  clauseChanges?: any[];
  processedChangeIds?: Set<string>;
  clauseComments?: { [ccId: string]: any[] };
  yjs?: {
    yDoc?: any;
    provider?: any;
    plugins?: any;
    collaborative?: boolean;
    documentId?: string;
  };
}

const DocumentEditor: React.FC<DocumentEditorProps> = ({
  content,
  editMode,
  rightSidebar, //eslint-disable-line
  openRightSidebarTab, //eslint-disable-line
  setEditor,
  isTracking,
  setIsTracking,
  leftSidebar,
  setLeftSidebar = () => {}, //eslint-disable-line
  externalSearchTerm,
  searchSource = 'toolbar',
  setSearchTerm: setSearchTermCallback,
  onInsertClause,
  onInsertContractField,
  onInsertField,
  comments = [], //eslint-disable-line
  email,
  changeActions = { accept: () => {}, reject: () => {} },
  clauseChanges,
  processedChangeIds, //eslint-disable-line
  clauseComments,
  yjs
}) => {
  const changeActionsRef = useRef(changeActions);
  const { yDoc, provider, plugins, collaborative } = yjs || {};

  const [match, setMatch] = useState<Match | null>(null); //eslint-disable-line

  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    selectedText: string;
  }>({ visible: false, x: 0, y: 0, selectedText: '' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [summaryModal, setSummaryModal] = useState<{
    visible: boolean;
    content: string;
    isError: boolean;
  }>({ visible: false, content: '', isError: false });
  const [draftlinesModal, setDraftlinesModal] = useState<{
    visible: boolean;
    action: string;
    result: string;
    isError: boolean;
    selectedText: string;
    feedback: string;
    changesSummary: string;
  }>({ visible: false, action: '', result: '', isError: false, selectedText: '', feedback: '', changesSummary: '' });
  const [suggestionsKey, setSuggestionsKey] = useState(0);
  const [hoveredClause, setHoveredClause] = useState<{
    id: string;
    rect: DOMRect;
    mouseX: number;
    mouseY: number;
  } | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const [postTextSummarize, { isLoading: isSummarizing }] = usePostTextSummarizeMutation();
  const [upsertClauseGenOrRev, { isLoading: isGeneratingClause }] = usePostClauseGenerationObjectMutation();

  // const updateMatch = (editor: Editor) => setMatch(editor.extensionStorage.languagetool.match);
  const replacements = useMemo(() => match?.replacements || [], [match]);
  const matchClauseType = (text: string) => {
    const lowerText = text.toLowerCase().trim().replace(/\s+/g, ' ');
    if (/payment\s*term(s)?/.test(lowerText)) {
      return 'Payment terms';
    }
    if (/confidential(ity)?/.test(lowerText)) {
      return 'confidentiality';
    }
    if (/term(s)?\s*and\s*termination/.test(lowerText)) {
      return 'Term and Termination';
    }
    return 'default';
  };
  const matchMessage = useMemo(() => match?.message || 'No Message', [match]);

  // const updateHtml = () => {
  //   if (editor && typeof editor.getHTML === 'function') {
  //     navigator.clipboard.writeText(editor.getHTML());
  //   }
  // };

  const acceptSuggestion = (sug: { value: string }) => {
    editor?.commands.insertContent(sug.value);
  };

  // const proofread = () => editor?.commands.proofread();

  //yjs setup;
  const initialDoc = useMemo(() => {
    if (collaborative && yDoc) {
      return '';
    }
    return content || '';
  }, [collaborative, yDoc, content]);

  const editor = useEditor({
    extensions: [
      ...getExtensions(editMode, email, collaborative, yDoc, provider),
      YjsPluginsExtension.configure({ plugins: plugins })
    ],
    content: preprocessContent(initialDoc),
    editorProps: {
      handleKeyDown: (view, event) => {
        const { state, dispatch } = view;
        const { selection } = state;

        if (event.key.length === 1 && selection instanceof TextSelection && selection.empty && selection.$cursor) {
          const marks = selection.$cursor.marks();

          const isDeleted = marks.some((mark) => mark.type.name === 'tracked_delete');
          const isSearchResult = marks.some(
            (mark) =>
              mark.attrs?.class &&
              (mark.attrs.class.includes('search-result') || mark.attrs.class.includes('search-result-current'))
          );

          if (isDeleted && isSearchResult) {
            event.preventDefault();
            return true;
          }

          const hasInheritedMark = marks.some(
            (mark: { type: { name: string } }) =>
              mark.type.name === 'tracked_insert' || mark.type.name === 'tracked_delete' || mark.type.name === 'comment'
          );

          if (hasInheritedMark && !isTracking) {
            const tr = state.tr;

            marks.forEach((mark) => {
              if (
                mark.type.name === 'tracked_insert' ||
                mark.type.name === 'tracked_delete' ||
                mark.type.name === 'comment'
              ) {
                tr.removeStoredMark(mark.type);
              }
            });

            dispatch(tr);
          }
        }

        if ((event.key === 'Delete' || event.key === 'Backspace') && view.state.selection.empty) {
          const { $from } = view.state.selection;
          const parent = $from.node($from.depth);

          if (parent.type.name === 'paragraph' && parent.childCount === 0) {
            const pos = $from.before($from.depth);
            const tr = view.state.tr.delete(pos, pos + parent.nodeSize);
            tr.setMeta('skip-trailing-break', true);
            tr.setMeta('track-changes-status', 'disabled');

            view.dispatch(tr);
            event.preventDefault();
            return true;
          }
        }
        return false;
      }
    }
  });

  //toolbar
  const toolbarState = useToolbarState(editor, isTracking ?? false, setIsTracking ?? (() => {}));

  useEffect(() => {
    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault();
      if (!editor) return;

      const { from, to } = editor.state.selection;
      if (from !== to) {
        const selectedText = editor.state.doc.textBetween(from, to, ' ').replace(/\u00A0/g, ' ');
        setContextMenu({
          visible: true,
          x: event.clientX,
          y: event.clientY,
          selectedText
        });
      } else {
        setContextMenu({ visible: false, x: 0, y: 0, selectedText: '' });
      }
    };

    const handleClick = () => {
      setContextMenu({ visible: false, x: 0, y: 0, selectedText: '' });
    };

    const editorElement = editorRef.current;
    if (editorElement) {
      editorElement.addEventListener('contextmenu', handleContextMenu);
      document.addEventListener('click', handleClick);
    }

    return () => {
      if (editorElement) {
        editorElement.removeEventListener('contextmenu', handleContextMenu);
        document.removeEventListener('click', handleClick);
      }
    };
  }, [editor]);

  useEffect(() => {
    if (setSearchTermCallback) setSearchTermCallback(toolbarState.setSearchTerm);
  }, [setSearchTermCallback, toolbarState.setSearchTerm]);

  useEffect(() => {
    if (externalSearchTerm !== undefined) {
      toolbarState.setSearchTerm(externalSearchTerm?.clauseText);
    }
  }, [externalSearchTerm, toolbarState.setSearchTerm, toolbarState]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!editor || !editor.isEditable) return;
    const proseMirrorEl = document.querySelector('.ProseMirror');
    if (!proseMirrorEl) return;

    import('@saplingai/sapling-js/observer').then(({ Sapling }) => {
      try {
        Sapling.init({
          key: 'INC29APC9T6INADIZ0GNYAQRM09843H1',
          endpointHostname: 'https://api.sapling.ai',
          editPathname: '/api/v1/edits',
          statusBadge: true,
          mode: 'dev'
        });
        Sapling.observe(proseMirrorEl as HTMLElement);
      } catch (error) {
        console.log('Sapling init/observe error:', error);
      }
    });
  }, [editor]);

  const handleSummarize = async () => {
    if (isProcessing || isSummarizing) return;
    setIsProcessing(true);
    try {
      if (!contextMenu.selectedText) {
        throw new Error('No text selected for summarization');
      }
      const response = await postTextSummarize({ content: contextMenu.selectedText }).unwrap();
      const summary = response?.summary || '[Summary not available]';
      setSummaryModal({ visible: true, content: summary, isError: false });
      message.success('Text summarized successfully');
    } catch (error: any) {
      console.error('Summarization failed:', error);
      const errorMessage =
        error?.data?.message ||
        error?.data?.detail ||
        'Failed to summarize text. Please check the server configuration.';
      setSummaryModal({ visible: true, content: errorMessage, isError: true });
      message.error(errorMessage);
    } finally {
      setIsProcessing(false);
      setContextMenu({ visible: false, x: 0, y: 0, selectedText: '' });
    }
  };

  const handleCopySummary = () => {
    if (summaryModal.content) {
      navigator.clipboard.writeText(summaryModal.content);
      message.success('Summary copied to clipboard');
    }
  };

  const handleDraftlines = () => {
    if (isProcessing || isGeneratingClause) return;
    setIsProcessing(true);
    try {
      if (!contextMenu.selectedText) {
        throw new Error('No text selected for draftlines');
      }
      setDraftlinesModal({
        visible: true,
        action: '',
        result: '',
        isError: false,
        selectedText: contextMenu.selectedText,
        feedback: '',
        changesSummary: ''
      });
    } catch (error: any) {
      console.error('Draftlines failed:', error);
      setDraftlinesModal({
        visible: true,
        action: '',
        result: error.message,
        isError: true,
        selectedText: contextMenu.selectedText,
        feedback: '',
        changesSummary: ''
      });
      message.error('Failed to initialize draftlines');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmitDraftlines = async () => {
    if (isProcessing || isGeneratingClause) return;
    setIsProcessing(true);

    console.log('handleSubmitDraftlines called with:', {
      selectedText: draftlinesModal.selectedText,
      action: draftlinesModal.action
    });

    try {
      const isActionEmpty = !draftlinesModal.action || draftlinesModal.action.trim() === '';

      const basePayload = {
        clauseAppliedTo: '',
        category: '',
        subCategory: '',
        clauseName: '',
        additionalContext: draftlinesModal.selectedText
      };

      const payload = isActionEmpty ? basePayload : { ...basePayload, clauseText: draftlinesModal.action };

      console.log(
        'Sending API request with payload:',
        payload,
        'to path:',
        isActionEmpty ? 'clauses' : 'clauses/revisions'
      );

      const response = await upsertClauseGenOrRev({
        pathName: isActionEmpty ? 'clauses' : 'clauses/revisions',
        requestBody: payload
      }).unwrap();

      console.log('API response:', response);

      const draftResult = isActionEmpty
        ? response?.suggestedText || 'No suggestion available'
        : response?.revisedClause || 'No revision available';

      setDraftlinesModal((prev) => ({
        ...prev,
        result: draftResult,
        isError: false,
        feedback: response?.feedback || 'No feedback provided',
        changesSummary: response?.changesSummary || 'No changes summary provided'
      }));
      message.success('Draftlines generated successfully');
    } catch (error: any) {
      console.error('Draftlines generation failed:', error);
      const errorMessage = error?.data?.detail?.[0]?.msg || error?.error || 'Failed to generate or revise clause';
      setDraftlinesModal((prev) => ({
        ...prev,
        result: errorMessage,
        isError: true,
        feedback: '',
        changesSummary: ''
      }));
      message.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleInsertResult = () => {
    if (!draftlinesModal.result || draftlinesModal.isError) return;
    editor?.commands.insertContent(`<p>${draftlinesModal.result}</p>`);
    setDraftlinesModal({
      visible: false,
      action: '',
      result: '',
      isError: false,
      selectedText: '',
      feedback: '',
      changesSummary: ''
    });
  };

  const suggestions =
    matchClauseType(draftlinesModal.selectedText) === 'Payment terms'
      ? [
          'Clarify the payment terms by changing 75 days net to 35 days net',
          'Add a clause for confidentiality obligation',
          'Specify the expense require prior written approval from Infinera'
        ]
      : matchClauseType(draftlinesModal.selectedText) === 'confidentiality'
        ? [
            'Change the confidentiality period from (5) years to three (3) years',
            'Add a mutual confidentiality clause for both parties',
            'Specify exceptions for disclosure, such as legal requirements'
          ]
        : matchClauseType(draftlinesModal.selectedText) === 'Term and Termination'
          ? [
              'Extend the duration for (3) years',
              'Add a clause for automatic renewal unless terminated',
              'Specify grounds for termination for convenience to include for cause'
            ]
          : [
              'Revise clause for clarity',
              'Include confidentiality agreement',
              'Modify payment terms',
              'Add dispute resolution clause'
            ];

  useEffect(() => {
    setSuggestionsKey((prev) => prev + 1);
  }, [draftlinesModal.selectedText]);

  const handleSuggestionClick = (suggestion: string) => {
    setDraftlinesModal((prev) => ({ ...prev, action: suggestion }));
  };

  useEffect(() => {
    if (editor && setEditor) {
      setEditor(editor);
    }
  }, [editor, setEditor]);

  useEffect(() => {
    if (rightSidebar && rightSidebar.open === false) {
      setHoveredClause(null);
    }
  }, [rightSidebar, rightSidebar?.open]);

  // useEffect(() => {
  //   if (editor && content) {
  //     try {
  //       editor.commands.setContent(content);
  //       setTimeout(() => {
  //         editor.commands.proofread();
  //         setTimeout(() => updateMatch(editor), 500);
  //       }, 100);
  //     } catch (error) {
  //       console.log('Error setting content: ', error);
  //     }
  //   }
  // }, [editor, content]);

  useEffect(() => {
    changeActionsRef.current = changeActions;
  }, [changeActions]);

  useEffect(() => {
    if (searchSource === 'clause') {
      document.body.classList.add('clause-search');
    } else {
      document.body.classList.remove('clause-search');
    }
  }, [searchSource]);

  const insertClauseAtCursor = useCallback(
    (clause: { id: string | number; clauseName: string; clauseText: string }) => {
      if (!editor) return;
      const { state } = editor;
      const { selection } = state;
      const { $from } = selection;

      let insertPos;
      if ($from.depth >= 1) {
        insertPos = $from.after(1);
      } else {
        insertPos = $from.pos;
      }

      const { view } = editor;
      const contentNode = state.schema.nodes.customContentControl.create(
        {
          class: `docx-cc_${clause.id}`
        },
        [
          state.schema.nodes.paragraph.create({}, [
            state.schema.text(`${clause.clauseName} :`, [state.schema.marks.bold.create()]),
            state.schema.text(` ${clause.clauseText}`)
          ])
        ]
      );

      const tr = state.tr.insert(insertPos, contentNode);
      view.dispatch(tr);
    },
    [editor]
  );

  const insertContractFieldAtCursor = useCallback(
    (field: { name: string; label: string; value: string; type: string }) => {
      if (!editor) return;
      const textToInsert = field.value && field.value.trim() !== '' ? field.value : '[empty]';
      editor
        .chain()
        .focus()
        .insertContent([
          {
            type: 'text',
            text: textToInsert,
            marks: [
              {
                type: 'textStyle',
                attrs: {
                  class: `contract-field-insert-${field.name}`
                }
              }
            ]
          },
          { type: 'text', text: ' ' }
        ])
        .run();
    },
    [editor]
  );

  const insertFieldAtCursor = useCallback(
    (field: { name: string; label: string; value: string; type: string }) => {
      if (!editor) return;
      const parts = field.value.split('.');
      let display = '';
      if (parts.length > 1) {
        display = `<<${parts[parts.length - 2]}:${parts[parts.length - 1]}>>`;
      } else {
        display = `<<${parts[0]}>>`;
      }
      editor.chain().focus().insertContent(display).run();
    },
    [editor]
  );

  useEffect(() => {
    if (onInsertClause) {
      onInsertClause(insertClauseAtCursor);
    }
  }, [onInsertClause, insertClauseAtCursor]);

  useEffect(() => {
    if (onInsertContractField) {
      onInsertContractField(insertContractFieldAtCursor);
    }
  }, [onInsertContractField, insertContractFieldAtCursor]);

  useEffect(() => {
    if (onInsertField) {
      onInsertField(insertFieldAtCursor);
    }
  }, [onInsertField, insertFieldAtCursor]);

  //clause hover bubble

  useEffect(() => {
    if (!editor) return;

    let rafId: number;
    let currentClauseId: string | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      if (!rightSidebar || rightSidebar.open !== true) {
        setHoveredClause(null);
        return;
      }

      cancelAnimationFrame(rafId);

      rafId = requestAnimationFrame(() => {
        const target = e.target as HTMLElement;
        const clauseDiv = target.closest('div[class^="docx-cc_"]') as HTMLElement;
        const isInBubble = target.closest('.your-bubble-class');
        if (clauseDiv) {
          const match = clauseDiv.className.match(/docx-cc_([a-f0-9-]+)/);
          const clauseId = match?.[1];

          if (clauseId && clauseId !== currentClauseId) {
            currentClauseId = clauseId;
            const rect = clauseDiv.getBoundingClientRect();
            setHoveredClause({
              id: clauseId,
              rect,
              mouseX: 0,
              mouseY: 0
            });
          }
        } else if (!isInBubble && currentClauseId) {
          currentClauseId = null;
          setHoveredClause(null);
        }
      });
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [editor, rightSidebar]);

  const showSuggestions = editor && match && replacements.length > 0;
  const suggestionBubble =
    showSuggestions && editor ? (
      <BubbleMenu
        editor={editor}
        tippyOptions={{ duration: 150, placement: 'bottom' }}
        //eslint-disable-next-line
        shouldShow={({ editor, view, state, oldState }) => {
          if (!match || !replacements.length) return false;

          const { from, to } = state.selection;
          const matchRange = editor.extensionStorage.languagetool.matchRange;

          if (!matchRange) return false;

          return (
            (from >= matchRange.from && from <= matchRange.to) ||
            (to >= matchRange.from && to <= matchRange.to) ||
            (from <= matchRange.from && to >= matchRange.to)
          );
        }}
      >
        <section className="bubble-menu-section-container">
          <section className="message-section">{matchMessage}</section>
          <section className="suggestions-section">
            {replacements.map((replacement, i) => (
              <article
                key={i + replacement.value}
                className="suggestion"
                onClick={() => acceptSuggestion(replacement)}
                style={{
                  cursor: 'pointer',
                  padding: 4,
                  margin: 2,
                  borderRadius: 4,
                  background: '#f5f5f5',
                  display: 'inline-block'
                }}
              >
                {replacement.value}
              </article>
            ))}
          </section>
        </section>
      </BubbleMenu>
    ) : null;

  return (
    <GlobalStyles>
      <div
        className={`editor ${leftSidebar?.open ? 'comparing-mode' : ''}${
          editMode === 'online-edit' ? ' online-edit-mode' : ''
        }`}
        ref={editorRef}
      >
        {suggestionBubble}

        {hoveredClause &&
          rightSidebar &&
          rightSidebar.open === true &&
          createPortal(
            <div
              style={{
                position: 'fixed',
                top: hoveredClause.rect.top + hoveredClause.rect.height / 2,
                left: hoveredClause.rect.right + 10,
                transform: 'translateY(-50%)',
                zIndex: 10000,
                pointerEvents: 'none'
              }}
            >
              <ClauseHoverBubble
                clauseId={hoveredClause.id}
                clauseChanges={clauseChanges || []}
                clauseComments={clauseComments}
              />
            </div>,
            document.body
          )}

        {editor && isTracking && changeActions && (
          <ClauseActionBubble
            editor={editor}
            acceptChanges={changeActions.accept}
            rejectChanges={changeActions.reject}
          />
        )}
        <EditorContent editor={editor} />
        {contextMenu.visible && (
          <Popover
            open={contextMenu.visible}
            content={
              <ContextMenu>
                <StyledTooltip title="Generate a concise summary using AI">
                  <ContextMenuItem onClick={handleSummarize}>
                    <RobotOutlined />
                    {isSummarizing ? 'Summarizing...' : 'Summarize'}
                  </ContextMenuItem>
                </StyledTooltip>
                <StyledTooltip title="Create draft content based on the selection using AI">
                  <ContextMenuItem onClick={handleDraftlines}>
                    <RobotOutlined />
                    {isProcessing || isGeneratingClause ? 'Generating...' : 'Draftlines'}
                  </ContextMenuItem>
                </StyledTooltip>
                {/* <StyledTooltip title="Get AI-powered assistance for the selected text">
                <ContextMenuItem onClick={() => {}}>
                  <RobotOutlined />
                  Assist Me
                </ContextMenuItem>
              </StyledTooltip> */}
              </ContextMenu>
            }
            placement="right"
            trigger="click"
            overlayStyle={{ position: 'fixed', left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          >
            <div />
          </Popover>
        )}
        <Modal
          title={summaryModal.isError ? 'Summarization Error' : 'Summary'}
          open={summaryModal.visible}
          onCancel={() => setSummaryModal({ visible: false, content: '', isError: false })}
          footer={[
            <Button key="copy" onClick={handleCopySummary} disabled={summaryModal.isError || !summaryModal.content}>
              Copy
            </Button>,
            <Button
              key="insert"
              type="primary"
              onClick={() => {
                if (!summaryModal.isError) {
                  editor?.commands.insertContent(`<p>Summary: ${summaryModal.content}</p>`);
                  setSummaryModal({ visible: false, content: '', isError: false });
                }
              }}
              disabled={summaryModal.isError || !summaryModal.content}
            >
              Insert into Editor
            </Button>,
            <Button key="close" onClick={() => setSummaryModal({ visible: false, content: '', isError: false })}>
              Close
            </Button>
          ]}
        >
          <DraftlinesModalContent>{summaryModal.content || 'No content available'}</DraftlinesModalContent>
        </Modal>
        <Modal
          title={draftlinesModal.isError ? 'Draftlines Error' : 'Draftlines'}
          open={draftlinesModal.visible}
          onCancel={() =>
            setDraftlinesModal({
              visible: false,
              action: '',
              result: '',
              isError: false,
              selectedText: '',
              feedback: '',
              changesSummary: ''
            })
          }
          footer={[
            <Button
              key="submit"
              type="primary"
              onClick={handleSubmitDraftlines}
              disabled={isProcessing || isGeneratingClause || !draftlinesModal.selectedText}
              loading={isProcessing || isGeneratingClause}
            >
              Submit
            </Button>,
            <Button
              key="insert"
              type="primary"
              onClick={handleInsertResult}
              disabled={!draftlinesModal.result || draftlinesModal.isError}
            >
              Insert into Editor
            </Button>,
            <Button
              key="close"
              onClick={() =>
                setDraftlinesModal({
                  visible: false,
                  action: '',
                  result: '',
                  isError: false,
                  selectedText: '',
                  feedback: '',
                  changesSummary: ''
                })
              }
            >
              Close
            </Button>
          ]}
        >
          <DraftlinesModalContent>
            <Title level={5}>Selected Text</Title>
            <SelectedTextContainer>
              <Paragraph>{draftlinesModal.selectedText || 'No text selected'}</Paragraph>
            </SelectedTextContainer>

            <Title level={5}>Draft Action</Title>
            <Input
              placeholder="e.g., Add termination for convenience"
              value={draftlinesModal.action}
              onChange={(e) => setDraftlinesModal((prev) => ({ ...prev, action: e.target.value }))}
              style={{ marginBottom: '16px' }}
            />

            <Collapse defaultActiveKey={['1']} style={{ marginBottom: '16px' }} key={suggestionsKey}>
              <Panel header="Suggested Actions" key="1">
                {suggestions.map((suggestion, index) => (
                  <SuggestionItem key={index} onClick={() => handleSuggestionClick(suggestion)}>
                    {suggestion}
                  </SuggestionItem>
                ))}
              </Panel>
            </Collapse>

            <Title level={5}>AI Result</Title>
            <ResultContainer>
              <Paragraph>{draftlinesModal.result || 'No result yet'}</Paragraph>
            </ResultContainer>

            <Collapse defaultActiveKey={[]} style={{ marginTop: '16px' }}>
              <Panel header="Feedback & Changes" key="1">
                <FeedbackContainer>
                  <Title level={5}>Feedback</Title>
                  <Paragraph>{draftlinesModal.feedback || 'No feedback provided'}</Paragraph>
                  <Title level={5}>Changes Summary</Title>
                  <Paragraph>{draftlinesModal.changesSummary || 'No changes summary provided'}</Paragraph>
                </FeedbackContainer>
              </Panel>
            </Collapse>
          </DraftlinesModalContent>
        </Modal>
      </div>
    </GlobalStyles>
  );
};

export default DocumentEditor;
