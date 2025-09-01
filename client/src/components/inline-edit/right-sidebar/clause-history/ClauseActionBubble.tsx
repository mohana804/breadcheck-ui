import React from 'react';

import { BubbleMenu, Editor } from '@tiptap/react';
import { Typography } from 'antd';
import styled from 'styled-components';

const { Text } = Typography;

export const ClauseHoverBubble = ({
  clauseId,
  clauseChanges,
  clauseComments
}: {
  clauseId: string;
  clauseChanges: any[];
  clauseComments?: { [ccId: string]: any[] };
}) => {
  const changes = clauseChanges.filter((c) => c.ccId === clauseId);
  const comments = clauseComments?.[clauseId] || [];

  const getClauseName = (ccId: string): string => {
    if (!ccId) return 'Unknown';
    const clauseDiv = document.querySelector(`.docx-cc_${ccId}`);
    if (clauseDiv) {
      const strong = clauseDiv.querySelector('strong');
      if (strong && strong.textContent) {
        return strong.textContent.trim().replace(/^[\s:.\-_\d]+|[\s:.\-_\d]+$/g, '');
      }
    }
    return `Clause ${ccId.replace(/^"+|"+$/g, '')}`;
  };

  return (
    <div
      style={{
        minWidth: 280,
        maxWidth: 350,
        background: '#fff',
        borderRadius: 8,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        padding: 12,
        fontFamily: "'Reddit Sans', sans-serif"
      }}
    >
      <div style={{ marginBottom: 8, borderBottom: '1px solid #f0f0f0', paddingBottom: 6 }}>
        <Text strong style={{ fontSize: 14, color: '#1890ff' }}>
          📝 {getClauseName(clauseId)}
        </Text>
      </div>

      {changes.length > 0 ? (
        <div>
          {changes.slice(0, 3).map((change, index) => (
            <div
              key={change.id}
              style={{
                marginBottom: index === changes.length - 1 ? 0 : 8,
                padding: 8,
                background: '#fafafa',
                borderRadius: 4,
                borderLeft: `3px solid ${
                  change.status === 'accepted' ? '#52c41a' : change.status === 'rejected' ? '#ff4d4f' : '#faad14'
                }`
              }}
            >
              <div style={{ marginBottom: 4 }}>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 'bold',
                    color:
                      change.status === 'accepted' ? '#52c41a' : change.status === 'rejected' ? '#ff4d4f' : '#faad14'
                  }}
                >
                  {change.status === 'accepted'
                    ? '✓ Accepted'
                    : change.status === 'rejected'
                      ? '✗ Rejected'
                      : '📝 Pending'}
                  {change.processedBy && <> by {change.processedBy}</>}
                </span>
              </div>
              {change.processedAt && (
                <div style={{ marginBottom: 4 }}>
                  <Text type="secondary" style={{ fontSize: 10 }}>
                    {new Date(change.processedAt).toLocaleString()}
                  </Text>
                </div>
              )}
            </div>
          ))}

          {changes.length > 3 && (
            <div style={{ textAlign: 'center', marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 10 }}>
                +{changes.length - 3} more changes...
              </Text>
            </div>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 16 }}>
          <Text type="secondary" style={{ fontSize: 11 }}>
            No changes for this clause
          </Text>
        </div>
      )}
      {comments.length > 0 && (
        <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #f0f0f0' }}>
          <Text type="secondary" style={{ fontSize: 10 }}>
            💬 {comments.length} comment{comments.length > 1 ? 's' : ''}
          </Text>
          <div style={{ marginTop: 4 }}>
            {comments.map((c, idx) => (
              <div key={c.id || idx} style={{ fontSize: 10, color: '#888', marginBottom: 2 }}>
                <span style={{ fontWeight: 500 }}>{c.author}</span>
                {c.createdAt && (
                  <span style={{ marginLeft: 6 }}>
                    {typeof c.createdAt === 'string'
                      ? new Date(c.createdAt).toLocaleString()
                      : c.createdAt.toLocaleString()}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const BubbleContainer = styled.div`
  display: flex;
  gap: 4px;
  background: white;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  padding: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
`;

const ActionButton = styled.button<{ type: 'accept' | 'reject' }>`
  min-width: 50px;
  height: 28px;
  border: none;
  background: ${(props) => (props.type === 'accept' ? '#52c41a' : '#ff4d4f')};
  color: white;
  cursor: pointer;
  border-radius: 4px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  transition: all 0.2s ease;
  font-family: 'Reddit Sans', sans-serif;
  padding: 0 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  &:hover {
    transform: scale(1.1);
  }
  &:active {
    transform: scale(0.95);
  }
`;

interface ClauseActionBubbleProps {
  editor: Editor;
  acceptChanges: (changeIds: string[]) => void; //eslint-disable-line
  rejectChanges: (changeIds: string[]) => void; //eslint-disable-line
}

export const ClauseActionBubble: React.FC<ClauseActionBubbleProps> = ({ editor, acceptChanges, rejectChanges }) => {
  const shouldShow = () => {
    const { $from } = editor.state.selection;
    for (let d = $from.depth; d > 0; d--) {
      const node = $from.node(d);
      if (node.attrs.class && typeof node.attrs.class === 'string' && node.attrs.class.startsWith('docx-cc_')) {
        const pos = $from.before(d);
        const domElement = editor.view.nodeDOM(pos) as HTMLElement;
        if (domElement && domElement.classList.contains('docx-cc-selected')) {
          const hasTrackedChanges = domElement.querySelector('ins[data-tracked], del[data-tracked]');
          return !!hasTrackedChanges;
        }
      }
    }
    return false;
  };

  const getTrackedChangesInCurrentClause = () => {
    const { $from } = editor.state.selection;
    const changes: Array<{ id: string; type: 'insert' | 'delete' }> = [];
    for (let d = $from.depth; d > 0; d--) {
      const node = $from.node(d);
      if (node.attrs.class && typeof node.attrs.class === 'string' && node.attrs.class.startsWith('docx-cc_')) {
        const pos = $from.before(d);
        const domElement = editor.view.nodeDOM(pos) as HTMLElement;
        if (domElement && domElement.classList.contains('docx-cc-selected')) {
          const insElements = domElement.querySelectorAll('ins[data-tracked]');
          const delElements = domElement.querySelectorAll('del[data-tracked]');
          insElements.forEach((el) => {
            const trackedData = el.getAttribute('data-tracked');
            if (trackedData) {
              try {
                const parsed = JSON.parse(trackedData);
                changes.push({ id: parsed.id, type: 'insert' });
              } catch (e) {
                console.log('Failed to parse tracked data:', e);
              }
            }
          });
          delElements.forEach((el) => {
            const trackedData = el.getAttribute('data-tracked');
            if (trackedData) {
              try {
                const parsed = JSON.parse(trackedData);
                changes.push({ id: parsed.id, type: 'delete' });
              } catch (e) {
                console.log('Failed to parse tracked data:', e);
              }
            }
          });
        }
        break;
      }
    }
    return changes;
  };

  const getClauseRect = (): DOMRect => {
    const { $from } = editor.state.selection;
    for (let d = $from.depth; d > 0; d--) {
      const node = $from.node(d);
      if (node.attrs.class && typeof node.attrs.class === 'string' && node.attrs.class.startsWith('docx-cc_')) {
        const pos = $from.before(d);
        const domElement = editor.view.nodeDOM(pos) as HTMLElement;
        if (domElement && domElement.classList.contains('docx-cc-selected')) {
          return domElement.getBoundingClientRect();
        }
      }
    }
    return new DOMRect(0, 0, 0, 0);
  };

  const handleAcceptAll = () => {
    const changes = getTrackedChangesInCurrentClause();
    const changeIds = changes.map((change) => change.id);
    if (changeIds.length > 0) {
      acceptChanges(changeIds);
    }
  };

  const handleRejectAll = () => {
    const changes = getTrackedChangesInCurrentClause();
    const changeIds = changes.map((change) => change.id);
    if (changeIds.length > 0) {
      rejectChanges(changeIds);
    }
  };

  return (
    <BubbleMenu
      editor={editor}
      shouldShow={shouldShow}
      tippyOptions={{
        duration: 100,
        placement: 'top',
        offset: [0, 8],
        getReferenceClientRect: getClauseRect
      }}
    >
      <BubbleContainer>
        <ActionButton type="accept" onClick={handleAcceptAll} title="Accept all changes in this clause">
          ✓ Accept
        </ActionButton>
        <ActionButton type="reject" onClick={handleRejectAll} title="Reject all changes in this clause">
          ✗ Reject
        </ActionButton>
      </BubbleContainer>
    </BubbleMenu>
  );
};
