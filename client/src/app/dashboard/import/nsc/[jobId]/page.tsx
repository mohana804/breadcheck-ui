'use client';
import React from 'react';

import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import NSCJobDetail from '@/components/catalog/import/NSCJobDetail';

type Props = { params: Params };

const JobDetail: React.FC<Props> = ({ params }) => {
  const { jobId } = params;
  const router = useRouter();

  return (
    <NSCJobDetail
      jobId={jobId}
      breadcrumb={[
        { title: 'Import', href: '/dashboard/import' },
        { title: 'NSC Data Import', href: `/dashboard/import/nsc` },
        { title: 'Job Records' }
      ]}
      onBack={() => router.push('/dashboard/import/nsc')}
    />
  );
};

export default JobDetail;
