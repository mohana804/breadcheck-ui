import React from 'react';

import { Edge, Node } from 'reactflow';

/* eslint-disable no-unused-vars */
export type ConditionClause = {
  data: any;
  if: { object: string; operator: string; value: string | number };
  then: React.ReactNode;
  false?: string;
};

export type AddConditionHandler = ({
  condition,
  node,
  sourceNode,
  edge
}: {
  condition: ConditionClause;
  node: Node;
  sourceNode: Node;
  edge: Edge;
}) => void;

export type AddConditionClickHandler = ({
  node,
  sourceNode,
  edge
}: {
  node: Node;
  sourceNode: Node;
  edge: Edge;
}) => void;
