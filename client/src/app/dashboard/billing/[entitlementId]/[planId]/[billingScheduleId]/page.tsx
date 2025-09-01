'use client';

import React from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';

import AdminLayout from '@/components/admin/AdminLayout';
import DetailRenderer from '@/components/common/DetailRenderer';
import { getBillingSchedulesMetadata } from '@/components/common/metadata/billing/billing';
import { useGetSmartQuoteDataByTypeQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';

type Props = { params: Params };

const BillingScheduleDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams?.get('source');

  const { entitlementId, planId, billingScheduleId } = params;
  const { token: themeToken } = theme.useToken();

  const billingScheduleByIdQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { entitlementid: entitlementId, id: billingScheduleId },
      limit: 1,
      offset: 0,
      type: 'billingschedule'
    },
    { skip: !entitlementId || !planId }
  );

  return (
    <>
      <AdminLayout
        headingProps={{
          title: 'Billing Schedule Details',
          onBack: () => router.push(`/dashboard/billing/${entitlementId}/${planId}?source=${source}`),
          breadcrumb: [
            {
              title: 'Billing Dashboard',
              href: source === 'dashboard' ? '/dashboard/billing' : `/dashboard/crm/account/${source}`
            },
            { title: billingScheduleByIdQuery.data?.name }
          ]
        }}
        error={billingScheduleByIdQuery.error}
        onReload={billingScheduleByIdQuery.refetch}
        onCloseModal={() => {}}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <DetailRenderer
            items={getBillingSchedulesMetadata() as IMetadata[]}
            numCols={3}
            objectDetail={billingScheduleByIdQuery?.data?.results?.[0]}
            selectionMap={{}}
          />
        </Flex>
      </AdminLayout>
    </>
  );
};

export default BillingScheduleDetail;
