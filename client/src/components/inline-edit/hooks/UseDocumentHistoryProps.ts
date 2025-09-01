import { useEffect, useState, useRef } from 'react';

import { v4 as uuidv4 } from 'uuid';

import { processHtmlForSave } from '@/utils/htmlUtils';

export const useDocumentHistory = ({
  content,
  editor,
  clauseChanges,
  clauseComments,
  documentId,
  rightSidebarTab
}: {
  content: string;
  editor: any;
  clauseChanges: any[];
  clauseComments: { [ccId: string]: any };
  documentId?: string;
  rightSidebarTab?: 'track-changes' | 'comments' | 'clause-history' | 'document-history' | string | null;
}) => {
  const [originalPayload, setOriginalPayload] = useState<any>(null);
  const [currentPayload, setCurrentPayload] = useState<any>(null);
  const originalInitialized = useRef(false);
  const currentInitialized = useRef(false);

  const buildDocumentHistoryPayload = async (htmlContent: string) => {
    const clauses: Array<{
      id: string;
      type: string | null;
      comment: string | null;
      editTimestamp: number | string;
    }> = [];
    const allCcIds: string[] = [];
    clauseChanges.forEach((change) => {
      if (change.ccId && !allCcIds.includes(change.ccId)) {
        allCcIds.push(change.ccId);
      }
    });
    Object.keys(clauseComments).forEach((ccId) => {
      if (!allCcIds.includes(ccId)) {
        allCcIds.push(ccId);
      }
    });
    const groupedChanges: { [ccId: string]: any[] } = {};
    clauseChanges.forEach((change) => {
      if (change.ccId) {
        if (!groupedChanges[change.ccId]) groupedChanges[change.ccId] = [];
        groupedChanges[change.ccId].push(change);
      }
    });
    allCcIds.forEach((ccId) => {
      const changes = (groupedChanges[ccId] || []).map((c) => ({
        id: c.id,
        ccId: c.ccId,
        processedAt: c.processedAt,
        processedBy: c.processedBy,
        status: c.status,
        text: c.text,
        createdAt: c.status === 'pending' ? c.dataTracked?.createdAt : c.createdAt
      }));
      const commentsForCcId = clauseComments[ccId] || [];
      const formattedComments = commentsForCcId.map((comment: any) => ({
        author: comment.author,
        ccId: comment.ccId,
        content: comment.content,
        createdAt:
          comment.createdAt instanceof Date
            ? comment.createdAt.getTime()
            : typeof comment.createdAt === 'string'
              ? new Date(comment.createdAt).getTime()
              : Date.now(),
        id: comment.id
      }));
      clauses.push({
        id: ccId,
        type: changes.length > 0 ? JSON.stringify(changes) : null,
        comment: formattedComments.length > 0 ? JSON.stringify(formattedComments) : null,
        editTimestamp: new Date().getTime().toString()
      });
    });

    if (clauses.length === 0) {
      clauses.push({
        id: uuidv4(),
        type: null,
        comment: null,
        editTimestamp: new Date().getTime().toString()
      });
    }

    return {
      documentId,
      htmlText: htmlContent,
      clauses
    };
  };

  useEffect(() => {
    if (!originalInitialized.current && content && editor) {
      (async () => {
        const originalHtml = await processHtmlForSave(content);
        setOriginalPayload(await buildDocumentHistoryPayload(originalHtml));
        originalInitialized.current = true;
      })();
    }
    // eslint-disable-next-line
  }, [content, editor]);

  useEffect(() => {
    if (rightSidebarTab === 'document-history' && editor && !currentInitialized.current) {
      (async () => {
        const currentHtml = await processHtmlForSave(editor.getHTML());
        setCurrentPayload(await buildDocumentHistoryPayload(currentHtml));
        currentInitialized.current = true;
      })();
    }
    if (rightSidebarTab !== 'document-history') {
      currentInitialized.current = false;
    }
    // eslint-disable-next-line
  }, [rightSidebarTab, editor, clauseChanges, clauseComments, documentId]);

  return { originalPayload, currentPayload };
};
