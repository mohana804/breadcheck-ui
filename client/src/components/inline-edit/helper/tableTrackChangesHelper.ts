import { trackCommands, CHANGE_STATUS, TrackChangesStatus } from '@manuscripts/track-changes-plugin';
import { CellSelection } from '@tiptap/pm/tables';

export const handleTableCellReject = (
  editor: any,
  change: any,
  getChanges: () => void,
  setIsTracking: React.Dispatch<React.SetStateAction<boolean>> //eslint-disable-line
) => {
  const element = editor.view.dom.querySelector(`td[data-tracked*="${change.id}"], th[data-tracked*="${change.id}"]`);

  if (!element) return;

  const parentRow = element.closest('tr');
  const cellsInRow = parentRow ? parentRow.children.length : 0;

  if (cellsInRow === 1) {
    handleSingleCellRowReject(editor, element, change);
    return;
  }

  const nextCell = element.nextElementSibling;
  const prevCell = element.previousElementSibling;
  let targetCell = nextCell || prevCell;

  if (!targetCell) {
    if (parentRow) {
      const cellIndex = Array.from(parentRow.children).indexOf(element);
      const nextRow = parentRow.nextElementSibling || parentRow.previousElementSibling;
      if (nextRow && nextRow.children[cellIndex]) {
        targetCell = nextRow.children[cellIndex];
      }
    }
  }

  if (targetCell) {
    handleCellMerge(editor, element, targetCell, change, getChanges, setIsTracking);
  } else {
    try {
      trackCommands.setChangeStatuses(CHANGE_STATUS.rejected, [change.id])(
        editor.state,
        editor.view.dispatch,
        editor.view
      );
    } catch (fallbackError) {
      return;
    }
  }
};

const handleSingleCellRowReject = (editor: any, element: Element, change: any) => {
  const trackedElementsInCell = element.querySelectorAll('ins[data-tracked], del[data-tracked]');
  const trackedChangeIdsInCell: string[] = [];

  trackedElementsInCell.forEach((trackedEl: Element) => {
    const dataTracked = trackedEl.getAttribute('data-tracked');
    if (dataTracked) {
      try {
        const parsedData = JSON.parse(dataTracked);
        if (parsedData.id) {
          trackedChangeIdsInCell.push(parsedData.id);
        }
      } catch (error) {
        trackedChangeIdsInCell.push(dataTracked);
      }
    }
  });

  if (trackedChangeIdsInCell.length > 0) {
    try {
      trackCommands.setChangeStatuses(CHANGE_STATUS.rejected, trackedChangeIdsInCell)(
        editor.state,
        editor.view.dispatch,
        editor.view
      );
    } catch (error) {
      return;
    }
  }
  const cellPos = editor.view.posAtDOM(element, 0);
  if (cellPos !== null && cellPos !== undefined) {
    editor.chain().focus().setTextSelection(cellPos).run();

    setTimeout(() => {
      const table = element.closest('table');
      const totalRows = table ? table.querySelectorAll('tr').length : 0;

      if (totalRows <= 1) {
        if (editor.can().deleteTable()) {
          editor.chain().focus().deleteTable().run();
        } else if (editor.can().deleteRow()) {
          editor.chain().focus().deleteRow().run();
        } else {
          try {
            trackCommands.setChangeStatuses(CHANGE_STATUS.rejected, [change.id])(
              editor.state,
              editor.view.dispatch,
              editor.view
            );
          } catch (fallbackError) {
            return;
          }
        }
      } else {
        if (editor.can().deleteRow()) {
          editor.chain().focus().deleteRow().run();
        } else {
          try {
            trackCommands.setChangeStatuses(CHANGE_STATUS.rejected, [change.id])(
              editor.state,
              editor.view.dispatch,
              editor.view
            );
          } catch (fallbackError) {
            return;
          }
        }
      }
    }, 50);
  }
};

