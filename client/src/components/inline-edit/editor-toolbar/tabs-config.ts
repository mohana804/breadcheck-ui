import { Editor } from '@tiptap/react';

import { runWithoutTracking } from '../utils/trackChangesUtils';

/*eslint-disable*/
export interface ToolbarButtonConfig {
  id: string;
  title: string;
  icon: string;
  isActive?: (editor: Editor, value?: string) => boolean;
  disabled?: (editor: Editor) => boolean;
  onClick: (editor: Editor, value?: string) => void;
  group:
    | 'history'
    | 'link'
    | 'format'
    | 'list'
    | 'align'
    | 'table'
    | 'color'
    | 'special'
    | 'clipboard'
    | 'new_comment'
    | 'compare'
    | 'version_review';
  type?: 'switch' | 'colorPicker' | 'popover' | 'button' | 'dropdown';
  switchProps?: {
    checked: boolean;
    checkedChildren: React.ReactNode;
    unCheckedChildren: React.ReactNode;
  };
  options?: Array<{
    label: string;
    value: string;
  }>;
  iconSize?: number;
}
/*eslint-enable*/

export interface TabConfig {
  id: string;
  label: string;
  groups: TabGroup[];
  hidden?: boolean;
}

export interface TabGroup {
  id: string;
  label: string;
  buttons: ToolbarButtonConfig[];
  hidden?: boolean;
}

