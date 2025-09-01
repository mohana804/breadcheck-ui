import React, { useState } from 'react';

import { Typography, Tag, Collapse } from 'antd';
import styled from 'styled-components';

import { convertDateToReadableFormatWithTime } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';

import { Comment } from '../../hooks/useComment';

const { Title, Text } = Typography;
const { Panel } = Collapse;

const SidebarContainer = styled.div`
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f7f9fb;
`;

const HeaderSection = styled.div`
  padding: 16px 18px 8px 18px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
`;

const StyledTitle = styled(Title)`
  &.ant-typography {
    margin: 0 0 6px 0;
    font-size: 17px;
    color: #222;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
`;

const ContentSection = styled.div`
  flex: 1;
  overflow: auto;
  padding: 12px 10px 10px 10px;
  background: #f7f9fb;
`;

const ChangeBox = styled.div<{ processed: boolean }>`
  margin-bottom: 14px;
  padding: 13px 16px;
  background: ${({ processed }) => (processed ? '#eaffea' : '#f0f6ff')};
  border-radius: 8px;
  border: 1px solid ${({ processed }) => (processed ? '#b7eb8f' : '#adc6ff')};
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.03);
  color: #222;
  font-size: 14px;
  transition: box-shadow 0.2s;
  &:hover {
    box-shadow: 0 2px 8px rgba(24, 144, 255, 0.08);
    border-color: #1890ff;
  }
`;

const CommentAuthor = styled(Text)`
  font-weight: 500;
  color: #1677ff;
  font-size: 12px;
`;

const CommentContent = styled(Text)`
  font-size: 12px;
  margin-top: 2px;
  display: block;
  color: #444;
`;

const CommentTime = styled(Text)`
  font-size: 11px;
  color: #aaa;
`;

const StyledPanel = styled(Panel)`
  &.ant-collapse-item {
    padding: 10px 10px 32px;
    background: #fff;
    border-radius: 10px;
    margin-bottom: 10px;
    border: 1px solid #f0f0f0;
    box-shadow: 0 1px 6px rgba(0, 0, 0, 0.04);
  }
`;

const PanelHeader = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #222;
  letter-spacing: 0.2px;
  line-height: 1.2;
`;

const CommentInfoRow = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  font-size: 13px;
  color: #222;
`;

const CommentPanelTitle = styled.div`
  font-weight: 600;
  color: #1976d2;
  background: linear-gradient(90deg, #e3f2fd 0%, #fff 100%);
  padding: 6px 12px;
  border-radius: 6px;
  margin-bottom: 4px;
  box-shadow: 0 1px 4px rgba(25, 118, 210, 0.07);
  letter-spacing: 0.5px;
  display: inline-block;
`;

interface ClauseHistorySideBarProps {
  clauseChanges: any[];
  processedChangeIds?: Set<string>;
  getClauseGroups?: () => { [ccId: string]: any[] };
  clauseComments?: { [ccId: string]: Comment[] };
  documentHistory?: any[];
}