const handleCellMerge = (
  editor: any,
  element: Element,
  targetCell: Element,
  change: any,
  getChanges: () => void,
  setIsTracking: React.Dispatch<React.SetStateAction<boolean>> //eslint-disable-line
) => {
  const trackedElementsInCurrentCell = element.querySelectorAll('ins[data-tracked], del[data-tracked]');
  const trackedChangeIdsInCurrentCell: string[] = [];

  trackedElementsInCurrentCell.forEach((trackedEl: Element) => {
    const dataTracked = trackedEl.getAttribute('data-tracked');
    if (dataTracked) {
      try {
        const parsedData = JSON.parse(dataTracked);
        if (parsedData.id) {
          trackedChangeIdsInCurrentCell.push(parsedData.id);
        }
      } catch (error) {
        trackedChangeIdsInCurrentCell.push(dataTracked);
      }
    }
  });

  if (trackedChangeIdsInCurrentCell.length > 0) {
    try {
      trackCommands.setChangeStatuses(CHANGE_STATUS.rejected, trackedChangeIdsInCurrentCell)(
        editor.state,
        editor.view.dispatch,
        editor.view
      );
    } catch (error) {
      return;
    }
  }
  setTimeout(() => {
    setIsTracking(false);
    trackCommands.setTrackingStatus(TrackChangesStatus.disabled)(editor.state, editor.view.dispatch, editor.view);

    const cellPos = editor.view.posAtDOM(element, 0);
    const targetCellPos = editor.view.posAtDOM(targetCell, 0);

    if (cellPos !== null && cellPos !== undefined && targetCellPos !== null && targetCellPos !== undefined) {
      const $cellPos = editor.state.doc.resolve(cellPos);
      const $targetPos = editor.state.doc.resolve(targetCellPos);

      const cellSelection = CellSelection.create(
        editor.state.doc,
        $cellPos.before($cellPos.depth),
        $targetPos.before($targetPos.depth)
      );

      const tr = editor.state.tr.setSelection(cellSelection);
      editor.view.dispatch(tr);

      if (editor.can().mergeCells()) {
        editor.chain().focus().mergeCells().run();
      }

      setTimeout(() => {
        setIsTracking(true);
        trackCommands.setTrackingStatus(TrackChangesStatus.enabled)(editor.state, editor.view.dispatch, editor.view);
        getChanges();
      }, 50);
    }
  }, 50);
};

