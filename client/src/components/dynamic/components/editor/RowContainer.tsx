/* eslint-disable react/display-name */
import React, { useCallback, useMemo, useState } from 'react';

import {
  AnimateLayoutChanges,
  defaultAnimateLayoutChanges,
  SortableContext,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Flex } from 'antd';
import styled from 'styled-components';

import useDynamic from '@/hooks/useDynamic';

import { Container } from './Container';
import { Handle } from './Handle';

const StyledRow = styled('div')`
  .styled-handle {
    position: absolute;
    top: -30px;
    opacity: 0;
    visibility: hidden;
    transition:
      opacity 0.3s ease,
      visibility 0.3s ease;
  }

  .styled-handle.visible {
    opacity: 1;
    visibility: visible;
  }
`;

const StyledCanvas = styled('div')`
  padding: 8px;
  border-radius: 8px;
  border: 2px solid ${(props) => props.theme.antd.colorBorder};
`;

const animateLayoutChanges: AnimateLayoutChanges = (args) =>
  defaultAnimateLayoutChanges({ ...args, wasDragging: true });

export const RowContainer = React.memo((props: any) => {
  const { row, index } = props;

  const { updateData } = useDynamic();
  const [isDisplaying, setDisplaying] = useState(false);

  const { listeners, setNodeRef, attributes, transform, transition } = useSortable({
    id: row.id,
    data: {
      index,
      type: 'container',
      ...row
    },
    animateLayoutChanges
  });

  const style = useMemo(
    () => ({
      transform: CSS.Transform.toString(transform),
      transition
    }),
    [transform, transition]
  );

  const handleMouseOver = useCallback(() => {
    setDisplaying(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setDisplaying(false);
  }, []);

  const handleRemove = useCallback(() => {
    updateData((draft: any) => {
      const findIndex = draft.rows.findIndex((r: any) => r.id === row.id);
      draft.rows.splice(findIndex, 1);
    });
  }, [updateData, row.id]);

  const items = useMemo(() => row?.canvases?.map((canvas: any) => canvas.id), [row.canvases]);

  return (
    <StyledRow
      ref={setNodeRef}
      style={style}
      className="relative"
      onMouseOver={handleMouseOver}
      onMouseLeave={handleMouseLeave}
    >
      {isDisplaying && (
        <Handle {...attributes} {...listeners} onRemove={handleRemove} className={isDisplaying ? 'visible' : ''} />
      )}
      <StyledCanvas>
        <SortableContext strategy={verticalListSortingStrategy} items={items}>
          <Flex gap={8} className="w-full h-full">
            {row?.canvases?.map((canvas: any, index: number) => {
              const canvasWidth = row.structureWidths[index];
              return (
                <div key={canvas.id} style={{ width: `${canvasWidth}%` }}>
                  <Container fields={canvas.fields} canvasId={canvas.id} />
                </div>
              );
            })}
          </Flex>
        </SortableContext>
      </StyledCanvas>
    </StyledRow>
  );
});
