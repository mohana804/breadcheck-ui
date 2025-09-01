import { Schema } from 'prosemirror-model';
import { initProseMirrorDoc } from 'y-prosemirror';
import { WebsocketProvider } from 'y-websocket';
import * as Y from 'yjs';

export const getYjsProvider = (documentId: string, schema?: Schema) => {
  const ydoc = new Y.Doc();
  const provider = new WebsocketProvider('wss://ws-t631.onrender.com', documentId, ydoc);
  const type = ydoc.get('prosemirror', Y.XmlFragment);

  let doc, mapping;
  if (schema) {
    const result = initProseMirrorDoc(type, schema);
    doc = result.doc;
    mapping = result.mapping;
  }

  return { ydoc, provider, type, schema, doc, mapping };
};

export const clearYjsData = (ydoc: Y.Doc) => {
  try {
    ydoc.transact(() => {
      const yComments = ydoc.getArray('comments');
      if (yComments.length > 0) yComments.delete(0, yComments.length);

      const yClauseComments = ydoc.getMap('clauseComments') as Y.Map<Y.Array<any>>;
      if (yClauseComments) {
        Array.from(yClauseComments.keys()).forEach((key) => {
          const arr = yClauseComments.get(key);
          if (arr instanceof Y.Array && arr.length > 0) arr.delete(0, arr.length);
        });
        yClauseComments.clear();
      }

      const yProcessed = ydoc.getArray('processedClauseChanges');
      if (yProcessed.length > 0) yProcessed.delete(0, yProcessed.length);

      const yProcessedMap = ydoc.getMap('processedChanges') as Y.Map<any>;
      if (yProcessedMap && yProcessedMap.size > 0) yProcessedMap.clear();

      const yProsemirror = ydoc.getXmlFragment('prosemirror');
      if (yProsemirror.length > 0) yProsemirror.delete(0, yProsemirror.length);
    });
  } catch (error) {
    console.log('Error clearing Yjs data:', error);
  }
};

export const destroyYjsProvider = (provider: any) => {
  try {
    if (provider && typeof provider.disconnect === 'function') {
      provider.disconnect();
    }

    if (provider && typeof provider.destroy === 'function') {
      provider.destroy();
    }
  } catch (error) {
    console.log('s Error destroying provider:', error);
  }
};

export const hasYjsContent = (ydoc: Y.Doc): boolean => {
  try {
    const yProsemirror = ydoc.getXmlFragment('prosemirror');
    return yProsemirror.length > 0;
  } catch (error) {
    console.log('Error checking Yjs content:', error);
    return false;
  }
};

export const waitForYjsSync = (provider: any, timeout = 3000): Promise<boolean> => {
  return new Promise((resolve) => {
    let resolved = false;

    const handleSync = (isSynced: boolean) => {
      if (isSynced && !resolved) {
        resolved = true;
        provider.off('sync', handleSync);
        resolve(true);
      }
    };

    provider.on('sync', handleSync);

    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        provider.off('sync', handleSync);
        resolve(false);
      }
    }, timeout);
  });
};