export const handleTableRowReject = (editor: any, change: any, changeIds: string[], getChanges: () => void) => {
  const rowElement = editor.view.dom.querySelector(`tr[data-tracked*="${change.id}"]`);
  if (!rowElement) return;

  const cellsInRow = rowElement.querySelectorAll('td[data-tracked], th[data-tracked]');
  const relatedCellChangeIds: string[] = [];

  cellsInRow.forEach((cell: Element) => {
    const cellDataTracked = cell.getAttribute('data-tracked');
    if (cellDataTracked) {
      try {
        const parsedCellData = JSON.parse(cellDataTracked);
        if (parsedCellData.id && changeIds.includes(parsedCellData.id)) {
          relatedCellChangeIds.push(parsedCellData.id);
        }
      } catch (error) {
        if (changeIds.includes(cellDataTracked)) {
          relatedCellChangeIds.push(cellDataTracked);
        }
      }
    }

    const trackedElementsInCell = cell.querySelectorAll('ins[data-tracked], del[data-tracked]');
    trackedElementsInCell.forEach((trackedEl: Element) => {
      const dataTracked = trackedEl.getAttribute('data-tracked');
      if (dataTracked) {
        try {
          const parsedData = JSON.parse(dataTracked);
          if (parsedData.id && changeIds.includes(parsedData.id)) {
            relatedCellChangeIds.push(parsedData.id);
          }
        } catch (error) {
          if (changeIds.includes(dataTracked)) {
            relatedCellChangeIds.push(dataTracked);
          }
        }
      }
    });
  });

  try {
    trackCommands.setTrackingStatus(TrackChangesStatus.disabled)(editor.state, editor.view.dispatch, editor.view);
  } catch (error) {
    console.log('error: ', error);
  }
  setTimeout(() => {
    if (relatedCellChangeIds.length > 0) {
      try {
        trackCommands.setChangeStatuses(CHANGE_STATUS.rejected, relatedCellChangeIds)(
          editor.state,
          editor.view.dispatch,
          editor.view
        );
      } catch (error) {
        return;
      }
    }
    const firstCellInRow = rowElement.querySelector('td, th');
    if (firstCellInRow) {
      const cellPos = editor.view.posAtDOM(firstCellInRow, 0);
      if (cellPos !== null && cellPos !== undefined) {
        editor.chain().focus().setTextSelection(cellPos).run();

        setTimeout(() => {
          const table = rowElement.closest('table');
          const totalRows = table ? table.querySelectorAll('tr').length : 0;

          if (totalRows <= 1) {
            if (editor.can().deleteTable()) {
              editor.chain().focus().deleteTable().run();
            } else {
              if (editor.can().deleteRow()) {
                editor.chain().focus().deleteRow().run();
              }
            }
          } else {
            if (editor.can().deleteRow()) {
              editor.chain().focus().deleteRow().run();
            }
          }

          setTimeout(() => {
            try {
              trackCommands.setTrackingStatus(TrackChangesStatus.enabled)(
                editor.state,
                editor.view.dispatch,
                editor.view
              );

              setTimeout(() => {
                getChanges();
              }, 100);
            } catch (error) {
              return;
            }
          }, 100);
        }, 50);
      }
    } else {
      try {
        trackCommands.setChangeStatuses(CHANGE_STATUS.rejected, [change.id])(
          editor.state,
          editor.view.dispatch,
          editor.view
        );
      } catch (error) {
        return;
      }
      setTimeout(() => {
        try {
          trackCommands.setTrackingStatus(TrackChangesStatus.enabled)(editor.state, editor.view.dispatch, editor.view);

          setTimeout(() => {
            getChanges();
          }, 100);
        } catch (error) {
          return;
        }
      }, 100);
    }
  }, 50);
};

export const handleTableCellAccept = (
  editor: any,
  change: any,
  getChanges: () => void,
  setIsTracking: React.Dispatch<React.SetStateAction<boolean>> //eslint-disable-line
) => {
  const element = editor.view.dom.querySelector(`td[data-tracked*="${change.id}"], th[data-tracked*="${change.id}"]`);

  if (!element) return;

  const trackedElementsInCell = element.querySelectorAll('ins[data-tracked], del[data-tracked]');
  const trackedChangeIdsInCell: string[] = [];

  trackedElementsInCell.forEach((trackedEl: Element) => {
    const dataTracked = trackedEl.getAttribute('data-tracked');
    if (dataTracked) {
      try {
        const parsedData = JSON.parse(dataTracked);
        if (parsedData.id) {
          trackedChangeIdsInCell.push(parsedData.id);
        }
      } catch (error) {
        trackedChangeIdsInCell.push(dataTracked);
      }
    }
  });

  if (trackedChangeIdsInCell.length > 0) {
    try {
      trackCommands.setChangeStatuses(CHANGE_STATUS.accepted, trackedChangeIdsInCell)(
        editor.state,
        editor.view.dispatch,
        editor.view
      );
    } catch (error) {
      return;
    }
  }

  try {
    trackCommands.setChangeStatuses(CHANGE_STATUS.accepted, [change.id])(
      editor.state,
      editor.view.dispatch,
      editor.view
    );

    setTimeout(() => {
      getChanges();
    }, 50);
  } catch (error) {
    return;
  }
};