const ClauseHistorySideBar: React.FC<ClauseHistorySideBarProps> = ({
  clauseChanges,
  processedChangeIds = new Set(),
  clauseComments = {},
  documentHistory = []
}) => {
  const [expandedTextIds, setExpandedTextIds] = useState<Set<string>>(new Set());

  const clauseChangeIds = new Set(clauseChanges.map((change) => change.id));

  const safeFormatDate = (date: any) => {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
      return convertDateToReadableFormatWithTime(new Date());
    }
    return convertDateToReadableFormatWithTime(date);
  };

  const cleanCommentContent = (content: string): string => {
    if (!content) return '';
    const mentionPattern = /@\[([^\]]+)\](?:\([^)]+\))?/g;
    const cleanedContent = content.replace(mentionPattern, (match, displayText) => {
      return `@${displayText}`;
    });
    return cleanedContent;
  };

  const getStatusTag = (changeId: string) => {
    if (processedChangeIds.has(changeId)) {
      return <Tag color="green">✓ Processed</Tag>;
    }
    return <Tag color="blue">📝 Pending</Tag>;
  };

  const isProcessed = (changeId: string) => {
    return processedChangeIds.has(changeId);
  };

  const getDisplayAuthor = (change: any) => {
    if (change.processedBy) {
      return change.processedBy;
    }
    if (change.dataTracked?.authorID) {
      const authorId = change.dataTracked.authorID;
      const parts = authorId.split(':');
      return parts.length > 1 ? parts.slice(1).join(':') : authorId;
    }
    if (isProcessed(change.id)) {
      const currentEmail = getLocalStorage('email');
      return currentEmail || 'Unknown Reviewer';
    }
    if (typeof change.dataFirstEditor === 'string') {
      return change.dataFirstEditor.replace(/^(online:|normal:)/, '');
    }
    return 'Unknown Author';
  };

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

  // Group documentHistory by each save (each group is a panel, newest first)
  const groups: {
    displayDate: string;
    clauses: {
      ccId: string;
      changes: any[];
      comments: any[];
    }[];
  }[] = [];

  documentHistory.forEach((historyItem) => {
    const clausesArr: any[] = historyItem?.clauses || [];
    let displayDate = '';
    if (historyItem.editTimestamp) {
      displayDate = safeFormatDate(new Date(historyItem.editTimestamp));
    } else if (clausesArr.length > 0) {
      let maxCreatedAt = 0;
      clausesArr.forEach((clause) => {
        let changes: any[] = [];
        try {
          changes = clause.type ? JSON.parse(clause.type) : [];
        } catch {
          changes = [];
        }
        changes.forEach((change) => {
          if (change.createdAt && change.createdAt > maxCreatedAt) {
            maxCreatedAt = change.createdAt;
          }
        });
      });
      if (maxCreatedAt) displayDate = safeFormatDate(new Date(maxCreatedAt));
    }
    const groupClauses = clausesArr.map((clause) => {
      const ccId = clause.id;
      let changes: any[] = [];
      let comments: any[] = [];
      try {
        changes = clause.type ? JSON.parse(clause.type) : [];
      } catch {
        changes = [];
      }
      try {
        comments = clause.comment ? JSON.parse(clause.comment) : [];
      } catch {
        comments = [];
      }
      const sortedChanges = [...changes].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      return {
        ccId,
        changes: sortedChanges,
        comments
      };
    });
    groups.push({
      displayDate,
      clauses: groupClauses
    });
  });

  groups.sort((a, b) => {
    const tA = a.displayDate ? new Date(a.displayDate).getTime() : 0;
    const tB = b.displayDate ? new Date(b.displayDate).getTime() : 0;
    return tB - tA;
  });

  const handleToggleText = (id: string) => {
    setExpandedTextIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  return (
    <SidebarContainer>
      <HeaderSection>
        <StyledTitle level={5}>History by Clause</StyledTitle>
      </HeaderSection>

      <ContentSection>
        <Collapse accordion bordered={false} style={{ background: 'transparent' }}>
          {Object.entries(
            clauseChanges.reduce(
              (acc, change) => {
                if (!acc[change.ccId]) acc[change.ccId] = [];
                acc[change.ccId].push(change);
                return acc;
              },
              {} as { [ccId: string]: any[] }
            )
          ).map(([ccId, changes]) => {
            const changesArr = changes as any[];
            const sortedChanges = [...changesArr].sort((a, b) => {
              const isPendingA = !processedChangeIds.has(a.id);
              const isPendingB = !processedChangeIds.has(b.id);

              const getTime = (item: any, isPending: boolean) =>
                isPending
                  ? new Date(item.dataTracked?.createdAt || 0).getTime()
                  : new Date(item.createdAt || 0).getTime();

              return getTime(a, isPendingA) - getTime(b, isPendingB);
            });

            let displayDate = '';
            if (sortedChanges.length > 0) {
              const last = sortedChanges[sortedChanges.length - 1];
              const isPending = !processedChangeIds.has(last.id);
              displayDate = isPending
                ? safeFormatDate(new Date(last.dataTracked?.createdAt))
                : safeFormatDate(new Date(last.processedAt));
            }
            return (
              <StyledPanel
                header={
                  <PanelHeader>
                    <span>{displayDate || 'No date'}</span>
                    <Tag
                      color="default"
                      style={{ margin: 0, height: 22, display: 'flex', alignItems: 'center', fontSize: 13 }}
                    >
                      {sortedChanges.length} change(s)
                    </Tag>
                  </PanelHeader>
                }
                key={ccId}
              >
                <div style={{ marginBottom: 8 }}>
                  <strong>{getClauseName(ccId)}</strong>
                </div>
                {/* {sortedChanges.map((change: any) => (
                  <ChangeBox key={change.id} processed={isProcessed(change.id)}>
                    <div>
                      <strong style={{ color: '#444' }}>Author:</strong> {getDisplayAuthor(change)}
                    </div>
                    <div>
                      <strong style={{ color: '#444' }}>Text:</strong> {change.text || 'No content'}
                    </div>
                    <div>{getStatusTag(change.id)}</div>
                    {isProcessed(change.id) && change.processedAt && (
                      <div>
                        <Text type="secondary" style={{ fontSize: '12px', color: '#888' }}>
                          Processed: {safeFormatDate(new Date(change.processedAt))}
                        </Text>
                      </div>
                    )}
                  </ChangeBox>
                ))} */}
                {sortedChanges.map((change: any) => {
                  const isTextExpanded = expandedTextIds.has(change.id);
                  return (
                    <ChangeBox key={change.id} processed={isProcessed(change.id)}>
                      <div>
                        <strong style={{ color: '#444' }}>Author:</strong> {getDisplayAuthor(change)}
                      </div>
                      <div style={{ cursor: 'pointer', color: '#1677ff' }} onClick={() => handleToggleText(change.id)}>
                        <strong style={{ color: '#444' }}>Text:</strong>{' '}
                        {!isTextExpanded ? 'Click to view details' : change.text || 'No content'}
                      </div>
                      <div>{getStatusTag(change.id)}</div>
                      {isProcessed(change.id) && change.processedAt && (
                        <div>
                          <Text type="secondary" style={{ fontSize: '12px', color: '#888' }}>
                            Processed: {safeFormatDate(new Date(change.processedAt))}
                          </Text>
                        </div>
                      )}
                    </ChangeBox>
                  );
                })}

                {clauseComments[ccId] && clauseComments[ccId].length > 0 && (
                  <ChangeBox processed={false}>
                    <Text strong style={{ fontSize: '12px', color: '#1677ff' }}>
                      💬 Comments:
                    </Text>
                    {clauseComments[ccId].map((comment) => (
                      <div
                        key={comment.id}
                        style={{
                          marginTop: '3px',
                          padding: '4px 8px',
                          background: '#f5f7fa',
                          borderRadius: '4px'
                        }}
                      >
                        <CommentAuthor>{comment.author}</CommentAuthor>
                        <CommentTime style={{ marginLeft: '8px' }}>
                          {safeFormatDate(new Date(comment.createdAt))}
                        </CommentTime>
                        <CommentContent>{cleanCommentContent(comment.content) || 'No content'}</CommentContent>
                      </div>
                    ))}
                  </ChangeBox>
                )}
              </StyledPanel>
            );
          })}
        </Collapse>

        <Collapse accordion={false} bordered={false} style={{ background: 'transparent', marginTop: 24 }}>
          {groups.map((group, groupIdx) => {
            // Filter clauses that still have visible changes or comments
            const visibleClauses = group.clauses.filter(
              ({ changes, comments }) =>
                changes.filter((change: any) => !clauseChangeIds.has(change.id)).length > 0 ||
                (comments && comments.length > 0)
            );
            // If there are no visible clauses, do not render this panel
            if (visibleClauses.length === 0) return null;

            // Recalculate the total number of changes for this panel
            const totalChanges = visibleClauses.reduce(
              (sum, c) => sum + c.changes.filter((change: any) => !clauseChangeIds.has(change.id)).length,
              0
            );

            return (
              <StyledPanel
                header={
                  <PanelHeader>
                    <span>{group.displayDate || 'No date'}</span>
                    <Tag
                      color="default"
                      style={{ margin: 0, height: 22, display: 'flex', alignItems: 'center', fontSize: 13 }}
                    >
                      {totalChanges} change(s)
                    </Tag>
                  </PanelHeader>
                }
                key={group.displayDate + groupIdx}
              >
                {visibleClauses.map(({ ccId, changes, comments }) => {
                  const filteredChanges = changes.filter((change: any) => !clauseChangeIds.has(change.id));
                  let displayDate = '';
                  if (filteredChanges.length > 0) {
                    const last = filteredChanges[filteredChanges.length - 1];
                    displayDate = last.createdAt ? safeFormatDate(last.createdAt) : '';
                  } else if (group.displayDate) {
                    displayDate = safeFormatDate(group.displayDate);
                  }
                  return (
                    <div key={ccId} style={{ marginBottom: 18 }}>
                      <div style={{ marginBottom: 8 }}>
                        <strong>{getClauseName(ccId)}</strong>
                        {displayDate && (
                          <span style={{ marginLeft: 8, color: '#888', fontSize: 12 }}>{displayDate}</span>
                        )}
                      </div>
                      {filteredChanges.map((change: any, idx: number) => (
                        <ChangeBox key={change.createdAt + change.text + idx} processed={change.status !== 'pending'}>
                          <div>
                            <strong style={{ color: '#444' }}>Text:</strong> {change.text || 'No content'}
                          </div>
                          <div>
                            <strong style={{ color: '#444' }}>Status:</strong> {change.status}
                          </div>
                          <div>
                            <strong style={{ color: '#444' }}>Created:</strong>{' '}
                            {change.createdAt ? safeFormatDate(new Date(change.createdAt)) : 'N/A'}
                          </div>
                          {change.processedAt && (
                            <div>
                              <Text type="secondary" style={{ fontSize: '12px', color: '#888' }}>
                                Processed: {safeFormatDate(new Date(change.processedAt))}
                              </Text>
                            </div>
                          )}
                        </ChangeBox>
                      ))}
                      {comments && comments.length > 0 && (
                        <ChangeBox processed={false}>
                          <Text strong style={{ fontSize: '12px', color: '#1677ff' }}>
                            💬 Comments:
                          </Text>
                          {comments.map((comment: any, idx: number) => (
                            <div
                              key={comment.id || idx}
                              style={{
                                marginTop: '3px',
                                padding: '4px 8px',
                                background: '#f5f7fa',
                                borderRadius: '4px',
                                display: 'flex',
                                flexDirection: 'column'
                              }}
                            >
                              <CommentAuthor>{comment.author}</CommentAuthor>
                              <CommentTime>{safeFormatDate(new Date(comment.createdAt))}</CommentTime>
                              <CommentContent>{cleanCommentContent(comment.content) || 'No content'}</CommentContent>
                            </div>
                          ))}
                        </ChangeBox>
                      )}
                    </div>
                  );
                })}
              </StyledPanel>
            );
          })}
        </Collapse>

        {Object.entries(clauseComments)
          .filter(([ccId]) => !clauseChanges.some((change) => change.ccId === ccId))
          .map(([ccId, comments]) => (
            <StyledPanel
              header={
                <div
                  color="default"
                  style={{
                    margin: 0,
                    height: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    fontSize: 13,
                    flexDirection: 'column'
                  }}
                >
                  <CommentPanelTitle>{getClauseName(ccId)}</CommentPanelTitle>
                  {comments.map((comment) => (
                    <CommentInfoRow key={comment.id}>
                      <span style={{ fontWeight: 600, color: '#1976d2' }}>💬 {comment.author}</span>
                      <span style={{ fontSize: 11, color: '#888' }}>{safeFormatDate(new Date(comment.createdAt))}</span>
                    </CommentInfoRow>
                  ))}
                </div>
              }
              key={ccId}
            ></StyledPanel>
          ))}
        {clauseChanges.length === 0 && groups.length === 0 && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Text type="secondary" style={{ color: '#aaa' }}>
              No clause changes found
            </Text>
          </div>
        )}
      </ContentSection>
    </SidebarContainer>
  );
};

export default ClauseHistorySideBar;
