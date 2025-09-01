import { Extension, Editor, RawCommands } from '@tiptap/core';
import { Plugin } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';

export const HighlightClauseSelectedPlugin = (getSelectedClauseId: () => string | null) => {
  return new Plugin({
    props: {
      decorations(state) {
        const clauseId = getSelectedClauseId();
        if (!clauseId) return null;
        const decorations: Decoration[] = [];
        state.doc.descendants((node, pos) => {
          if (
            node.attrs &&
            typeof node.attrs.class === 'string' &&
            node.attrs.class.includes(`clause-contract_${clauseId}`)
          ) {
            decorations.push(Decoration.node(pos, pos + node.nodeSize, { class: 'clause-selected' }));
          }
        });
        return DecorationSet.create(state.doc, decorations);
      }
    }
  });
};

export const HighlightClauseSelected = Extension.create({
  name: 'highlightClauseSelected',
  addStorage() {
    return {
      selectedClauseId: null as string | null
    };
  },
  addCommands() {
    return {
      setSelectedClauseId:
        (clauseId: string) =>
        ({ editor }: { editor: Editor }) => {
          editor.storage.highlightClauseSelected.selectedClauseId = clauseId;
          editor.view.dispatch(editor.state.tr);
          return true;
        },
      clearSelectedClauseId:
        () =>
        ({ editor }: { editor: Editor }) => {
          editor.storage.highlightClauseSelected.selectedClauseId = null;
          editor.view.dispatch(editor.state.tr);
          return true;
        }
    } as Partial<RawCommands>;
  },
  addProseMirrorPlugins() {
    return [HighlightClauseSelectedPlugin(() => this.storage.selectedClauseId)];
  }
});

export const highlightDocxCCNodePlugin = () => {
  return new Plugin({
    props: {
      decorations(state) {
        const { $from } = state.selection;
        const decorations: Decoration[] = [];
        for (let d = $from.depth; d > 0; d--) {
          const node = $from.node(d);
          if (node.attrs.class && typeof node.attrs.class === 'string' && node.attrs.class.startsWith('docx-cc_')) {
            const pos = $from.before(d);
            decorations.push(Decoration.node(pos, pos + node.nodeSize, { class: 'docx-cc-selected' }));
            break;
          }
        }
        return DecorationSet.create(state.doc, decorations);
      }
    }
  });
};

export const HighlightDocxCCNode = Extension.create({
  name: 'highlightDocxCCNode',
  addProseMirrorPlugins() {
    return [highlightDocxCCNodePlugin()];
  }
});
