import React from 'react';

import { RawNodeDatum } from 'react-d3-tree';

export type GraphSelectNode = (checked: boolean, data: GraphNodeData) => any; // eslint-disable-line no-unused-vars

export type GraphNodeData = RawNodeDatum & {
  data?: any;
  name: string;
  attributes?: Record<string, string | number | boolean>;
  children?: GraphNodeData[];
  content?: React.ReactNode;
  selected?: boolean;
  disableHover?: boolean;
  onSelectNode?: GraphSelectNode;
};
