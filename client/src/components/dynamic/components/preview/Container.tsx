/* eslint-disable react/display-name */
import React, { useMemo } from 'react';

import styled from 'styled-components';

import { renderers } from '../editor/RenderFields';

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

  ul {
    display: grid;
    grid-template-columns: repeat(var(--columns, 1), 1fr);
    list-style: none;
    margin: 0;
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
    <div className="canvas-field mb-[4px]">
      <Component {...rest} />
    </div>
  );
});
const SortableField = React.memo((props: any) => {
  const { id, field } = props;

  return <Field key={id} field={field} />;
});

export const Container = React.memo((props: any) => {
  const { fields } = props;

  return (
    <StyledCanvas>
      <ul>
        {fields?.map((f: any, i: any) => (
          <SortableField key={f.id} id={f.id} field={f} index={i} />
        ))}
      </ul>
    </StyledCanvas>
  );
});
