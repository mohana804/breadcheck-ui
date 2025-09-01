import { useCallback, useEffect, useRef, useState } from 'react';

import * as Y from 'yjs';

import { clearYjsData } from '../yjs-setup';

type YProvider = {
  awareness?: {
    getStates?: () => Map<any, any>;
    on?: (eventName: string, cb: (...args: any[]) => void) => void; //eslint-disable-line
    off?: (eventName: string, cb: (...args: any[]) => void) => void; //eslint-disable-line
  };
  disconnect?: () => void;
  destroy?: () => void;
};

interface Options {
  provider?: YProvider | null;
  ydoc?: Y.Doc | null;
  enabled?: boolean;
  clearOnLastUserLeave?: boolean;
  disconnectOnUnmount?: boolean;
}

export const useYjsRoomCleanup = ({
  provider,
  ydoc,
  enabled = true,
  clearOnLastUserLeave = true,
  disconnectOnUnmount = true
}: Options) => {
  const [roomCount, setRoomCount] = useState(0);
  const countRef = useRef(0);

  const getCount = useCallback(() => {
    try {
      return provider?.awareness?.getStates?.()?.size ?? 0;
    } catch {
      return countRef.current ?? 0;
    }
  }, [provider]);

  const updateCount = useCallback(() => {
    const count = getCount();
    countRef.current = count;
    setRoomCount(count);
  }, [getCount]);

  const isSolo = roomCount <= 1;

  const clearNow = useCallback(() => {
    if (!enabled || !ydoc) return;
    try {
      clearYjsData(ydoc);
    } catch (e) {
      console.log('Yjs clearNow error:', e);
    }
  }, [enabled, ydoc]);

  // Awareness count subscription
  useEffect(() => {
    if (!enabled || !provider?.awareness) return;
    updateCount();
    const onAwUpdate = () => updateCount();
    provider.awareness.on?.('update', onAwUpdate);
    return () => provider.awareness?.off?.('update', onAwUpdate);
  }, [enabled, provider, updateCount]);

  // Clear on beforeunload if solo
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleBeforeUnload = () => {
      if (!provider || !ydoc) return;
      const count = getCount();
      if (clearOnLastUserLeave && count <= 1) {
        try {
          clearYjsData(ydoc);
        } catch (error) {
          console.log('Error clearing Yjs data on unload:', error);
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [enabled, provider, ydoc, getCount, clearOnLastUserLeave]);

  // Unmount cleanup
  useEffect(() => {
    if (!enabled) return;
    return () => {
      try {
        const count = getCount();
        if (clearOnLastUserLeave && count <= 1 && ydoc) {
          clearYjsData(ydoc);
        }
      } catch (e) {
        console.log('Yjs cleanup error:', e);
      } finally {
        if (disconnectOnUnmount && provider) {
          try {
            provider.disconnect?.();
          } catch (error) {
            console.log('Error disconnecting provider:', error);
          }
          try {
            provider.destroy?.();
          } catch (error) {
            console.log('Error destroying provider:', error);
          }
        }
      }
    };
  }, [enabled, provider, ydoc, getCount, clearOnLastUserLeave, disconnectOnUnmount]);

  return { roomCount, isSolo, clearNow };
};
