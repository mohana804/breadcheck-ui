import React, { useRef, useState, useEffect } from 'react';

import { Editor } from '@tiptap/react';
import { v4 } from 'uuid';
import * as Y from 'yjs';

export interface MentionData {
  id: string;
  display: string;
}

export interface Reply {
  id: string;
  author: string;
  content: string;
  createdAt: Date;
  mentions?: MentionData[];
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  replies: Reply[];
  createdAt: Date;
  meta: Record<string, any>;
  mentions?: MentionData[];
  ccId?: string;
}

export interface CommentHookReturn {
  comments: Comment[];
  setComments: React.Dispatch<React.SetStateAction<Comment[]>>;

  commentActions: {
    create: (author?: string) => void; //eslint-disable-line
    update: (id: string, content: string, contractId?: string, documentId?: string) => void; //eslint-disable-line
    delete: (commentId: string) => void; //eslint-disable-line
    save: () => void;
    cancel: () => void;
    clearAllYjs: () => void;
    find: (commentId: string) => Comment | undefined; //eslint-disable-line
  };

  replyActions: {
    add: (commentId: string, content: string, author?: string) => void; //eslint-disable-line
    update: (commentId: string, replyId: string, content: string) => void; //eslint-disable-line
    delete: (commentId: string, replyId: string) => void; //eslint-disable-line
  };

  ui: {
    activeCommentId: string | null;
    setActiveCommentId: React.Dispatch<React.SetStateAction<string | null>>;
    commentsSectionRef: React.MutableRefObject<HTMLDivElement | null>;
  };
}

const extractMentions = (content: string): MentionData[] => {
  const mentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
  const mentions: MentionData[] = [];
  let match;

  while ((match = mentionRegex.exec(content)) !== null) {
    const display = match[1];
    const id = match[2];
    mentions.push({ id, display });
  }

  return mentions;
};

const getNewComment = (content: string, author: string): Comment => {
  return {
    id: `a${v4()}a`,
    author,
    content,
    replies: [],
    createdAt: new Date(),
    meta: {},
    mentions: extractMentions(content)
  };
};

const getNewReply = (content: string, author: string): Reply => {
  return {
    id: `r${v4()}r`,
    author,
    content,
    createdAt: new Date(),
    mentions: extractMentions(content)
  };
};

const removeCommentMarkById = (editor: Editor, commentId: string) => {
  const { state, view, schema } = editor;
  const { tr, doc } = state;
  const markType = schema.marks.comment;
  doc.descendants((node, pos) => {
    if (!node.isText) return true;
    node.marks.forEach((mark) => {
      if (mark.type === markType && mark.attrs['data-comment-id'] === commentId) {
        tr.removeMark(pos, pos + node.nodeSize, markType);
      }
    });
    return true;
  });
  if (tr.docChanged) {
    view.dispatch(tr);
  }
};

const detectClauseId = (editor: Editor): string | null => {
  if (!editor) return null;

  const { state } = editor;
  const { selection } = state;
  const { from, to } = selection;

  let ccId: string | null = null;

  state.doc.nodesBetween(from, to, (node) => {
    if (node.attrs && node.attrs.class) {
      const classNames = node.attrs.class.split(' ');
      const ccClass = classNames.find((cls: string) => cls.startsWith('docx-cc_'));
      if (ccClass) {
        ccId = ccClass.replace('docx-cc_', '');
        return false;
      }
    }
    return true;
  });

  return ccId;
};

