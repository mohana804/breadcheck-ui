import type { CommandProps } from '@tiptap/core';
import Image from '@tiptap/extension-image';
import { NodeSelection } from 'prosemirror-state';

export const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),

      style: {
        default: null,
        parseHTML: (element) => element.getAttribute('style'),
        renderHTML: (attributes) => {
          if (!attributes.style) return {};
          return { style: attributes.style };
        }
      },

      class: {
        default: null,
        parseHTML: (element) => element.getAttribute('class'),
        renderHTML: (attributes) => {
          if (!attributes.class) return {};
          return { class: attributes.class };
        }
      },

      dataTracked: {
        default: null,
        parseHTML: (element) => {
          try {
            const dataTrackedStr = element.getAttribute('data-tracked');
            const dataFirstEditor = element.getAttribute('data-first-editor');
            let dataTracked = dataTrackedStr ? JSON.parse(dataTrackedStr) : null;

            if (dataFirstEditor && dataTracked) {
              if (Array.isArray(dataTracked)) {
                dataTracked.forEach((dt) => {
                  if (!dt.authorID) {
                    dt.authorID = dataFirstEditor;
                  }
                });
              } else {
                if (!dataTracked.authorID) {
                  dataTracked.authorID = dataFirstEditor;
                }
              }
            }

            return dataTracked;
          } catch (e) {
            return null;
          }
        },
        renderHTML: (attributes) => {
          if (!attributes.dataTracked) return {};
          return { 'data-tracked': JSON.stringify(attributes.dataTracked) };
        }
      },

      dataFirstEditor: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-first-editor'),
        renderHTML: (attributes) => {
          let dataFirstEditor = attributes.dataFirstEditor;

          if (!dataFirstEditor && attributes.dataTracked) {
            let authorId, createdAt, changeId;

            if (Array.isArray(attributes.dataTracked) && attributes.dataTracked.length > 0) {
              const firstTrack = attributes.dataTracked[0];
              authorId = firstTrack.authorID;
              createdAt = firstTrack.createdAt;
              changeId = firstTrack.id;
            } else if (attributes.dataTracked.authorID) {
              authorId = attributes.dataTracked.authorID;
              createdAt = attributes.dataTracked.createdAt;
              changeId = attributes.dataTracked.id;
            }

            if (authorId && createdAt && changeId) {
              dataFirstEditor = JSON.stringify({
                authorId: authorId,
                createdAt: createdAt,
                changeId: changeId
              });
            }
          }

          if (!dataFirstEditor) return {};
          return { 'data-first-editor': dataFirstEditor };
        }
      },

      id: {
        default: null,
        parseHTML: (element) => element.getAttribute('id'),
        renderHTML: (attributes) => {
          let id = attributes.id;
          if (!id && attributes.dataTracked) {
            if (Array.isArray(attributes.dataTracked) && attributes.dataTracked.length > 0) {
              id = attributes.dataTracked[0].id;
            } else if (attributes.dataTracked.id) {
              id = attributes.dataTracked.id;
            }
          }

          if (!id) return {};
          return { id: id };
        }
      }
    };
  },

  addCommands() {
    return {
      ...this.parent?.(),

      deleteSelection: () => (props: CommandProps) => {
        const { state, dispatch, tr } = props;
        const { selection } = state;

        if (selection instanceof NodeSelection && selection.node.type.name === 'image') {
          if (dispatch) {
            dispatch(tr.deleteSelection());
          }
          return true;
        }

        const parentCommand = this.parent?.()?.deleteSelection;
        if (parentCommand) {
          return parentCommand()(props);
        }
        return false;
      },

      deleteTrackedImage: () => (props: CommandProps) => {
        const { state, dispatch, tr } = props;
        const { selection } = state;

        if (selection instanceof NodeSelection && selection.node.type.name === 'image') {
          if (dispatch) {
            dispatch(tr.deleteSelection());
          }
          return true;
        }
        return false;
      }
    };
  }
});
