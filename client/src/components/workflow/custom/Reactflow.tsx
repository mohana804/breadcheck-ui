'use client';

import React, { ReactNode } from 'react';

import { ReactFlow as customReactFlow, ReactFlowProps } from 'reactflow';
import styled from 'styled-components';

import { THEME } from '@/theme';

const StyledReactFlow = styled(customReactFlow)`
  .react-flow {
    background-color: #0000000a;
  }

  .react-flow__node {
    align-items: center;
    border: 1px solid #f0f0f0;
    border-radius: 8px;
    cursor: default;
    display: block;
    ${(props) => props.theme.mode === THEME.LIGHT && 'box-shadow: 0px 10px 20px 0px #0000000f'};
  }

  .react-flow__node-addNewNode {
    color: ${(props) => (props.theme.mode === THEME.LIGHT ? '#fff' : 'inherit')};
    background-color: #6161ff;
  }

  .react-flow__node-addNewNode:hover,
  .react-flow__node-addNewNode:focus {
    color: ${(props) => (props.theme.mode === THEME.LIGHT ? '#ffffffe5' : 'inherit')};
    border-color: #7d7dff !important;
    background-color: #7d7dff !important;
    box-shadow:
      0 3px 3px rgba(4, 20, 26, 0.03),
      0 8px 12px -14px rgba(4, 20, 26, 0.08) !important;
  }

  .react-flow__node-addNewNode {
    width: 50px;
    height: 50px;
    border: 2px solid #6161ff;
    border-radius: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .react-flow__node:hover {
    border-color: #7d7dff;
    box-shadow:
      0 3px 3px rgba(4, 20, 26, 0.03),
      0 8px 12px -14px rgba(4, 20, 26, 0.08);
  }

  .react-flow__node.selected {
    background-color: ${(props) => (props.theme.mode === THEME.LIGHT ? '#efefff' : 'inherit')};
    border-color: #7d7dff;
    box-shadow:
      0 0 0 1px #7d7dff,
      0 8px 8px rgba(4, 20, 26, 0.03),
      0 12px 10px -12px rgba(109, 200, 206, 0.15);
  }

  .react-flow__node.react-flow__node-addNewNode.selected {
    box-shadow: none;
  }

  .react-flow__handle {
    visibility: hidden;
  }

  .node__loop-handle.node__loop-handle {
    visibility: hidden;
    left: 9px !important;
  }

  .reactflow__setup-container .react-flow__handle {
    left: 24px !important;
  }

  .reactflow__setup-container .react-flow__handle.handle__top-addNewNode {
    left: calc(100% / 2) !important;
    visibility: hidden;
  }

  .node__start-icon {
    color: #fff;
    font-size: 32px;
  }

  .react-flow__node:hover .node__start-icon {
    color: ${(props) => (props.theme.mode === THEME.LIGHT ? '#ffffffe5' : 'inherit')};
  }

  .react-flow__node.selected .node__start-icon {
    color: ${(props) => (props.theme.mode === THEME.LIGHT ? '#ffffffe5' : 'inherit')};
  }

  .btn-actions {
    height: 40px;
  }

  .btn-create-workflow {
    width: 150px;
  }

  .react-flow__controls {
    display: flex;
    border-radius: 8px;
    border: 1px solid ${(props) => (props.theme.mode === THEME.LIGHT ? '#f0f0f0' : 'inherit')};
    ${(props) => props.theme.mode === THEME.DARK && 'background: #f0f0f0'};
  }

  .react-flow__controls > button {
    background-color: ${(props) => (props.theme.mode === THEME.LIGHT ? '#efefff' : 'inherit')};
    border: 1px solid ${(props) => (props.theme.mode === THEME.LIGHT ? '#f0f0f0' : 'inherit')};
  }

  .react-flow__node-actionGroup,
  .react-flow__node-taskGroup {
    width: 130px;
    height: 20px;
    border-color: #f0f0f0;
    background-color: ${(props) => (props.theme.mode === THEME.LIGHT ? '#ffffff' : 'inherit')};
  }
`;

const ReactFlow: React.FC<ReactFlowProps & { children?: ReactNode }> = ({ children, ...props }) => {
  return <StyledReactFlow {...props}>{children}</StyledReactFlow>;
};

export default ReactFlow;
