import { TrackedAttrs } from '@manuscripts/track-changes-plugin';
import { Mark } from '@tiptap/core';

export const TrackedInsert = Mark.create({
  name: 'tracked_insert',

  excludes: 'tracked_insert tracked_delete',
  inclusive() {
    return false;
  },

  addAttributes() {
    return {
      dataTracked: {
        default: null as TrackedAttrs | null
      },
      dataFirstEditor: {
        default: null
      },
      id: {
        default: null
      }
    };
  },
  parseHTML() {
    return [
      {
        tag: 'ins',
        getAttrs: (node) => {
          try {
            const dataTrackedStr = node.getAttribute('data-tracked');
            const dataFirstEditor = node.getAttribute('data-first-editor');
            const id = node.getAttribute('id');
            let dataTracked = dataTrackedStr ? JSON.parse(dataTrackedStr) : null;

            if (dataFirstEditor && dataTracked) {
              if (Array.isArray(dataTracked)) {
                dataTracked.forEach((dt) => (dt.authorID = dataFirstEditor));
              } else {
                dataTracked.authorID = dataFirstEditor;
              }
            }

            return {
              dataTracked,
              dataFirstEditor,
              id
            };
          } catch (e) {
            return { dataTracked: null };
          }
        }
      }
    ];
  },
  renderHTML({ HTMLAttributes, mark }) {
    const dataTracked: TrackedAttrs | undefined = mark.attrs.dataTracked;
    const dataFirstEditor = mark.attrs.dataFirstEditor;
    let id = mark.attrs.id;
    if (!id) id = Date.now().toString();
    const { status = 'pending' } = dataTracked || {};

    return [
      'ins',
      {
        ...HTMLAttributes,
        id,
        class: `inserted ${status}`,
        'data-tracked': dataTracked ? JSON.stringify(dataTracked) : undefined,
        ...(dataFirstEditor ? { 'data-first-editor': dataFirstEditor } : {})
      }
    ];
  }
});

export const TrackedDelete = Mark.create({
  name: 'tracked_delete',

  excludes: 'tracked_insert tracked_delete',
  inclusive() {
    return false;
  },

  addAttributes() {
    return {
      dataTracked: {
        default: null as TrackedAttrs | null
      },
      dataFirstEditor: {
        default: null
      },
      id: {
        default: null
      }
    };
  },

  parseHTML() {
    return [
      {
        tag: 'del',
        getAttrs: (node) => {
          try {
            const dataTrackedStr = node.getAttribute('data-tracked');
            const dataFirstEditor = node.getAttribute('data-first-editor');
            const id = node.getAttribute('id');
            let dataTracked = dataTrackedStr ? JSON.parse(dataTrackedStr) : null;

            if (dataFirstEditor && dataTracked) {
              if (Array.isArray(dataTracked)) {
                dataTracked.forEach((dt) => (dt.authorID = dataFirstEditor));
              } else {
                dataTracked.authorID = dataFirstEditor;
              }
            }

            return {
              dataTracked,
              dataFirstEditor,
              id
            };
          } catch (e) {
            return { dataTracked: null };
          }
        }
      }
    ];
  },
  renderHTML({ HTMLAttributes, mark }) {
    const dataTracked: TrackedAttrs | undefined = mark.attrs.dataTracked;
    const dataFirstEditor = mark.attrs.dataFirstEditor;
    let id = mark.attrs.id;
    if (!id) id = Date.now().toString();
    const { status = 'pending' } = dataTracked || {};

    return [
      'del',
      {
        ...HTMLAttributes,
        id,
        class: `deleted ${status}`,
        'data-tracked': dataTracked ? JSON.stringify(dataTracked) : undefined,
        ...(dataFirstEditor ? { 'data-first-editor': dataFirstEditor } : {})
      }
    ];
  }
});