export const getTabsConfig = (
  toggleTracking: () => void,
  setLink: () => void,
  editMode: 'online-edit' | 'normal' = 'normal',
  isTracking: boolean,
  setIsTracking: (value: boolean) => void, //eslint-disable-line
  openRightSidebarTab: any,
  setLeftSidebar: any,
  leftSidebar: any
): TabConfig[] => {
  const insertTableWithClass = (editor: Editor) => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              const tables = element.tagName === 'TABLE' ? [element] : element.querySelectorAll('table');

              tables.forEach((table) => {
                if (!table.classList.contains('tiptap-editor-table')) {
                  table.classList.add('tiptap-editor-table');
                }
              });
            }
          });
        }
      });
    });

    observer.observe(editor.view.dom, {
      childList: true,
      subtree: true
    });

    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();

    setTimeout(() => {
      observer.disconnect();

      const editorElement = editor.view.dom;
      const allTables = editorElement.querySelectorAll('table');

      if (allTables.length > 0) {
        const lastTable = allTables[allTables.length - 1] as HTMLTableElement;

        if (!lastTable.classList.contains('tiptap-editor-table')) {
          lastTable.classList.add('tiptap-editor-table');
        }
      }
    }, 300);
  };

  return [
    {
      id: 'home',
      label: 'Home',
      groups: [
        {
          id: 'clipboard',
          label: 'Clipboard',
          buttons: [
            {
              id: 'cut',
              title: 'Cut',
              icon: '/inline-edit/cut.svg',
              disabled: (editor) => editor.state.selection.empty,
              onClick: async (editor) => {
                const { from, to } = editor.state.selection;
                if (from === to) return;

                try {
                  const selectedContent = editor.state.doc.textBetween(from, to);
                  await navigator.clipboard.writeText(selectedContent);
                  editor.chain().focus().deleteSelection().run();
                } catch (err) {
                  console.log('Failed to cut:', err);
                }
              },
              group: 'clipboard'
            },
            {
              id: 'copy',
              title: 'Copy',
              icon: '/inline-edit/copy.svg',
              disabled: (editor) => editor.state.selection.empty,
              onClick: async (editor) => {
                const { from, to } = editor.state.selection;
                if (from === to) return;

                try {
                  const selectedContent = editor.state.doc.textBetween(from, to);
                  await navigator.clipboard.writeText(selectedContent);
                } catch (err) {
                  console.log('Failed to copy:', err);
                }
              },
              group: 'clipboard'
            },
            {
              id: 'paste',
              title: 'Paste',
              icon: '/inline-edit/paste.svg',
              onClick: async (editor) => {
                try {
                  const text = await navigator.clipboard.readText();
                  editor.chain().focus().insertContent(text).run();
                } catch (err) {
                  console.log('Failed to paste:', err);
                }
              },
              group: 'clipboard'
            },
            {
              id: 'undo',
              title: 'Undo',
              icon: '/inline-edit/undo.svg',
              disabled: (editor) => !editor.can().undo(),
              onClick: (editor) => editor.chain().focus().undo().run(),
              group: 'history'
            },
            {
              id: 'redo',
              title: 'Redo',
              icon: '/inline-edit/redo.svg',
              disabled: (editor) => !editor.can().redo(),
              onClick: (editor) => editor.chain().focus().redo().run(),
              group: 'history'
            }
          ]
        },
        {
          id: 'font',
          label: 'Font',
          buttons: [
            {
              id: 'fontFamily',
              title: 'Font Family',
              icon: '/inline-edit/font-family.svg',
              type: 'dropdown',
              options: [
                { label: 'Reddit Sans (Default)', value: 'Reddit Sans' },
                { label: 'Arial', value: 'Arial' },
                { label: 'Helvetica', value: 'Helvetica' },
                { label: 'Times New Roman', value: 'Times New Roman' },
                { label: 'Georgia', value: 'Georgia' },
                { label: 'Verdana', value: 'Verdana' },
                { label: 'Roboto', value: 'Roboto' },
                { label: 'Open Sans', value: 'Open Sans' },
                { label: 'Lato', value: 'Lato' },
                { label: 'Montserrat', value: 'Montserrat' }
              ],
              onClick: (editor, value) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  if (value) {
                    editor.chain().focus().setFontFamily(value).run();
                  } else {
                    editor.chain().focus().unsetFontFamily().run();
                  }
                });
              },
              isActive: (editor, value) => editor.isActive('textStyle', { fontFamily: value }),
              group: 'format'
            },
            {
              id: 'fontSize',
              title: 'Font Size',
              icon: '/inline-edit/font-size.svg',
              type: 'dropdown',
              options: [
                { label: '8px', value: '8' },
                { label: '10px', value: '10' },
                { label: '12px', value: '12' },
                { label: '14px', value: '14' },
                { label: '16px', value: '16' },
                { label: '18px', value: '18' },
                { label: '20px', value: '20' },
                { label: '24px', value: '24' },
                { label: '28px', value: '28' },
                { label: '32px', value: '32' },
                { label: '36px', value: '36' },
                { label: '48px', value: '48' }
              ],
              onClick: (editor, value) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  if (value) {
                    editor.chain().focus().setMark('fontSize', { size: value }).run();
                    (editor as any)._userSetFontSize = true;
                  } else {
                    editor.chain().focus().unsetMark('fontSize').run();
                    (editor as any)._userSetFontSize = false;
                  }
                });
              },
              isActive: (editor, value) => {
                return (editor as any)._userSetFontSize && editor.isActive('fontSize', { size: value });
              },
              group: 'format'
            },
            {
              id: 'bold',
              title: 'Bold',
              icon: '/inline-edit/bold.svg',
              isActive: (editor) => editor.isActive('bold'),
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().toggleBold().run();
                });
              },
              group: 'format'
            },
            {
              id: 'italic',
              title: 'Italic',
              icon: '/inline-edit/italic.svg',
              isActive: (editor) => editor.isActive('italic'),
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().toggleItalic().run();
                });
              },
              group: 'format'
            },
            {
              id: 'underline',
              title: 'Underline',
              icon: '/inline-edit/underline.svg',
              isActive: (editor) => editor.isActive('underline'),
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().toggleUnderline().run();
                });
              },
              group: 'format'
            }
          ]
        },
        {
          id: 'colors',
          label: 'Colors',
          buttons: [
            {
              id: 'color',
              title: 'Text Color',
              icon: '/inline-edit/color.svg',
              type: 'colorPicker',
              onClick: (editor, value) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  if (value) {
                    editor.chain().focus().setColor(value).run();
                  } else {
                    editor.chain().focus().unsetColor().run();
                  }
                });
              },
              group: 'color'
            },
            {
              id: 'highlight',
              title: 'Highlight',
              icon: '/inline-edit/highlight.svg',
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().toggleHighlight().run();
                });
              },
              isActive: (editor) => editor.isActive('highlight'),
              group: 'color'
            }
          ]
        },
        {
          id: 'paragraph',
          label: 'Paragraph',
          buttons: [
            {
              id: 'bulletList',
              title: 'Bullets',
              icon: '/inline-edit/bullet-list.svg',
              isActive: (editor) => editor.isActive('bulletList'),
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().toggleBulletList().run();
                });
              },
              group: 'list'
            },
            {
              id: 'orderedList',
              title: 'Numbering',
              icon: '/inline-edit/order-list.svg',
              isActive: (editor) => editor.isActive('orderedList'),
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().toggleOrderedList().run();
                });
              },
              group: 'list'
            },
            {
              id: 'alignLeft',
              title: 'Align Left',
              icon: '/inline-edit/align-left.svg',
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().setTextAlign('left').run();
                });
              },
              group: 'align'
            },
            {
              id: 'alignCenter',
              title: 'Center',
              icon: '/inline-edit/align-center.svg',
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().setTextAlign('center').run();
                });
              },
              group: 'align'
            },
            {
              id: 'alignRight',
              title: 'Align Right',
              icon: '/inline-edit/align-right.svg',
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().setTextAlign('right').run();
                });
              },
              group: 'align'
            }
          ]
        }
      ]
    },
    {
      id: 'insert',
      label: 'Insert',
      groups: [
        {
          id: 'links',
          label: 'Links',
          buttons: [
            {
              id: 'link',
              title: 'Link',
              icon: '/inline-edit/link.svg',
              isActive: (editor) => editor.isActive('link'),
              onClick: () => setLink(),
              group: 'link'
            },
            {
              id: 'unlink',
              title: 'Remove Link',
              icon: '/inline-edit/unlink.svg',
              disabled: (editor) => !editor.isActive('link'),
              onClick: (editor) => editor.chain().focus().unsetLink().run(),
              group: 'link'
            }
          ]
        },
        {
          id: 'text',
          label: 'Text',
          buttons: [
            {
              id: 'blockquote',
              title: 'Quote Block',
              icon: '/inline-edit/quote.svg',
              isActive: (editor) => editor.isActive('blockquote'),
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().toggleBlockquote().run();
                });
              },
              group: 'format'
            },
            {
              id: 'code',
              title: 'Code',
              icon: '/inline-edit/code.svg',
              isActive: (editor) => editor.isActive('code'),
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().toggleCode().run();
                });
              },
              group: 'format'
            }
          ]
        },
        {
          id: 'document',
          label: 'Document',
          buttons: [
            {
              id: 'horizontalRule',
              title: 'Horizontal Rule',
              icon: '/inline-edit/horizontal-rule.svg',
              onClick: (editor) => {
                runWithoutTracking(editor, isTracking, setIsTracking, () => {
                  editor.chain().focus().setHorizontalRule().run();
                });
              },
              group: 'format'
            },
            {
              id: 'insertDate',
              title: 'Insert Date',
              icon: '/inline-edit/calendar.svg',
              onClick: (editor) => {
                const currentDate = new Date().toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit'
                });
                editor.chain().focus().insertContent(currentDate).run();
              },
              group: 'format'
            },
            {
              id: 'insertTime',
              title: 'Insert Time',
              icon: '/inline-edit/clock.svg',
              onClick: (editor) => {
                const currentTime = new Date().toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit'
                });
                editor.chain().focus().insertContent(currentTime).run();
              },
              group: 'format'
            }
          ]
        }
      ]
    },
    {
      id: 'review',
      label: 'Review',
      groups: [
        {
          id: 'tracking',
          label: 'Tracking',
          buttons: [
            {
              id: 'tracking',
              title: 'Tracking',
              icon: '/inline-edit/track-changes-document.svg',
              //eslint-disable-next-line
              onClick: (editor) => {
                localStorage.removeItem('isReviewingVersion');
                openRightSidebarTab((prev: any) => {
                  if (!prev?.open || prev?.tab !== 'track-changes') {
                    return 'track-changes';
                  }
                  return null;
                });
              },
              group: 'special',
              iconSize: 25
            },
            {
              id: 'settings',
              title: 'Track Changes Settings',
              icon: '/inline-edit/setting-track-changes.svg',
              onClick: () => {},
              group: 'special'
            },
            {
              id: 'trackChanges',
              title: 'Track Changes',
              icon: '/inline-edit/track-changes.svg',
              type: 'switch',
              switchProps: {
                checked: isTracking,
                checkedChildren: 'On',
                unCheckedChildren: 'Off'
              },
              onClick: () => toggleTracking(),
              group: 'special'
            }
          ],
          hidden: editMode === 'online-edit'
        },
        {
          id: 'new_comment',
          label: 'New Comment',
          buttons: [
            {
              id: 'newComment',
              title: 'New Comment',
              icon: '/inline-edit/new-comment.svg',
              //eslint-disable-next-line
              onClick: (editor) => {
                openRightSidebarTab((prev: any) => {
                  if (!prev?.open || prev?.tab !== 'comments') {
                    return 'comments';
                  }
                  return null;
                });
              },
              group: 'new_comment'
            }
          ]
        },
        {
          id: 'compare',
          label: 'Compare',
          buttons: [
            {
              id: 'compare',
              title: 'Compare',
              icon: '/inline-edit/compare.svg',
              onClick: () => {
                setLeftSidebar(
                  leftSidebar.open && leftSidebar.type === 'compare' ? { open: false } : { open: true, type: 'compare' }
                );
              },
              group: 'compare',
              iconSize: 25
            }
          ],
          hidden: editMode === 'online-edit'
        }
      ]
    },
    {
      id: 'table',
      label: 'Table',
      groups: [
        {
          id: 'insert_table',
          label: 'Insert',
          buttons: [
            {
              id: 'insertTable',
              title: 'Insert Table',
              icon: '/inline-edit/table.svg',
              onClick: (editor) => insertTableWithClass(editor),
              group: 'table',
              iconSize: 15
            }
          ]
        },
        {
          id: 'rows_columns',
          label: 'Rows & Columns',
          buttons: [
            {
              id: 'addColumnBefore',
              title: 'Insert Column Left',
              icon: '/inline-edit/add-column.svg',
              onClick: (editor) => editor.chain().focus().addColumnBefore().run(),
              disabled: (editor) => !editor.can().addColumnBefore(),
              group: 'table',
              iconSize: 15
            },
            {
              id: 'addColumnAfter',
              title: 'Insert Column Right',
              icon: '/inline-edit/add-column.svg',
              onClick: (editor) => editor.chain().focus().addColumnAfter().run(),
              disabled: (editor) => !editor.can().addColumnAfter(),
              group: 'table',
              iconSize: 15
            },
            {
              id: 'deleteColumn',
              title: 'Delete Column',
              icon: '/inline-edit/delete-column.svg',
              onClick: (editor) => {
                editor.chain().focus().deleteColumn().run();
              },
              disabled: (editor) => !editor.can().deleteColumn(),
              group: 'table',
              iconSize: 15
            },
            {
              id: 'addRowBefore',
              title: 'Insert Row Above',
              icon: '/inline-edit/add-row.svg',
              onClick: (editor) => editor.chain().focus().addRowBefore().run(),
              disabled: (editor) => !editor.can().addRowBefore(),
              group: 'table',
              iconSize: 15
            },
            {
              id: 'addRowAfter',
              title: 'Insert Row Below',
              icon: '/inline-edit/add-row.svg',
              onClick: (editor) => editor.chain().focus().addRowAfter().run(),
              disabled: (editor) => !editor.can().addRowAfter(),
              group: 'table',
              iconSize: 15
            },
            {
              id: 'deleteRow',
              title: 'Delete Row',
              icon: '/inline-edit/delete-row.svg',
              onClick: (editor) => {
                editor.chain().focus().deleteRow().run();
              },
              disabled: (editor) => !editor.can().deleteRow(),
              group: 'table',
              iconSize: 15
            }
          ]
        },
        {
          id: 'merge',
          label: 'Merge',
          buttons: [
            {
              id: 'mergeCells',
              title: 'Merge Cells',
              icon: '/inline-edit/merge-cells.svg',
              onClick: (editor) => editor.chain().focus().mergeCells().run(),
              disabled: (editor) => !editor.can().mergeCells(),
              group: 'table',
              iconSize: 15
            },
            {
              id: 'splitCell',
              title: 'Split Cell',
              icon: '/inline-edit/split-cell.svg',
              onClick: (editor) => editor.chain().focus().splitCell().run(),
              disabled: (editor) => !editor.can().splitCell(),
              group: 'table',
              iconSize: 15
            }
          ]
        },

        {
          id: 'table_actions',
          label: 'Table',
          buttons: [
            {
              id: 'deleteTable',
              title: 'Delete Table',
              icon: '/inline-edit/delete-row.svg',
              onClick: (editor) => {
                editor.chain().focus().deleteTable().run();
              },
              disabled: (editor) => !editor.can().deleteTable(),
              group: 'table',
              iconSize: 15
            }
          ]
        }
      ]
    },
    {
      id: 'contract',
      label: 'Fields',
      groups: [
        {
          id: 'contract',
          label: 'Contract',
          buttons: [
            {
              id: 'contractFields',
              title: 'Insert Field',
              icon: '/icons/menu/contracts.svg',
              isActive: () => leftSidebar.open && leftSidebar.type === 'contract',
              onClick: () =>
                setLeftSidebar(
                  leftSidebar.open && leftSidebar.type === 'contract'
                    ? { open: false }
                    : { open: true, type: 'contract' }
                ),
              group: 'special'
            }
          ],
          hidden: editMode === 'online-edit'
        },
        {
          id: 'clause',
          label: 'Clause',
          buttons: [
            {
              id: 'clauses',
              title: 'Insert Clause',
              icon: '/icons/menu/clause.svg',
              isActive: () => leftSidebar.open && leftSidebar.type === 'clause',
              onClick: () =>
                setLeftSidebar(
                  leftSidebar.open && leftSidebar.type === 'clause' ? { open: false } : { open: true, type: 'clause' }
                ),
              group: 'special'
            },
            {
              id: 'clause-history',
              title: 'Clause History',
              icon: '/inline-edit/clause-history.svg',
              onClick: () => {
                openRightSidebarTab((prev: any) => {
                  if (!prev?.open || prev?.tab !== 'clause-history') {
                    return 'clause-history';
                  }
                  return null;
                });
              },
              group: 'special'
            }
          ]
        }
      ]
    }
  ];
};
