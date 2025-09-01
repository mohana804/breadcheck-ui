import React from 'react';

import {
  BranchesOutlined,
  DeploymentUnitOutlined,
  PartitionOutlined,
  TableOutlined,
  UnorderedListOutlined
} from '@ant-design/icons';

import { CatalogLayoutType } from '@/types/catalog';

export const catalogLayoutIcons: { [key: string]: React.ReactNode } = {
  [CatalogLayoutType.Grid]: <TableOutlined />,
  [CatalogLayoutType.List]: <UnorderedListOutlined />,
  [CatalogLayoutType.Chart]: <BranchesOutlined />,
  [CatalogLayoutType.Category]: <PartitionOutlined />,
  [CatalogLayoutType.FeatureX]: <DeploymentUnitOutlined />
};
