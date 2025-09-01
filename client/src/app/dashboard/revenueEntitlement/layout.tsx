'use client';
import React from 'react';

import AttributesConfigModal from '@/components/catalog/modal/AttributesConfigModal';
import BundleConfigModal from '@/components/catalog/modal/BundleConfigModal';
import { BagProvider } from '@/contexts/bag/BagContext';
import { CatalogProvider } from '@/contexts/CatalogContext';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <CatalogProvider upSellBag skipInitialBagConfig={({ revenueEntitlementId }) => ({ skip: !revenueEntitlementId })}>
      <BagProvider>
        <BundleConfigModal />
        <AttributesConfigModal />
        {children}
      </BagProvider>
    </CatalogProvider>
  );
};

export default Layout;
