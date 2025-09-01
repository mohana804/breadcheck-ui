'use client';
import React from 'react';

import DndContainerContext from '@/components/dynamic/components/editor/DndContainerContext';
import { DynamicProvider } from '@/contexts/DynamicContext';

const WorkspaceConfigurationLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <DynamicProvider>
      <DndContainerContext>{children}</DndContainerContext>
    </DynamicProvider>
  );
};

export default WorkspaceConfigurationLayout;
