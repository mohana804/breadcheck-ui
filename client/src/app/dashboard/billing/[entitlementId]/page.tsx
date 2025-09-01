'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import AdminLayout from '@/components/admin/AdminLayout';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getPlansMetadata, getInvoiceHeaderMetadata } from '@/components/common/metadata/billing/billing';
import { getRevEntitlementMetadata } from '@/components/common/metadata/qSmart';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import {
  useGetMetabenchObjByNameQuery,
  useGetQSmartObjectQuery,
  useGetSmartQuoteDataByTypeQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const EntitlementDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { entitlementId } = params;
  const searchParams = useSearchParams();
  const source = searchParams?.get('source');
  const { token: themeToken } = theme.useToken();
  const [pagination, setPagination] = useState({ page: 0, size: 10 });
  const [modalState, setModalState] = useState<{ entity: AdminRenderType; mode: Mode; data?: any }>();
  const [sections] = useState(['Details', 'Plans', 'Invoices']);
  const [allFields, setAllFields] = useState<any>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.QSmart.revenue_entitlement,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const entitlementByIdQuery = useGetQSmartObjectQuery(
    {
      pathName: `${ApiPathNames.QSmart.revenue_entitlement}/${entitlementId}`
    },
    { skip: !entitlementId }
  );

  const plansByEntitlementIdQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { revenueentitlementid: entitlementId },
      limit: pagination.size,
      offset: pagination.page,
      type: 'plan'
    },
    { skip: !entitlementId }
  );

  const invoicesByEntitlementIdQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { entitlementid: entitlementId },
      limit: pagination.size,
      offset: pagination.page,
      type: 'invoiceheader'
    },
    { skip: !entitlementId }
  );

  useEffect(() => {
    invoicesByEntitlementIdQuery.refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      const metadata: any[] = getRevEntitlementMetadata({
        entityDef: entityDefQuery?.data
      });
      setAllFields(metadata);
    }
  }, [entityDefQuery]);

  const handleCloseModal = () => setModalState(undefined);

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  return (
    <AdminLayout
      headingProps={{
        title: entitlementByIdQuery.data?.name,
        onBack: () =>
          source === 'dashboard' ? router.push('/dashboard/billing') : router.push(`/dashboard/crm/account/${source}`),
        breadcrumb: [
          {
            title: 'Billing Dashboard',
            href: source === 'dashboard' ? '/dashboard/billing' : `/dashboard/crm/account/${source}`
          },
          { title: entitlementByIdQuery.data?.name }
        ]
      }}
      error={entitlementByIdQuery.error}
      onReload={entitlementByIdQuery.refetch}
      modalState={modalState}
      onCloseModal={handleCloseModal}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        <ScrollSpy initialSection="Details" sections={sections} titles={['Details', 'Plans', 'Invoices']}>
          {sections.map((section) => (
            <React.Fragment key={section}>
              {section === 'Details' && (
                <>
                  {entitlementByIdQuery.isError && (
                    <ErrorResult error={entitlementByIdQuery.error} errorMessage="Error while fetching Role data!" />
                  )}
                  {entitlementByIdQuery.isSuccess && (
                    <DetailRenderer
                      items={allFields}
                      numCols={3}
                      objectDetail={entitlementByIdQuery.data}
                      selectionMap={{}}
                    />
                  )}
                </>
              )}

              {section === 'Plans' && (
                <Table
                  loading={plansByEntitlementIdQuery.isLoading}
                  error={plansByEntitlementIdQuery.error}
                  table={{
                    columnDefs: mapTableColumns({
                      selectionMap: {},
                      fields: getPlansMetadata(),
                      onView: (id: string) => router.push(`/dashboard/billing/${entitlementId}/${id}?source=${source}`)
                    }),
                    rowData: plansByEntitlementIdQuery.data?.results
                  }}
                  pagination={{
                    total: plansByEntitlementIdQuery.data?.totalRecords,
                    size: 'small',
                    current: plansByEntitlementIdQuery.data?.page,
                    defaultPageSize: pagination.size,
                    onChange: handlePaginationChange
                  }}
                />
              )}

              {section === 'Invoices' && (
                <Table
                  loading={invoicesByEntitlementIdQuery.isLoading}
                  error={invoicesByEntitlementIdQuery.error}
                  table={{
                    columnDefs: mapTableColumns({
                      selectionMap: {},
                      fields: getInvoiceHeaderMetadata(),
                      onView: (id: string) =>
                        router.push(`/dashboard/billing/${entitlementId}/invoice-header/${id}?source=${source}`)
                    }),
                    rowData: invoicesByEntitlementIdQuery.data?.results
                  }}
                  pagination={{
                    total: invoicesByEntitlementIdQuery.data?.totalRecords,
                    size: 'small',
                    current: invoicesByEntitlementIdQuery.data?.page,
                    defaultPageSize: pagination.size,
                    onChange: handlePaginationChange
                  }}
                />
              )}
            </React.Fragment>
          ))}
        </ScrollSpy>
      </Flex>
    </AdminLayout>
  );
};

export default EntitlementDetail;
