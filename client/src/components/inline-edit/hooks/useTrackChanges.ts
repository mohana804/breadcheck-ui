import { useState, useCallback, useMemo, useEffect, useRef } from 'react';

import {
  trackChangesPluginKey,
  trackCommands,
  CHANGE_STATUS,
  TrackChangesStatus
} from '@manuscripts/track-changes-plugin';

import { getUtcTimestampInMS } from '@/utils/dateUtils';

export const useTrackChanges = (
  editor: any,
  setIsTracking: React.Dispatch<React.SetStateAction<boolean>>, //eslint-disable-line
  collaborative: boolean = false,
  yDoc?: any,
  userID?: string
) => {
  const [changesList, setChangesList] = useState<any[]>([]);

  const [processedChangeIds, setProcessedChangeIds] = useState<Set<string>>(new Set());
  const [processedChangesHistory, setProcessedChangesHistory] = useState<any[]>([]);
  const [remoteTrackingUsers, setRemoteTrackingUsers] = useState<{ [userID: string]: any }>({});

  const yProcessedMapRef = useRef<any>(null);

  const getDocxCCId = (change: any, editor: any): string | undefined => {
    const pos = change.from ?? change.pos;
    if (typeof pos !== 'number') return undefined;

    try {
      const $pos = editor.state.doc.resolve(pos);
      for (let d = $pos.depth; d > 0; d--) {
        const node = $pos.node(d);
        if (node.attrs.class && typeof node.attrs.class === 'string' && node.attrs.class.startsWith('docx-cc_')) {
          const match = node.attrs.class.match(/^docx-cc_(.+)$/);
          return match ? match[1] : undefined;
        }
      }
    } catch (error) {
      console.log('Error getting DocxCCId:', error);
    }
    return undefined;
  };

  useEffect(() => {
    if (!yDoc) return;

    const map = yDoc.getMap('processedChanges');
    yProcessedMapRef.current = map;

    const rebuildFromY = () => {
      const list: Array<{
        id: string;
        status: 'accepted' | 'rejected';
        processedAt: number;
        processedBy: string;
        ccId?: string;
        text?: string;
      }> = [];
      map.forEach((val: any, id: string) => {
        if (val && (val.status === 'accepted' || val.status === 'rejected')) {
          list.push({
            ...val,
            id,
            status: val.status,
            processedAt: typeof val.processedAt === 'number' ? val.processedAt : Date.now(),
            processedBy: val.processedBy || 'unknown',
            ccId: typeof val.ccId === 'string' ? val.ccId : undefined
          });
        }
      });

      setProcessedChangesHistory((prev) => {
        const byId = new Map(prev.map((p) => [p.id, p]));
        list.forEach((item) => {
          const prevItem = byId.get(item.id);
          if (!prevItem || (prevItem.processedAt || 0) < item.processedAt) {
            byId.set(item.id, { ...prevItem, ...item });
          } else if (prevItem && !prevItem.ccId && item.ccId) {
            // merge ccId if we learn it later
            byId.set(item.id, { ...prevItem, ccId: item.ccId });
          }
        });
        return Array.from(byId.values());
      });

      setProcessedChangeIds((prev) => {
        const next = new Set(prev);
        list.forEach((i) => next.add(i.id));
        return next;
      });
    };

    rebuildFromY();
    const observer = () => rebuildFromY();
    map.observe(observer);

    return () => {
      map.unobserve(observer);
    };
  }, [yDoc]);

  const broadcastProcessed = useCallback(
    (changeIds: string[], action: 'accepted' | 'rejected') => {
      const map = yProcessedMapRef.current || (yDoc && yDoc.getMap('processedChanges'));
      if (!map) return;

      const now = Date.now();
      changeIds.forEach((id) => {
        const changeMeta = changesList.find((c) => c.id === id);
        const ccId = changeMeta ? getDocxCCId(changeMeta, editor) : undefined;

        const prev = map.get(id);
        if (!prev || prev.status !== action || (prev.processedAt || 0) < now) {
          map.set(id, {
            id: changeMeta.id,
            ccId,
            createdAt: changeMeta.dataTracked?.createdAt,
            text: changeMeta.text,
            from: changeMeta.from,
            to: changeMeta.to,
            type: changeMeta.type,
            status: action,
            processedAt: now,
            processedBy: userID || 'unknown'
          });
        }
      });
    },
    [yDoc, userID, changesList, editor]
  );

  // Track processed changes
  const trackProcessedChanges = useCallback(
    (changeIds: string[], action: 'accepted' | 'rejected') => {
      const currentChanges = changesList.filter((change) => changeIds.includes(change.id));

      setProcessedChangesHistory((prev) => {
        const newHistory = [...prev];
        currentChanges.forEach((change) => {
          const processedChange = {
            ...change,
            processedAt: Date.now(),
            processedBy: userID || 'unknown',
            status: action
          };
          const idx = newHistory.findIndex((c) => c.id === change.id);
          if (idx >= 0) newHistory[idx] = processedChange;
          else newHistory.push(processedChange);
        });
        return newHistory;
      });

      setProcessedChangeIds((prev) => {
        const newSet = new Set(prev);
        changeIds.forEach((id) => newSet.add(id));
        return newSet;
      });
    },
    [changesList, userID]
  );

  // Listen to remote tracking changes
  useEffect(() => {
    if (!editor || !collaborative) return;

    const handleRemoteTrackingChange = (event: any) => {
      const { userID: remoteUserID, trackingState } = event;
      setRemoteTrackingUsers((prev) => ({
        ...prev,
        [remoteUserID]: trackingState
      }));
    };

    if (editor.on) {
      editor.on('remote-tracking-change', handleRemoteTrackingChange);
    }

    return () => {
      if (editor.off) {
        editor.off('remote-tracking-change', handleRemoteTrackingChange);
      }
    };
  }, [editor, collaborative]);

  const getChanges = useCallback(() => {
    if (!editor) return [];

    const pluginState: any = trackChangesPluginKey.getState(editor.state);
    if (!pluginState) return [];

    const changes = pluginState.changeSet.changes;

    const enhancedChanges = changes.map((change: any) => ({
      ...change,
      isCollaborative: collaborative,
      canAccept: true,
      canReject: true,
      remoteUser: change.dataTracked?.authorID !== userID ? change.dataTracked?.authorID : null,
      originCcId: getDocxCCId(change, editor)
    }));

    setChangesList(enhancedChanges);
    return changes;
  }, [editor, collaborative, userID]);

  const toggleTracking = useCallback(
    (enabled: boolean) => {
      if (!editor) return;

      setIsTracking(enabled);

      if (collaborative && editor.commands && editor.commands.setCollaborativeTracking) {
        editor.commands.setCollaborativeTracking(enabled);
      }

      if (enabled) {
        trackCommands.setTrackingStatus(TrackChangesStatus.enabled)(editor.state, editor.view.dispatch, editor.view);
      } else {
        trackCommands.setTrackingStatus(TrackChangesStatus.disabled)(editor.state, editor.view.dispatch, editor.view);
      }

      getChanges();
    },
    [editor, collaborative, setIsTracking, getChanges]
  );

  const isAllBoldTextProseMirror = useCallback((node: any): boolean => {
    if (node.isText) {
      const hasBold = node.marks?.some((mark: any) => mark.type.name === 'bold');
      if (hasBold) return true;
      if (node.text === '\u200B' || !node.text.trim()) return true;
      return false;
    }

    if (node.content) {
      let allValid = true;
      node.content.forEach((child: any) => {
        if (!isAllBoldTextProseMirror(child)) {
          allValid = false;
        }
      });
      return allValid;
    }
    return false;
  }, []);

  const removeDocxCCNodeIfEmpty = useCallback(
    (editor: any, ccId: string) => {
      const { state, view } = editor;
      const tr = state.tr;
      let found = false;

      toggleTracking(false);

      state.doc.descendants((node: any, pos: any) => {
        if (node.type.name === 'customContentControl') {
          const classAttr = node.attrs.class || '';
          if (classAttr === `docx-cc_${ccId}`) {
            if (isAllBoldTextProseMirror(node)) {
              tr.delete(pos, pos + node.nodeSize);
              found = true;
              return false;
            }
          }
        }
        return true;
      });

      if (found) {
        view.dispatch(tr);
      }
      toggleTracking(true);
    },
    [toggleTracking, isAllBoldTextProseMirror]
  );

  const acceptChanges = useCallback(
    (changeIds: any[]) => {
      if (!editor) return;

      trackProcessedChanges(changeIds, 'accepted');
      broadcastProcessed(changeIds, 'accepted');

      if (collaborative && editor.commands && editor.commands.acceptCollaborativeChange) {
        changeIds.forEach((changeId) => {
          editor.commands.acceptCollaborativeChange(changeId);
        });
      } else {
        trackCommands.setChangeStatuses(CHANGE_STATUS.accepted, changeIds)(
          editor.state,
          editor.view.dispatch,
          editor.view
        );
      }

      changeIds.forEach((id) => {
        const changeMeta = changesList.find((c) => c.id === id);
        const ccId = changeMeta?.originCcId;
        if (ccId) removeDocxCCNodeIfEmpty(editor, ccId);
      });

      setTimeout(() => {
        getChanges();
        setIsTracking(true);
      }, 100);
    },
    [
      editor,
      getChanges,
      setIsTracking,
      trackProcessedChanges,
      collaborative,
      broadcastProcessed,
      changesList,
      removeDocxCCNodeIfEmpty
    ]
  );

  const rejectChanges = useCallback(
    (changeIds: any[]) => {
      if (!editor) return;

      trackProcessedChanges(changeIds, 'rejected');
      broadcastProcessed(changeIds, 'rejected');

      if (collaborative && editor.commands && editor.commands.rejectCollaborativeChange) {
        changeIds.forEach((changeId) => {
          editor.commands.rejectCollaborativeChange(changeId);
        });
      } else {
        trackCommands.setChangeStatuses(CHANGE_STATUS.rejected, changeIds)(
          editor.state,
          editor.view.dispatch,
          editor.view
        );
      }

      changeIds.forEach((id) => {
        const changeMeta = changesList.find((c) => c.id === id);
        const ccId = changeMeta?.originCcId;
        if (ccId) removeDocxCCNodeIfEmpty(editor, ccId);
      });

      setTimeout(() => {
        getChanges();
        setIsTracking(true);
      }, 100);
    },
    [
      editor,
      getChanges,
      setIsTracking,
      trackProcessedChanges,
      collaborative,
      broadcastProcessed,
      changesList,
      removeDocxCCNodeIfEmpty
    ]
  );

  const allChangesForClause = useMemo(() => {
    const current = changesList
      .map((change) => {
        const ccId = getDocxCCId(change, editor);
        if (ccId) {
          const processedChange = processedChangesHistory.find((p) => p.id === change.id);
          return {
            ...change,
            ccId,
            status: processedChange?.status || 'pending',
            processedAt: getUtcTimestampInMS(processedChange?.processedAt),
            processedBy: processedChange?.processedBy
          };
        }
        return null;
      })
      .filter(Boolean);

    const processedWithClause = processedChangesHistory
      .map((change) => {
        const ccId = change.ccId || getDocxCCId(change, editor);
        const original = changesList.find((c) => c.id === change.id);
        if (ccId) {
          return {
            ...original,
            ...change,
            ccId,
            status: change.status || 'processed',
            processedAt: change.processedAt,
            processedBy: change.processedBy
          };
        }
        return null;
      })
      .filter(Boolean);

    const combined = [...current, ...processedWithClause];

    const byCcId: { [ccId: string]: any[] } = {};
    combined.forEach((change: any) => {
      if (!byCcId[change.ccId]) byCcId[change.ccId] = [];
      byCcId[change.ccId].push(change);
    });

    const result: any[] = [];
    Object.values(byCcId).forEach((arr) => {
      const processed = arr.filter((c) => c.status === 'accepted' || c.status === 'rejected');
      if (processed.length > 0) {
        result.push(...processed);
      } else {
        result.push(...arr.filter((c) => c.status === 'pending'));
      }
    });

    return result;
  }, [changesList, processedChangesHistory, editor]);

  const docxCCChanges = allChangesForClause;

  const isChangeInClause = useCallback(
    (changeId: string): boolean => {
      return docxCCChanges.some((clauseChange: any) => clauseChange.id === changeId);
    },
    [docxCCChanges]
  );

  const getClauseInfo = useCallback(
    (changeId: string) => {
      const clauseChange = docxCCChanges.find((change: any) => change.id === changeId);
      return clauseChange
        ? {
            ccId: clauseChange.ccId,
            isInClause: true
          }
        : {
            ccId: null,
            isInClause: false
          };
    },
    [docxCCChanges]
  );

  const getClauseGroups = useCallback(() => {
    const groups: { [ccId: string]: any[] } = {};
    allChangesForClause.forEach((change: any) => {
      const ccId = change.ccId || 'general';
      if (!groups[ccId]) {
        groups[ccId] = [];
      }
      groups[ccId].push(change);
    });
    return groups;
  }, [allChangesForClause]);

  const clearProcessedHistory = useCallback(() => {
    setProcessedChangesHistory([]);
    setProcessedChangeIds(new Set());
  }, []);

  return {
    changesList,
    setChangesList,
    getChanges,
    acceptChanges,
    rejectChanges,
    docxCCChanges,
    processedChangeIds,
    isChangeInClause,
    getClauseInfo,
    getClauseGroups,
    processedChangesHistory,
    clearProcessedHistory,
    toggleTracking,
    remoteTrackingUsers
  };
};
