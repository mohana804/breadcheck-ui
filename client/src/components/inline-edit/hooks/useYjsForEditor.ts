import { useEffect, useMemo, useState } from 'react';

import { ySyncPlugin, yCursorPlugin, yUndoPlugin } from 'y-prosemirror';
import * as Y from 'yjs';

import { getYjsProvider } from '../yjs-setup';
import { useYjsRoomCleanup } from './useYjsRoomCleanup';

type AwarenessLike = {
  setLocalStateField?: (field: string, value: any) => void; //eslint-disable-line
  setLocalState?: (state: any) => void; //eslint-disable-line
  getStates?: () => Map<any, any>;
  on?: (eventName: string, cb: (...args: any[]) => void) => void; //eslint-disable-line
  off?: (eventName: string, cb: (...args: any[]) => void) => void; //eslint-disable-line
};

type ProviderLike = {
  awareness?: AwarenessLike;
  on?: (eventName: 'status' | 'sync' | 'tracking-status-change' | string, cb: (...args: any[]) => void) => void; //eslint-disable-line
  off?: (eventName: 'status' | 'sync' | 'tracking-status-change' | string, cb: (...args: any[]) => void) => void; //eslint-disable-line
  disconnect?: () => void;
  connect?: () => void;
  destroy?: () => void;
  setTrackingStatus?: (enabled: boolean, userIdOrEmail?: string) => void; //eslint-disable-line
};

interface Options {
  documentId?: string;
  collaborative?: boolean;
  provider?: ProviderLike | null;
  ydoc?: Y.Doc | null;
  email?: string;
}

export const useYjsForEditor = ({
  documentId,
  collaborative = false,
  provider: externalProvider,
  ydoc: externalYDoc,
  email
}: Options) => {
  const owned = useMemo(
    () => (!externalProvider && !externalYDoc && collaborative && !!documentId ? getYjsProvider(documentId!) : null),
    [externalProvider, externalYDoc, collaborative, documentId]
  );

  const provider = (externalProvider || owned?.provider) as ProviderLike | undefined;
  const ydoc = (externalYDoc || owned?.ydoc) as Y.Doc | undefined;
  const type = owned?.type || (ydoc ? ydoc.getXmlFragment('prosemirror') : undefined);

  const plugins = useMemo(() => {
    if (!provider?.awareness || !type) return [];
    return [ySyncPlugin(type), yCursorPlugin(provider.awareness as any), yUndoPlugin()];
  }, [provider, type]);

  // Awareness user
  useEffect(() => {
    if (!provider?.awareness || !email) return;
    try {
      provider.awareness.setLocalStateField?.('user', { name: email });
    } catch (error) {
      console.log('Error setting awareness user:', error);
    }
  }, [provider, email]);

  // Sync state (optional)
  const [isSynced, setIsSynced] = useState(false);
  useEffect(() => {
    if (!provider?.on) return;
    const handleSync = (s: boolean) => setIsSynced(!!s);
    provider.on?.('sync', handleSync);
    return () => provider.off?.('sync', handleSync);
  }, [provider]);

  // Cleanup  awareness
  const { roomCount, isSolo, clearNow } = useYjsRoomCleanup({
    provider,
    ydoc,
    enabled: !!(provider && ydoc),
    clearOnLastUserLeave: true,
    disconnectOnUnmount: !!owned
  });

  return {
    ydoc,
    provider,
    plugins,
    isSynced,
    roomCount,
    isSolo,
    clearNow,
    owned: !!owned
  };
};
