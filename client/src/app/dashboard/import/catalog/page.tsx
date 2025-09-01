'use client';
import React from 'react';

import { useRouter } from 'next/navigation';

import ImportTable from '@/components/catalog/import/ImportTable';

const Catalog: React.FC = () => {
  const router = useRouter();

  return (
    <ImportTable
      layoutType="Catalog DataSet"
      breadcrumb={[{ title: 'Import', href: '/dashboard/import' }, { title: 'Catalog DataSet' }]}
      onBack={() => router.push('/dashboard/import')}
    />
  );
};

export default Catalog;
