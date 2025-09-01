'use client';
import React from 'react';

import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import CatalogJobDetail from '@/components/catalog/import/CatalogJobDetail';

type Props = { params: Params };

const JobDetail: React.FC<Props> = ({ params }) => {
  const { jobId } = params;
  const router = useRouter();

  return (
    <CatalogJobDetail
      jobId={jobId}
      breadcrumb={[
        { title: 'Import', href: '/dashboard/import' },
        { title: 'Catalog Dataset', href: '/dashboard/import/catalog' },
        { title: 'Job Records' }
      ]}
      onBack={() => router.push('/dashboard/import/catalog')}
    />
  );
};

export default JobDetail;
