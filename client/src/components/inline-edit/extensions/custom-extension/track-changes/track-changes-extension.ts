import { trackChangesPlugin, trackChangesPluginKey } from '@manuscripts/track-changes-plugin';
import { Extension } from '@tiptap/core';
import { Slice, Fragment } from 'prosemirror-model';
import { Plugin } from 'prosemirror-state';

import { getLocalStorage } from '@/utils/localStorage';

export const TrackChangesExtension = Extension.create({
  name: 'trackChanges',

  addOptions() {
    return {
      editMode: 'normal',
      email: undefined,
      collaborative: false,
      yDoc: null,
      provider: null
    };
  },

  addStorage() {
    return {
      yjsTrackManager: null as any,
      isRemoteChange: false
    };
  },

  addProseMirrorPlugins() {
    const email = this.options.email || getLocalStorage('email') || 'anonymous';
    const userID = this.options.editMode === 'online-edit' ? `online:${email}` : `normal:${email}`;

    return [
      trackChangesPlugin({
        userID: userID,
        debug: false,
        skipTrsWithMetas: [
          'y-sync$',
          'yjs',
          'y-sync',
          'addToHistory',
          'uiEvent',
          'collaboration-cursor',
          'remote-change',
          'y-undo',
          'y-redo',
          'yjs-track-change',
          'tracked-marks-processing',
          'auto-format',
          'spell-check',
          'skip-trailing-break'
        ]
      }),
      new Plugin({
        props: {
          handlePaste(view, event, slice) {
            const state = view.state;
            const trackPlugin = trackChangesPluginKey.getState(state);
            if (!trackPlugin || trackPlugin.status !== 'enabled') return false;

            const trackedInsertMark = state.schema.marks.tracked_insert;
            if (!trackedInsertMark) return false;

            const wrapFragment = (fragment: Fragment): Fragment =>
              Fragment.fromArray(
                fragment.content.map((node) =>
                  node.isText
                    ? node.mark([
                        trackedInsertMark.create({
                          dataTracked: {
                            status: 'pending',
                            operation: 'insert',
                            user: trackPlugin.userID,
                            timestamp: Date.now()
                          },
                          dataFirstEditor: true
                        })
                      ])
                    : node.copy(wrapFragment(node.content))
                )
              );
            const newSlice = new Slice(wrapFragment(slice.content), slice.openStart, slice.openEnd);

            view.dispatch(view.state.tr.replaceSelection(newSlice).scrollIntoView());
            return true;
          }
        }
      })
    ];
  }
});
