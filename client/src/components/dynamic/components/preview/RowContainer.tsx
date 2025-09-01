/* eslint-disable react/display-name */
import React from 'react';

import { Flex } from 'antd';
import styled from 'styled-components';

import { Container } from './Container';

const StyledCanvas = styled('div')`
  padding: 8px;
`;

export const RowContainer = React.memo((props: any) => {
  const { row } = props;

  return (
    <StyledCanvas>
      <Flex gap={8} className="w-full h-full">
        {row?.canvases?.map((canvas: any, index: number) => {
          const canvasWidth = row.structureWidths[index];
          return (
            <div key={canvas.id} style={{ width: `${canvasWidth}%` }}>
              <Container fields={canvas.fields} />
            </div>
          );
        })}
      </Flex>
    </StyledCanvas>
  );
});
