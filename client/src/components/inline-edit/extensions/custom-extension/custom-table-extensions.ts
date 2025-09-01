import Table from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';

export const CustomTable = Table.extend({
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
      border: {
        default: null,
        parseHTML: (element) => element.getAttribute('border'),
        renderHTML: (attributes) => {
          if (!attributes.border) return {};
          return { border: attributes.border };
        }
      },
      cellspacing: {
        default: null,
        parseHTML: (element) => element.getAttribute('cellspacing'),
        renderHTML: (attributes) => {
          if (!attributes.cellspacing) return {};
          return { cellspacing: attributes.cellspacing };
        }
      },
      cellpadding: {
        default: null,
        parseHTML: (element) => element.getAttribute('cellpadding'),
        renderHTML: (attributes) => {
          if (!attributes.cellpadding) return {};
          return { cellpadding: attributes.cellpadding };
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
          const htmlAttrs: Record<string, string> = {};
          if (attributes.dataTracked) {
            htmlAttrs['data-tracked'] = JSON.stringify(attributes.dataTracked);
          }
          return htmlAttrs;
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
          if (!attributes.id) return {};
          return { id: attributes.id };
        }
      }
    };
  }
});

export const CustomTableCell = TableCell.extend({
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
      colspan: {
        default: 1,
        parseHTML: (element) => {
          const colspan = element.getAttribute('colspan');
          return colspan ? parseInt(colspan, 10) : 1;
        }
      },
      rowspan: {
        default: 1,
        parseHTML: (element) => {
          const rowspan = element.getAttribute('rowspan');
          return rowspan ? parseInt(rowspan, 10) : 1;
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
  }
});

export const CustomTableHeader = TableHeader.extend({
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
      colspan: {
        default: 1,
        parseHTML: (element) => {
          const colspan = element.getAttribute('colspan');
          return colspan ? parseInt(colspan, 10) : 1;
        }
      },
      rowspan: {
        default: 1,
        parseHTML: (element) => {
          const rowspan = element.getAttribute('rowspan');
          return rowspan ? parseInt(rowspan, 10) : 1;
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
  }
});

export const CustomTableRow = TableRow.extend({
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
          if (!attributes.id) return {};
          return { id: attributes.id };
        }
      }
    };
  }
});
