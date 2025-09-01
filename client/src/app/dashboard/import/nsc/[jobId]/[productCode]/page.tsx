'use client';
import React from 'react';

import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter } from 'next/navigation';

import NSCJobRecordDetail from '@/components/catalog/import/NSCJobRecordDetail';

const JobProductDetail: React.FC<{ params: Params }> = ({ params }) => {
  const { productCode, jobId } = params;
  const router = useRouter();
  const pathname = usePathname();

  return (
    <NSCJobRecordDetail
      jobId={jobId}
      productCode={productCode}
      breadcrumb={[
        { title: 'Import', href: '/dashboard/import' },
        { title: 'NSC Data Import', href: `/dashboard/import/nsc/` },
        {
          title: 'Job Records',
          href: `/dashboard/import/nsc/${jobId}`
        },
        { title: productCode }
      ]}
      onBack={() => router.push(`${pathname.split('/').slice(0, -1).join('/')}?jobId=${jobId}`)}
    />
  );
};

export default JobProductDetail;
