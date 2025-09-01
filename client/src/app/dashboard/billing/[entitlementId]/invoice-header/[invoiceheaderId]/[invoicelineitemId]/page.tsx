'use client';

import React from 'react';

import { Flex, theme } from 'antd';
import { useRouter, useSearchParams } from 'next/navigation';

import AdminLayout from '@/components/admin/AdminLayout';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getInvoiceLineItemMetadata } from '@/components/common/metadata/billing/billing';
import { useGetSmartQuoteDataByTypeQuery } from '@/redux/actions';

const InvoiceHeaderDetail = ({
  params
}: {
  params: { entitlementId: string; invoiceheaderId: string; invoicelineitemId: string };
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams?.get('source');
  const { entitlementId, invoiceheaderId, invoicelineitemId } = params;
  const { token: themeToken } = theme.useToken();

  const invoiceLineItemsQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { id: invoicelineitemId },
      limit: 1,
      offset: 0,
      type: 'invoicelineitem'
    },
    { skip: !invoicelineitemId }
  );

  return (
    <AdminLayout
      headingProps={{
        title: 'Invoice LineItem',
        onBack: () =>
          router.push(`/dashboard/billing/${entitlementId}/invoice-header/${invoiceheaderId}?source=${source}`),
        breadcrumb: [
          {
            title: 'Billing Dashboard',
            href: source === 'dashboard' ? '/dashboard/billing' : `/dashboard/crm/account/${source}`
          },
          { title: 'Invoice' }
        ]
      }}
      error={undefined}
      onReload={() => {}}
      modalState={undefined}
      onCloseModal={() => {}}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        {invoiceLineItemsQuery.isError && (
          <ErrorResult error={invoiceLineItemsQuery.error} errorMessage="Error while fetching invoice header data!" />
        )}
        {invoiceLineItemsQuery.isSuccess && (
          <DetailRenderer
            items={getInvoiceLineItemMetadata()}
            numCols={3}
            objectDetail={invoiceLineItemsQuery.data?.results?.[0]}
            selectionMap={{}}
          />
        )}
      </Flex>
    </AdminLayout>
  );
};

export default InvoiceHeaderDetail;
