import React, { useState } from 'react';

import { MoreOutlined, DeleteOutlined, UpOutlined, DownOutlined } from '@ant-design/icons';
import { Button, Tooltip, Dropdown, Popover } from 'antd';
import EmojiPicker from 'emoji-picker-react';
import { filter } from 'lodash';
import { Mention, MentionsInput } from 'react-mentions';
import styled from 'styled-components';

import useComment from '@/components/inline-edit/hooks/useComment';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllRbacObjectsQuery } from '@/redux/actions';
import { getLocalStorage } from '@/utils/localStorage';

import commentInputStyles from './commentInputStyles';

const CommentSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-right: 16px;
  max-height: 100%;
  overflow-y: auto;
`;

const CommentItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid ${({ theme }) => theme.antd.colorBorder};
  border-radius: 8px;
`;

const CommentInputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
`;

const CommentInput = styled(MentionsInput)`
  width: 100%;
  padding: 10px 40px 10px 12px;
  border-radius: 8px;
  font-size: 14px;
  color: ${({ theme }) => theme.antd.colorText};
  border: 1px solid ${({ theme }) => theme.antd.colorBorder};

  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.antd.colorPrimary};
  }

  &:focus-visible {
    outline: none;
  }

  &:disabled {
    background-color: ${({ theme }) => theme.antd.colorFillDisabled};
    cursor: not-allowed;
  }

  textarea {
    border: none;
    padding: 12px;

    &:focus-visible {
      outline: none;
    }
  }
`;

const MoreOptionsButton = styled.div`
  position: absolute;
  right: 8px;
  top: 8px;
  cursor: pointer;
`;

const CommentItemWrapper = styled(CommentItem)`
  position: relative;
`;

const LabelText = styled.span`
  font-weight: bold;
  color: ${({ theme }) => theme.antd.colorText};
  margin-right: 8px;
`;

const ReplyInputWrapper = styled(CommentInputWrapper)`
  margin-top: 8px;
  flex-direction: column;
  gap: 8px;
`;

const ReplySection = styled.div`
  margin-left: 20px;
`;

const ButtonContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  width: 100%;
`;

type CommentListProps = ReturnType<typeof useComment> & {
  latestItem?: any;
  editedData?: any;
  modalPortalRef?: React.RefObject<HTMLDivElement>;
  disableComments: boolean;
  email?: string;
  editMode?: 'online-edit' | 'normal';
};

