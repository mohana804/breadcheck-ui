import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { uniqueId } from 'lodash';
import styled from 'styled-components';

import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import useDynamic from '@/hooks/useDynamic';
import { setHasContract } from '@/redux/silces/dynamic/dynamicSlice';

import DynamicSidebarLeft from '../../../dashboard/DynamicSidebarLeft';
import DynamicSidebarRight from '../../../dashboard/DynamicSidebarRight';

const AppSider = styled('div')`
  position: relative;
  height: calc(100vh - 100px);
  box-shadow: 0px 10px 20px 0px ${(props) => props.theme.antd.colorBoxShadow};
`;

const getData = (prop: any) => {
  return prop?.data?.current?.type === 'canvas'
    ? { canvasId: prop?.id, ...prop?.data?.current }
    : (prop?.data?.current ?? {});
};

const createSpacer = (props: any) => {
  return {
    key: 'spacer',
    ...props
  };
};

export const DndContainerContext = (props: any) => {
  const { children } = props;

  const {
    isEditing,
    sidebarFieldsRegenKey,
    spacerInsertedRef,
    currentDragFieldRef,
    currentDragOverCanvasIdRef,
    setSidebarFieldsRegenKey,
    setActiveSidebarField,
    setActiveField,
    updateData,
    setEditing,
    setEditedData
  } = useDynamic();

  const dispatch = useAppDispatch();

  const isShowElements: any = useAppSelector((state) => state.dynamic.isShowElements);
  const isNavigator: any = useAppSelector((state) => state.dynamic.isNavigator);
  const isShowSettings: any = useAppSelector((state) => state.dynamic.isShowSettings);

  const cleanUp = () => {
    setActiveSidebarField(null);
    setActiveField(null);
    currentDragFieldRef.current = null;
    spacerInsertedRef.current = false;

    updateData((draft: any) => {
      draft.rows.forEach((row: any) => {
        row.canvases.forEach((canvas: any) => {
          canvas.fields = canvas.fields.filter((f: any) => f.key !== 'spacer');
        });
      });
    });
  };

  const handleDragStart = (e: any) => {
    if (isEditing) {
      setEditing(false);
      setEditedData(undefined);
    }

    const { active } = e;
    const activeData = getData(active);

    if (activeData.fromSidebar) {
      const { field } = activeData;
      setActiveSidebarField(field);
      currentDragFieldRef.current = {
        id: active.id,
        key: field.key,
        name: `${field.key}${Date.now()}`,
        ...field
      };
      return;
    }

    const { field, canvasId } = activeData;
    if (activeData?.type === 'container') {
      currentDragFieldRef.current = {
        ...activeData
      };
    } else if (field?.key !== 'spacer') {
      setActiveSidebarField(field);
      currentDragFieldRef.current = field;

      updateData((draft: any) => {
        draft.rows.forEach((row: any) => {
          row.canvases.forEach((canvas: any) => {
            if (canvas.id === canvasId) {
              const spacerIndex = canvas.fields.findIndex((f: any) => f.id === active.id);
              if (spacerIndex !== -1) {
                canvas.fields.splice(spacerIndex, 1, createSpacer({ id: active.id, canvasId }));
              }
            }
          });
        });
      });
    }
  };

  const handleDragOver = (e: any) => {
    const { active, over } = e;
    const overData = getData(over);
    const canvasId = overData?.canvasId || overData?.field?.canvasId;
    const overIndex = overData.index >= 0 ? overData.index : undefined;

    if (currentDragOverCanvasIdRef.current && currentDragOverCanvasIdRef.current !== canvasId) {
      updateData((draft: any) => {
        draft.rows.forEach((row: any) => {
          row.canvases.forEach((canvas: any) => {
            if (canvas.id === currentDragOverCanvasIdRef.current) {
              canvas.fields = canvas.fields.filter((f: any) => !f.id.includes('-spacer'));
            }
          });
        });
      });
    }

    currentDragOverCanvasIdRef.current = canvasId;

    if (currentDragFieldRef.current) {
      if (!spacerInsertedRef.current && currentDragFieldRef.current?.type !== 'container') {
        const spacer: any = createSpacer({
          id: active.id + uniqueId() + '-spacer',
          canvasId
        });

        spacerInsertedRef.current = true;

        updateData((draft: any) => {
          draft.rows.forEach((row: any) => {
            row.canvases.forEach((canvas: any) => {
              if (canvas.id === canvasId) {
                if (!canvas.fields.some((f: any) => f.id.includes('-spacer'))) {
                  canvas.fields = canvas.fields.filter((f: any) => !f.id.includes('-spacer'));

                  const nextIndex = overIndex >= 0 ? overIndex : canvas.fields.length;
                  canvas.fields.splice(nextIndex, 0, spacer);
                }
              }
            });
          });
        });
      } else if (!over) {
        updateData((draft: any) => {
          draft.rows.forEach((row: any) => {
            row.canvases.forEach((canvas: any) => {
              canvas.fields = canvas.fields.filter((f: any) => !f.id.includes('-spacer'));
            });
          });
          currentDragOverCanvasIdRef.current = null;
        });
      } else if (currentDragFieldRef.current?.type !== 'container') {
        updateData((draft: any) => {
          draft.rows.forEach((row: any) => {
            row.canvases.forEach((canvas: any) => {
              if (canvas.id === canvasId) {
                const spacerIndex = canvas.fields.findIndex((f: any) => f.id.includes('-spacer'));
                if (spacerIndex !== -1) {
                  const nextIndex = overIndex >= 0 ? overIndex : canvas.fields.length - 1;
                  if (nextIndex !== spacerIndex) {
                    canvas.fields = arrayMove(canvas.fields, spacerIndex, nextIndex);
                  }
                } else {
                  const spacerId = active.id + uniqueId() + '-spacer';
                  const spacer: any = createSpacer({ id: spacerId, canvasId });
                  canvas.fields = canvas.fields.filter((f: any) => !f.id.includes('-spacer'));

                  const nextIndex = overIndex >= 0 ? overIndex : canvas.fields.length;
                  canvas.fields.splice(nextIndex, 0, spacer);
                }
              }
            });
          });
        });
      }
    }
  };

  const handleDragEnd = (e: any) => {
    const { over } = e;
    const overData = getData(over);

    if (!over) {
      cleanUp();
    }

    if (overData.type === 'container' && currentDragFieldRef.current) {
      updateData((draft: any) => {
        const newIndex = overData.index;
        const oldIndex = draft.rows.findIndex((f: any) => f.id === currentDragFieldRef.current.id);

        if (oldIndex === -1 || oldIndex === newIndex) return;

        const [item] = draft.rows.splice(oldIndex, 1);

        draft.rows.splice(newIndex, 0, item);
      });
      return;
    }

    let nextField = currentDragFieldRef.current;
    if (nextField) {
      updateData((draft: any) => {
        let oldCanvasId: string | null = null;
        draft.rows.some((row: any) => {
          return row.canvases.some((canvas: any) => {
            if (canvas.fields.some((f: any) => f.id === nextField.id)) {
              oldCanvasId = canvas.id;
              const oldIndex = canvas.fields.findIndex((f: any) => f.id === nextField.id);

              if (oldIndex !== -1) {
                canvas.fields.splice(oldIndex, 1);
              }
            }
            return oldCanvasId !== null;
          });
        });

        draft.rows.some((row: any) => {
          return row.canvases.some((canvas: any) => {
            const spacerIndex = canvas.fields.findIndex((f: any) => f.key === 'spacer');
            nextField = {
              ...currentDragFieldRef?.current,
              id: currentDragFieldRef?.current?.id + uniqueId(),
              canvasId: canvas.id,
              rowId: row.id
            };
            if (nextField.key === 'contract') {
              dispatch(setHasContract(true));
            }
            if (spacerIndex !== -1) {
              canvas.fields.splice(spacerIndex, 1, nextField);
              return true;
            }
            return false;
          });
        });
      });
    }

    setSidebarFieldsRegenKey(Date.now());
    cleanUp();
  };

  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: {
      distance: 0.01
    }
  });
  const mouseSensor = useSensor(MouseSensor);
  const touchSensor = useSensor(TouchSensor);
  const keyboardSensor = useSensor(KeyboardSensor);

  const sensors = useSensors(mouseSensor, touchSensor, keyboardSensor, pointerSensor);

  return (
    <DndContext
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      autoScroll
      sensors={sensors}
    >
      {/* <Announcements /> */}
      {isShowElements && (
        <AppSider>
          <DynamicSidebarLeft fieldsRegKey={sidebarFieldsRegenKey} />
        </AppSider>
      )}
      {children}
      {(isShowSettings || isNavigator) && (
        <AppSider>
          <DynamicSidebarRight />
        </AppSider>
      )}
    </DndContext>
  );
};

export default DndContainerContext;
