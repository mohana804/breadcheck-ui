'use client';
import React from 'react';

import AttributesConfigModal from '@/components/catalog/modal/AttributesConfigModal';
import BundleConfigModal from '@/components/catalog/modal/BundleConfigModal';
import { CatalogProvider } from '@/contexts/CatalogContext';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <CatalogProvider skipInitialBagConfig={({ quoteId }) => ({ skip: !quoteId })}>
      <>
        <BundleConfigModal />
        <AttributesConfigModal />
        {children}
      </>
    </CatalogProvider>
  );
};

export default Layout;