export const handleTableRowAccept = (editor: any, change: any, changeIds: string[], getChanges: () => void) => {
  const rowElement = editor.view.dom.querySelector(`tr[data-tracked*="${change.id}"]`);
  if (!rowElement) return;

  const allRelatedIds: string[] = [];
  const trackedElements = rowElement.querySelectorAll('[data-tracked]');
  trackedElements.forEach((element: Element) => {
    const dataTracked = element.getAttribute('data-tracked');
    if (dataTracked) {
      try {
        const parsed = JSON.parse(dataTracked);

        if (Array.isArray(parsed)) {
          parsed.forEach((item: any) => {
            if (item && item.id) {
              allRelatedIds.push(item.id);
            }
          });
        } else if (parsed && parsed.id) {
          allRelatedIds.push(parsed.id);
        }
      } catch (error) {
        allRelatedIds.push(dataTracked);
      }
    }
  });

  if (allRelatedIds.length > 0) {
    try {
      trackCommands.setChangeStatuses(CHANGE_STATUS.accepted, allRelatedIds)(
        editor.state,
        editor.view.dispatch,
        editor.view
      );
    } catch (error) {
      return;
    }
  }

  try {
    trackCommands.setChangeStatuses(CHANGE_STATUS.accepted, [change.id])(
      editor.state,
      editor.view.dispatch,
      editor.view
    );
  } catch (error) {
    return;
  }

  setTimeout(() => {
    getChanges();
  }, 100);
};

export const handleTableAccept = (editor: any, tableNode: any, getChanges: () => void) => {
  if (!tableNode || !tableNode.content || !Array.isArray(tableNode.content.content)) return;

  let tableChangeId: string | null = null;
  if (tableNode.attrs && tableNode.attrs.dataFirstEditor) {
    try {
      const parsed = JSON.parse(tableNode.attrs.dataFirstEditor);
      if (parsed && parsed.changeId) {
        tableChangeId = parsed.changeId;
      }
    } catch (error) {
      console.log('error: ', error);
    }
  }
  if (!tableChangeId && tableNode.attrs && tableNode.attrs.dataTracked) {
    try {
      const tracked = Array.isArray(tableNode.attrs.dataTracked)
        ? tableNode.attrs.dataTracked
        : JSON.parse(tableNode.attrs.dataTracked);
      if (Array.isArray(tracked) && tracked.length > 0 && tracked[0].id) {
        tableChangeId = tracked[0].id;
      } else if (tracked && tracked.id) {
        tableChangeId = tracked.id;
      }
    } catch (error) {
      return;
    }
  }
  if (tableChangeId) {
    try {
      trackCommands.setChangeStatuses(CHANGE_STATUS.accepted, [tableChangeId])(
        editor.state,
        editor.view.dispatch,
        editor.view
      );
    } catch {
      return;
    }
  }

  tableNode.content.content.forEach((rowNode: any) => {
    if (!rowNode || !rowNode.attrs) return;
    let rowChangeId: string | null = null;
    if (rowNode.attrs.dataFirstEditor) {
      try {
        const parsed = JSON.parse(rowNode.attrs.dataFirstEditor);
        if (parsed && parsed.changeId) {
          rowChangeId = parsed.changeId;
        }
      } catch {
        return;
      }
    }
    if (!rowChangeId && rowNode.attrs.dataTracked) {
      try {
        const tracked = Array.isArray(rowNode.attrs.dataTracked)
          ? rowNode.attrs.dataTracked
          : JSON.parse(rowNode.attrs.dataTracked);
        if (Array.isArray(tracked) && tracked.length > 0 && tracked[0].id) {
          rowChangeId = tracked[0].id;
        } else if (tracked && tracked.id) {
          rowChangeId = tracked.id;
        }
      } catch {
        return;
      }
    }
    if (rowChangeId) {
      handleTableRowAccept(editor, { id: rowChangeId }, [rowChangeId], () => {});
    }
    getChanges();
  });
};