const CommentList = ({
  comments,
  setComments, //eslint-disable-line
  commentActions,
  replyActions,
  ui,
  latestItem, //eslint-disable-line
  editedData,
  modalPortalRef,
  disableComments = false,
  email: propEmail,
  editMode = 'normal'
}: CommentListProps) => {
  const email = propEmail || getLocalStorage('email') || '';
  const [showReplyInputMap, setShowReplyInputMap] = useState<Record<string, boolean>>({});
  const [replyContents, setReplyContents] = useState<Record<string, string>>({});
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});

  const [showEmojiPicker, setShowEmojiPicker] = useState<string | null>(null);

  const { data: users } = useGetAllRbacObjectsQuery({
    pathName: ApiPathNames.Rbac.user
  });

  const handleAddComment = () => {
    commentActions.create(email || 'Anonymous');
  };

  const handleDeleteComment = (commentId: string) => {
    // deleteComment(commentId);
    commentActions.delete(commentId);
  };

  const handleReplyContentChange = (commentId: string, content: string) => {
    setReplyContents((prev) => ({
      ...prev,
      [commentId]: content
    }));
  };

  const handleAddReply = (commentId: string) => {
    const content = replyContents[commentId];
    if (content) {
      // addReply(commentId, content, email || 'Anonymous');
      replyActions.add(commentId, content, email || 'Anonymous');
      setReplyContents((prev) => ({
        ...prev,
        [commentId]: ''
      }));
      toggleReplyInput(commentId);
    }
  };

  const toggleReplyInput = (commentId: string) => {
    setShowReplyInputMap((prev) => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const toggleReplies = (commentId: string) => {
    setExpandedReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const handleDeleteReply = (commentId: string, replyId: string) => {
    // deleteReply(commentId, replyId);
    replyActions.delete(commentId, replyId);
  };

  return (
    <>
      <div className={`flex justify-between items-center ${!disableComments ? ' mb-[16px]' : 'mb-[10px]'}`}>
        <Button type="primary" onClick={handleAddComment}>
          Add Comment
        </Button>
      </div>

      <CommentSection ref={ui.commentsSectionRef}>
        {ui.activeCommentId && (
          <CommentItemWrapper key={ui.activeCommentId}>
            <LabelText style={{ color: '#007bff' }}>{email || 'Anonymous'}</LabelText>
            <CommentInputWrapper>
              <CommentInput
                value={comments.find((c: any) => c.id === ui.activeCommentId)?.content || ''}
                onChange={(e) =>
                  commentActions.update(
                    ui.activeCommentId || '',
                    e.target.value,
                    editedData?.contractId,
                    editedData?.documentId
                  )
                }
                style={commentInputStyles}
                placeholder="Type your comment..."
                autoFocus
                suggestionsPortalHost={modalPortalRef?.current ?? undefined}
              >
                <Mention
                  trigger="@"
                  markup="@[__display__](__id__)"
                  displayTransform={(id, display) => `@${display}`}
                  data={
                    editMode !== 'online-edit'
                      ? filter(users || [], (user) => user?.id && user?.name && user?.email).map((user) => ({
                          id: `${user.id}|${user.email}`,
                          display: user.name
                        }))
                      : []
                  }
                />
              </CommentInput>
            </CommentInputWrapper>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '8px',
                width: '100%'
              }}
            >
              <Popover
                content={
                  <EmojiPicker
                    searchDisabled={true}
                    skinTonesDisabled={true}
                    width={300}
                    height={300}
                    onEmojiClick={(emoji) => {
                      const currentComment = comments.find((c: any) => c.id === ui.activeCommentId);
                      commentActions.update(ui.activeCommentId || '', (currentComment?.content || '') + emoji.emoji);
                      setShowEmojiPicker(null);
                    }}
                  />
                }
                trigger="click"
                open={showEmojiPicker === `new-comment-${ui.activeCommentId}`}
                onOpenChange={(visible) => setShowEmojiPicker(visible ? `new-comment-${ui.activeCommentId}` : null)}
                placement="left"
              >
                <div className="flex items-center w-[45%]">
                  <Button
                    type="text"
                    icon={
                      <span role="img" aria-label="emoji">
                        😊
                      </span>
                    }
                  />
                  <span className="truncate" style={{ color: '#6c757d' }}>
                    Select emoji
                  </span>
                </div>
              </Popover>
              <div className="flex gap-2">
                <Button size="small" type="primary" onClick={commentActions.save}>
                  Save
                </Button>
                <Button size="small" onClick={commentActions.cancel}>
                  Cancel
                </Button>
              </div>
            </div>
          </CommentItemWrapper>
        )}

        {Array.isArray(comments) &&
          comments
            .filter((comment) => {
              if (comment.id === ui.activeCommentId) return false;

              if (disableComments) {
                return !comment.author.endsWith('@qworks.ai');
              }

              return true;
            })
            .map((comment) => (
              <CommentItemWrapper
                key={comment.id}
                onClick={() => {
                  const el = document.querySelector(`[data-comment-id="${comment.id}"]`);
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
              >
                <Tooltip
                  title={() => {
                    const elements = document.querySelectorAll(`[data-comment-id="${comment.id}"]`);
                    const text = Array.from(elements)
                      .map((el) => el.textContent?.trim())
                      .filter(Boolean)
                      .join(', ');
                    const words = text.split(/\s+/).slice(0, 10).join(' ');
                    return words + (text.split(/\s+/).length > 10 ? '...' : '') || 'No text found';
                  }}
                >
                  <Dropdown
                    menu={{
                      items: [
                        {
                          key: 'delete',
                          icon: <DeleteOutlined />,
                          label: 'Delete',
                          onClick: () => handleDeleteComment(comment.id)
                        }
                      ]
                    }}
                    trigger={['click']}
                  >
                    <MoreOptionsButton>
                      <MoreOutlined style={{ fontSize: '16px' }} />
                    </MoreOptionsButton>
                  </Dropdown>
                  <LabelText style={{ color: '#007bff' }}>{comment.author}</LabelText>
                  <CommentInputWrapper>
                    <CommentInput
                      value={comment.content}
                      onChange={(e) =>
                        commentActions.update(
                          comment.id,
                          e.target.value,
                          editedData?.contractId,
                          editedData?.documentId
                        )
                      }
                      style={commentInputStyles}
                      disabled={comment.id !== ui.activeCommentId}
                      placeholder="Type your comment..."
                      suggestionsPortalHost={modalPortalRef?.current ?? undefined}
                    >
                      <Mention
                        trigger="@"
                        markup="@[__display__](__id__)"
                        displayTransform={(id, display) => `@${display}`}
                        data={
                          editMode !== 'online-edit'
                            ? filter(users || [], (user) => user?.id && user?.name && user?.email).map((user) => ({
                                id: `${user.id}|${user.email}`,
                                display: user.name
                              }))
                            : []
                        }
                      />
                    </CommentInput>
                  </CommentInputWrapper>
                  {comment.id === ui.activeCommentId && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '8px',
                        width: '100%'
                      }}
                    >
                      <Popover
                        content={
                          <EmojiPicker
                            searchDisabled={true}
                            skinTonesDisabled={true}
                            width={300}
                            height={300}
                            onEmojiClick={(emoji) => {
                              commentActions.update(comment.id, comment.content + emoji.emoji);
                              setShowEmojiPicker(null);
                            }}
                          />
                        }
                        trigger="click"
                        open={showEmojiPicker === `comment-${comment.id}`}
                        onOpenChange={(visible) => setShowEmojiPicker(visible ? `comment-${comment.id}` : null)}
                        placement="left"
                      >
                        <div className="flex items-center w-[45%]">
                          <Button
                            type="text"
                            icon={
                              <span role="img" aria-label="emoji">
                                😊
                              </span>
                            }
                          />
                          <span className="truncate" style={{ color: '#6c757d' }}>
                            Select emoji
                          </span>
                        </div>
                      </Popover>

                      <div className="flex gap-2">
                        <Button size="small" type="primary" onClick={commentActions.save}>
                          Save
                        </Button>
                        <Button size="small" onClick={commentActions.cancel}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </Tooltip>
                {showReplyInputMap[comment.id] && (
                  <ReplySection>
                    <ReplyInputWrapper>
                      <CommentInput
                        value={replyContents[comment.id] || ''}
                        onChange={(e) => handleReplyContentChange(comment.id, e.target.value)}
                        placeholder="Type your reply..."
                        autoFocus
                        style={commentInputStyles}
                        suggestionsPortalHost={modalPortalRef?.current ?? undefined}
                      >
                        <Mention
                          trigger="@"
                          markup="@[__display__](__id__)"
                          displayTransform={(id, display) => `@${display}`}
                          data={
                            editMode !== 'online-edit'
                              ? filter(users || [], (user) => user?.id && user?.name && user?.email).map((user) => ({
                                  id: `${user.id}|${user.email}`,
                                  display: user.name
                                }))
                              : []
                          }
                        />
                      </CommentInput>
                      <div className="flex">
                        <Popover
                          content={
                            <EmojiPicker
                              searchDisabled={true}
                              skinTonesDisabled={true}
                              width={300}
                              height={300}
                              onEmojiClick={(emoji) => {
                                handleReplyContentChange(comment.id, (replyContents[comment.id] || '') + emoji.emoji);
                                setShowEmojiPicker(null);
                              }}
                            />
                          }
                          trigger="click"
                          open={showEmojiPicker === `reply-${comment.id}`}
                          onOpenChange={(visible) => setShowEmojiPicker(visible ? `reply-${comment.id}` : null)}
                          placement="left"
                        >
                          <div className="flex items-center w-[45%]">
                            <Button
                              type="text"
                              icon={
                                <span role="img" aria-label="emoji">
                                  😊
                                </span>
                              }
                            />
                            <span className="truncate" style={{ color: '#6c757d' }}>
                              Select emoji
                            </span>
                          </div>
                        </Popover>
                        <ButtonContainer>
                          <Button size="small" type="primary" onClick={() => handleAddReply(comment.id)}>
                            Save
                          </Button>
                          <Button
                            size="small"
                            onClick={() => {
                              setReplyContents((prev) => ({ ...prev, [comment.id]: '' }));
                              toggleReplyInput(comment.id);
                            }}
                          >
                            Cancel
                          </Button>
                        </ButtonContainer>
                      </div>
                    </ReplyInputWrapper>
                  </ReplySection>
                )}
                {comment.replies.length > 0 && (
                  <ReplySection>
                    <Button type="link" onClick={() => toggleReplies(comment.id)} style={{ padding: '4px 0' }}>
                      {expandedReplies[comment.id] ? (
                        <>
                          Hide {comment.replies.length} replies <UpOutlined />
                        </>
                      ) : (
                        <>
                          Show {comment.replies.length} replies <DownOutlined />
                        </>
                      )}
                    </Button>

                    {expandedReplies[comment.id] && (
                      <div style={{ marginTop: '8px' }}>
                        {comment.replies.map((reply: any) => (
                          <CommentItemWrapper key={reply.id} style={{ marginTop: '8px' }}>
                            <Dropdown
                              menu={{
                                items: [
                                  {
                                    key: 'delete',
                                    icon: <DeleteOutlined />,
                                    label: 'Delete',
                                    onClick: () => handleDeleteReply(comment.id, reply.id)
                                  }
                                ]
                              }}
                              trigger={['click']}
                            >
                              <MoreOptionsButton>
                                <MoreOutlined style={{ fontSize: '16px' }} />
                              </MoreOptionsButton>
                            </Dropdown>
                            <LabelText style={{ color: '#007bff' }}>{reply?.author}</LabelText>
                            <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 8 }}>
                              <CommentInput
                                value={reply.content}
                                readOnly
                                style={commentInputStyles}
                                suggestionsPortalHost={modalPortalRef?.current ?? undefined}
                              >
                                <Mention
                                  trigger="@"
                                  markup="@[__display__](__id__)"
                                  displayTransform={(id, display) => `@${display}`}
                                  data={
                                    editMode !== 'online-edit'
                                      ? filter(users || [], (user) => user?.id && user?.name && user?.email).map(
                                          (user) => ({
                                            id: `${user.id}|${user.email}`,
                                            display: user.name
                                          })
                                        )
                                      : []
                                  }
                                />
                              </CommentInput>
                            </div>
                          </CommentItemWrapper>
                        ))}
                      </div>
                    )}
                  </ReplySection>
                )}
                <ButtonContainer>
                  {!showReplyInputMap[comment.id] ? (
                    <Button onClick={() => toggleReplyInput(comment.id)}>Reply</Button>
                  ) : (
                    <Button onClick={() => toggleReplyInput(comment.id)}>Cancel</Button>
                  )}
                </ButtonContainer>
              </CommentItemWrapper>
            ))}
      </CommentSection>
    </>
  );
};

export default CommentList;