const useComment = (
  editor: Editor | null,
  email?: string,
  onClauseComment?: (comment: Comment, ccId: string) => void, //eslint-disable-line
  yDoc?: Y.Doc,
  collaborative?: boolean,
  latestItem?: any
) => {
  const commentsSectionRef = useRef<HTMLDivElement | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);

  const yCommentsRef = useRef<Y.Array<any> | null>(null);

  useEffect(() => {
    if (yDoc) {
      yCommentsRef.current = yDoc.getArray('comments');

      if (collaborative && latestItem && latestItem.comments && yCommentsRef.current.length === 0) {
        const savedComments = JSON.parse(latestItem.comments || '[]');
        if (savedComments.length > 0) {
          const existingIds = yCommentsRef.current.toArray().map((c: any) => c.id);
          const uniqueComments = savedComments.filter((c: any) => !existingIds.includes(c.id));
          if (uniqueComments.length > 0) {
            const yjsComments = uniqueComments.map((c: any) => ({
              ...c,
              createdAt: typeof c.createdAt === 'string' ? c.createdAt : new Date(c.createdAt).toISOString(),
              replies: Array.isArray(c.replies)
                ? c.replies.map((r: any) => ({
                    ...r,
                    createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date(r.createdAt).toISOString()
                  }))
                : []
            }));
            yCommentsRef.current.push(yjsComments);
          }
        }
      }

      //eslint-disable-next-line
      const handleCommentsChange = (event: Y.YArrayEvent<any>) => {
        const sharedComments = yCommentsRef.current?.toArray() || [];
        setComments(
          sharedComments.map((commentData) => ({
            ...commentData,
            createdAt: new Date(commentData.createdAt),
            replies: commentData.replies.map((reply: any) => ({
              ...reply,
              createdAt: new Date(reply.createdAt)
            }))
          }))
        );
      };

      yCommentsRef.current.observe(handleCommentsChange);

      const initialComments = yCommentsRef.current.toArray();
      if (initialComments.length > 0) {
        setComments(
          initialComments.map((commentData) => ({
            ...commentData,
            createdAt: new Date(commentData.createdAt),
            replies: commentData.replies.map((reply: any) => ({
              ...reply,
              createdAt: new Date(reply.createdAt)
            }))
          }))
        );
      }

      return () => {
        yCommentsRef.current?.unobserve(handleCommentsChange);
      };
    }
  }, [collaborative, yDoc, latestItem]);

  const createComment = (author?: string) => {
    if (!editor) return;
    const commentAuthor = email || author || 'Anonymous';
    const ccId = detectClauseId(editor);
    const newComment = getNewComment('', commentAuthor);

    if (ccId) {
      newComment.meta.ccId = ccId;
    }

    if (collaborative && yCommentsRef.current) {
      const commentData = {
        ...newComment,
        createdAt: newComment.createdAt.toISOString(),
        replies: newComment.replies.map((reply) => ({
          ...reply,
          createdAt: reply.createdAt.toISOString()
        }))
      };
      yCommentsRef.current.push([commentData]);
    } else {
      setComments((prev) => [...prev, newComment]);
    }

    editor.commands.setMark('comment', {
      'data-comment-id': newComment.id,
      'data-author-type': newComment.author.endsWith('@qworks.ai') ? 'internal' : 'external'
    });
    setActiveCommentId(newComment.id);
  };

  const updateComment = (id: string, content: string, contractId?: string, documentId?: string) => {
    if (collaborative && yCommentsRef.current) {
      const yComments = yCommentsRef.current;
      const commentIndex = yComments.toArray().findIndex((c) => c.id === id);

      if (commentIndex !== -1) {
        const updatedComment = {
          ...yComments.get(commentIndex),
          content,
          meta: { ...yComments.get(commentIndex).meta, contractId, documentId },
          mentions: extractMentions(content)
        };
        yComments.delete(commentIndex, 1);
        yComments.insert(commentIndex, [updatedComment]);
      }
    } else {
      setComments((prevComments) => {
        const updatedComments = prevComments.map((comment) =>
          comment.id === id
            ? {
                ...comment,
                content,
                meta: { ...comment.meta, contractId, documentId },
                mentions: extractMentions(content)
              }
            : comment
        );
        return updatedComments;
      });
    }
  };

  const saveComment = () => {
    if (activeCommentId) {
      const activeComment = comments.find((c) => c.id === activeCommentId);
      if (activeComment && activeComment.meta.ccId && activeComment.content.trim() && onClauseComment) {
        onClauseComment(activeComment, activeComment.meta.ccId);
      }
    }
    setActiveCommentId(null);
    editor?.commands.focus();
  };

  const deleteComment = (commentId: string) => {
    if (collaborative && yCommentsRef.current) {
      const yComments = yCommentsRef.current;
      const commentIndex = yComments.toArray().findIndex((c) => c.id === commentId);
      if (commentIndex !== -1) {
        yComments.delete(commentIndex, 1);
      }
    } else {
      setComments((prevComments) => prevComments.filter((comment) => comment.id !== commentId));
    }

    if (editor) removeCommentMarkById(editor, commentId);
  };

  const cancelComment = () => {
    if (!activeCommentId) return;

    if (collaborative && yCommentsRef.current) {
      const yComments = yCommentsRef.current;
      const commentIndex = yComments.toArray().findIndex((c) => c.id === activeCommentId);
      if (commentIndex !== -1) {
        yComments.delete(commentIndex, 1);
      }
    } else {
      setComments((prevComments) => prevComments.filter((comment) => comment.id !== activeCommentId));
    }

    if (editor) removeCommentMarkById(editor, activeCommentId);

    setActiveCommentId(null);
  };

  const findComment = (commentId: string) => {
    return comments.find((comment) => comment.id === commentId);
  };

  const addReply = (commentId: string, content: string, author: string = 'Anonymous') => {
    if (!content.trim()) return;
    const newReply = getNewReply(content, author);

    if (collaborative && yCommentsRef.current) {
      const yComments = yCommentsRef.current;
      const commentIndex = yComments.toArray().findIndex((c) => c.id === commentId);

      if (commentIndex !== -1) {
        const comment = yComments.get(commentIndex);
        const updatedComment = {
          ...comment,
          replies: [
            ...comment.replies,
            {
              ...newReply,
              createdAt: newReply.createdAt.toISOString()
            }
          ]
        };
        yComments.delete(commentIndex, 1);
        yComments.insert(commentIndex, [updatedComment]);
      }
    } else {
      setComments((prevComments) =>
        prevComments.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: [...comment.replies, newReply]
            };
          }
          return comment;
        })
      );
    }
  };

  const updateReply = (commentId: string, replyId: string, content: string) => {
    setComments((prevComments) =>
      prevComments.map((comment) => {
        if (comment.id === commentId) {
          return {
            ...comment,
            replies: comment.replies.map((reply) =>
              reply.id === replyId
                ? {
                    ...reply,
                    content,
                    mentions: extractMentions(content)
                  }
                : reply
            )
          };
        }
        return comment;
      })
    );
  };

  const deleteReply = (commentId: string, replyId: string) => {
    if (collaborative && yCommentsRef.current) {
      const yComments = yCommentsRef.current;
      const commentIndex = yComments.toArray().findIndex((c) => c.id === commentId);

      if (commentIndex !== -1) {
        const comment = yComments.get(commentIndex);
        const updatedComment = {
          ...comment,
          replies: comment.replies.filter((reply: any) => reply.id !== replyId)
        };
        yComments.delete(commentIndex, 1);
        yComments.insert(commentIndex, [updatedComment]);
      }
    } else {
      setComments((prevComments) =>
        prevComments.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: comment.replies.filter((reply) => reply.id !== replyId)
            };
          }
          return comment;
        })
      );
    }
  };

  const clearAllYjsData = () => {
    if (yDoc && yCommentsRef.current) {
      const yComments = yCommentsRef.current;
      if (yComments.length > 0) {
        yComments.delete(0, yComments.length);
      }

      setComments([]);
      setActiveCommentId(null);
    }
  };

  const extractMentionEmails = (content: string): string[] => {
    const mentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
    const emails: string[] = [];
    let match;

    while ((match = mentionRegex.exec(content)) !== null) {
      const id = match[2];
      const parts = id.split('|');
      if (parts.length === 2) {
        emails.push(parts[1]);
      }
    }

    return emails;
  };

  return {
    comments,
    setComments,
    extractMentionEmails,

    commentActions: {
      create: createComment,
      update: updateComment,
      delete: deleteComment,
      save: saveComment,
      cancel: cancelComment,
      clearAllYjs: clearAllYjsData,
      find: findComment
    },

    replyActions: {
      add: addReply,
      update: updateReply,
      delete: deleteReply
    },

    ui: {
      activeCommentId,
      setActiveCommentId,
      commentsSectionRef
    }
  };
};

export default useComment;
