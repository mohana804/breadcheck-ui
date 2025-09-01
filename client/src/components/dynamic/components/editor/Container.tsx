/* eslint-disable react/display-name */
import React, { useCallback, useMemo } from 'react';

import { AnimateLayoutChanges, defaultAnimateLayoutChanges, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { theme } from 'antd';
import styled from 'styled-components';

import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import useDynamic from '@/hooks/useDynamic';
import { setHasContract, setIsShowElements } from '@/redux/silces/dynamic/dynamicSlice';

import { Handle } from './Handle';
import { renderers } from './RenderFields';

const StyledItem = styled('li')`
  @keyframes fadeIn {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }

  &.fadeIn {
    animation: fadeIn 500ms ease;
  }

  .styled-handle {
    position: absolute;
    top: -30px;
    opacity: 0;
    visibility: hidden;
    transition:
      opacity 0.3s ease,
      visibility 0.3s ease;
  }

  &:hover {
    .styled-handle {
      opacity: 1;
      visibility: visible;
    }
  }
`;

const StyledSpace = styled('div')`
  width: 100%;
  height: 100px;
  padding: 12px;
  border-radius: 8px;
  opacity: 0.5;
  color: ${(props) => props.theme.antd.colorPrimary};
  background: ${(props) => props.theme.antd.colorPrimaryBGHover};
`;

const StyledCanvas = styled('div')`
  display: flex;
  flex-direction: column;
  grid-auto-rows: max-content;
  overflow: hidden;
  box-sizing: border-box;
  appearance: none;
  outline: none;
  transition: background-color 350ms ease;
  border-radius: 8px;
  transition: border-color 0.3s;
  border: 2px dashed ${(props) => props.theme.antd.colorBorder};

  & > ul {
    display: grid;
    min-height: 100px;
    grid-gap: 10px;
    grid-template-columns: repeat(var(--columns, 1), 1fr);
    list-style: none;
    padding: 16px;
    margin: 0;

    & > li:first-child {
      margin-top: 20px;
    }
  }

  .ant-pagination {
    display: flex !important;
    align-items: center !important;
    min-height: inherit;
    & > li {
      margin: 0 !important;
    }
  }

  &:hover {
    border-color: ${(props) => props.theme.antd.colorPrimary};
  }
`;

function getRenderer(key: any, props: any) {
  if (key === 'spacer') {
    return () => {
      return (
        <StyledSpace className="spacer">
          <></>
        </StyledSpace>
      );
    };
  }

  const Renderer = renderers[key] || (() => <div>No renderer found for {key}</div>);

  return () => <Renderer key={props.id} {...props} />;
}

export const Field = React.memo((props: any) => {
  const { field, ...rest } = props;
  const { key } = field;

  const Component = useMemo(() => getRenderer(key, { ...field }), [key, field]);

  return (
    <div className="canvas-field">
      <Component {...rest} />
    </div>
  );
});

const animateLayoutChanges: AnimateLayoutChanges = (args) =>
  defaultAnimateLayoutChanges({ ...args, wasDragging: true });

const SortableField = React.memo((props: any) => {
  const dispatch = useAppDispatch();
  const { id, index, field } = props;
  const { setEditing, updateData, setEditedData } = useDynamic();

  const isShowElements: any = useAppSelector((state) => state.dynamic.isShowElements);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    data: {
      index,
      id,
      field
    },
    animateLayoutChanges
  });

  const style = useMemo(
    () => ({
      transform: CSS.Transform.toString(transform),
      transition,
      cursor: 'default',
      opacity: isDragging ? 0.5 : undefined
    }),
    [transform, transition, isDragging]
  );

  const handleDuplicate = useCallback(() => {}, []);
  const handleEdit = useCallback(
    (props: any) => {
      if (props.id === id) {
        if (!isShowElements) dispatch(setIsShowElements(true));
        setEditedData(field);
        setEditing(true);
      }
    },
    [setEditedData, setEditing, id, field, dispatch, isShowElements]
  );

  const handleRemove = useCallback(() => {
    updateData((draft: any) => {
      if (field) {
        const row = draft.rows.find((r: any) => r.id === field.rowId);
        if (row) {
          const canvas = row.canvases.find((c: any) => c.id === field.canvasId);
          if (canvas) {
            const fieldIndex = canvas.fields.findIndex((f: any) => f.id === id);
            if (fieldIndex !== -1) {
              canvas.fields.splice(fieldIndex, 1);
            }
          }
        }

        if (field.key === 'contract') {
          dispatch(setHasContract(false));
        }
      }
    });

    setEditedData(undefined);
    setEditing(false);
    // eslint-disable-next-line
  }, [updateData, field, id]);

  return (
    <StyledItem ref={setNodeRef} style={style} className="fadeIn relative">
      {field.key !== 'spacer' && (
        <Handle
          {...attributes}
          {...listeners}
          {...props}
          onDuplicate={handleDuplicate}
          onEdit={field.key !== 'designSpacer' && handleEdit}
          onRemove={handleRemove}
        />
      )}
      <Field field={field} />
    </StyledItem>
  );
});

export const Container = React.memo((props: any) => {
  const { canvasId, fields } = props;

  const { token }: any = theme.useToken();

  const { listeners, setNodeRef, transform, over, active } = useSortable({
    id: canvasId,
    data: {
      type: 'canvas',
      fields
    },
    animateLayoutChanges
  });

  const isOverCanvas = useMemo(
    () =>
      over && active?.data.current?.type !== 'container'
        ? canvasId === over?.id || canvasId === over?.data.current?.field?.canvasId
        : false,
    [over, active, canvasId]
  );

  const style = useMemo(
    () => ({
      transform: CSS.Transform.toString(transform),
      transition: 'all 0.3s',
      borderColor: isOverCanvas ? token.colorPrimary : token.colorBorder,
      color: token.colorTextBg
    }),
    [transform, isOverCanvas, token]
  );

  return (
    <StyledCanvas ref={setNodeRef} className="canvas w-full h-full" style={style} {...listeners}>
      <ul>
        {fields?.map((f: any, i: any) => (
          <SortableField key={f.id} id={f.id} field={f} index={i} />
        ))}
      </ul>
    </StyledCanvas>
  );
});
