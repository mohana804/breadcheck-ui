import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from 'prosemirror-state';
import { TextSelection } from 'prosemirror-state';

const contractFieldSyncKey = new PluginKey('contractFieldSync');

interface FieldPosition {
  pos: number;
  endPos: number;
}

const isDateFormat = (content: string): boolean => {
  const datePatterns = [/^\d{1,2}\/\d{1,2}\/\d{2,4}$/, /^\d{1,2}-\d{1,2}-\d{2,4}$/, /^\d{1,2}\.\d{1,2}\.\d{2,4}$/];
  return datePatterns.some((pattern) => pattern.test(content.trim()));
};

const normalizeDateFormat = (content: string): string => {
  if (!isDateFormat(content)) return content;

  const cleanContent = content.trim();
  //eslint-disable-next-line
  const match = cleanContent.match(/^(\d{1,2})[-\/\.](\d{1,2})[-\/\.](\d{2,4})$/);

  if (match) {
    const [, month, day, year] = match;
    const normalizedYear = year.length === 4 ? year.slice(-2) : year.padStart(2, '0');
    return `${month.padStart(2, '0')}/${day.padStart(2, '0')}/${normalizedYear}`;
  }

  return content;
};

export const ContractFieldSync = Extension.create({
  name: 'contractFieldSync',

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: contractFieldSyncKey,
        state: {
          init() {
            return {
              syncing: false,
              lastFieldContents: new Map<string, string>()
            };
          },
          apply(tr, pluginState) {
            // If we're currently syncing, don't trigger another sync
            if (pluginState.syncing) {
              return { ...pluginState, syncing: false };
            }
            return pluginState;
          }
        },
        appendTransaction: (transactions, oldState, newState) => {
          const pluginState = contractFieldSyncKey.getState(newState);
          if (pluginState.syncing) return null;

          // Only proceed if there are actual document changes from user input
          const userTransaction = transactions.find((tr) => tr.docChanged && !tr.getMeta('contractFieldSync'));

          if (!userTransaction) return null;

          const currentSelection = newState.selection;
          const currentPos = currentSelection.from;

          // Detect which field was actually changed by comparing document contents
          let changedFieldClass: string | null = null;
          let changedFieldContent: string | null = null;
          let currentFieldPos: FieldPosition | null = null;

          // Collect old and new field contents
          const oldFieldContents = new Map<string, string>();
          const newFieldContents = new Map<string, string>();

          // Get old field contents
          oldState.doc.descendants((node, pos) => {
            if (node.isText && node.marks.length > 0) {
              const contractFieldMark = node.marks.find(
                (mark) =>
                  mark.type.name === 'textStyle' &&
                  mark.attrs.class &&
                  mark.attrs.class.startsWith('contract-field-insert-')
              );

              if (contractFieldMark) {
                const className = contractFieldMark.attrs.class;
                let content = node.text || '';
                if (isDateFormat(content)) {
                  content = normalizeDateFormat(content);
                }
                oldFieldContents.set(`${className}-${pos}`, content);
              }
            }
          });

          // Get new field contents and detect changes
          newState.doc.descendants((node, pos) => {
            if (node.isText && node.marks.length > 0) {
              const contractFieldMark = node.marks.find(
                (mark) =>
                  mark.type.name === 'textStyle' &&
                  mark.attrs.class &&
                  mark.attrs.class.startsWith('contract-field-insert-')
              );

              if (contractFieldMark) {
                const className = contractFieldMark.attrs.class;
                let content = node.text || '';
                if (isDateFormat(content)) {
                  content = normalizeDateFormat(content);
                }

                const key = `${className}-${pos}`;
                const endPos = pos + node.nodeSize;
                newFieldContents.set(key, content);

                if (currentPos >= pos && currentPos <= endPos) {
                  currentFieldPos = { pos, endPos };
                }

                // Check if this field changed
                const oldContent = oldFieldContents.get(key);
                if (oldContent !== undefined && oldContent !== content) {
                  changedFieldClass = className;
                  changedFieldContent = content;
                }
              }
            }
          });

          if (!changedFieldClass || changedFieldContent === null) return null;

          // Collect all field positions for the changed field class
          const fieldPositions: Array<{ pos: number; endPos: number }> = [];

          newState.doc.descendants((node, pos) => {
            if (node.isText && node.marks.length > 0) {
              const contractFieldMark = node.marks.find(
                (mark) => mark.type.name === 'textStyle' && mark.attrs.class === changedFieldClass
              );

              if (contractFieldMark) {
                const endPos = pos + node.nodeSize;
                fieldPositions.push({ pos, endPos });
              }
            }
          });

          // Only sync if there are multiple instances of the same field
          if (fieldPositions.length <= 1) return null;

          // Apply synchronization
          const tr = newState.tr.setMeta('contractFieldSync', true);
          let hasChanges = false;
          let cursorOffset = 0;

          fieldPositions.forEach(({ pos, endPos }) => {
            if (currentFieldPos && pos === currentFieldPos.pos) {
              return;
            }

            const node = newState.doc.nodeAt(pos);
            if (node && node.isText && changedFieldContent !== null) {
              let nodeContent = node.text || '';

              // Normalize current node content if it's a date
              if (isDateFormat(nodeContent)) {
                nodeContent = normalizeDateFormat(nodeContent);
              }

              if (nodeContent !== changedFieldContent) {
                const oldLength = nodeContent.length;
                const newLength = changedFieldContent.length;

                tr.replaceWith(pos, endPos, newState.schema.text(changedFieldContent, node.marks));

                if (currentFieldPos && pos < currentFieldPos.pos) {
                  cursorOffset += newLength - oldLength;
                }

                hasChanges = true;
              }
            }
          });

          if (hasChanges) {
            if (currentFieldPos && changedFieldContent) {
              const adjustedCurrentPos = currentPos + cursorOffset;
              const fieldStartPos = (currentFieldPos as FieldPosition).pos + cursorOffset;
              const fieldEndPos = fieldStartPos + (changedFieldContent as string).length;

              const newCursorPos = Math.min(Math.max(adjustedCurrentPos, fieldStartPos), fieldEndPos);

              const resolvedPos = tr.doc.resolve(newCursorPos);
              tr.setSelection(TextSelection.near(resolvedPos));
            }

            tr.setMeta(contractFieldSyncKey, { syncing: true });
            return tr;
          }

          return null;
        }
      })
    ];
  }
});
