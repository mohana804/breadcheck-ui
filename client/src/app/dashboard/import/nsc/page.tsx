'use client';
import React from 'react';

import { useRouter } from 'next/navigation';

import ImportTable from '@/components/catalog/import/ImportTable';

const NSC: React.FC = () => {
  const router = useRouter();

  return (
    <ImportTable
      layoutType="NSC DataSet"
      breadcrumb={[{ title: 'Import', href: '/dashboard/import' }, { title: 'NSC DataSet' }]}
      onBack={() => router.push('/dashboard/import')}
      source="nsc"
    />
  );
};

export default NSC;
