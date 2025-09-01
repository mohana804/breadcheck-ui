'use client';

import React, { useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import AdminLayout from '@/components/admin/AdminLayout';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getBillingSchedulesMetadata, getPlansMetadata } from '@/components/common/metadata/billing/billing';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { AdminRenderType } from '@/constants/renderType';
import { useGetSelectOptionsQuery, useGetSmartQuoteDataByTypeQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const PlanDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams?.get('source');
  const { entitlementId, planId } = params;
  const { token: themeToken } = theme.useToken();
  const [pagination, setPagination] = useState({ page: 0, size: 10 });

  const [modalState, setModalState] = useState<{ entity: AdminRenderType; mode: Mode; data?: any }>();
  const [sections] = useState<any[]>(['Details', 'Billing Schedules']);

  //   const entityDefQuery = useGetMetabenchObjByNameQuery({
  //     name: EntityNames.Rbac.role,
  //     pathName: ApiPathNames.Metabench.entity_definition
  //   });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const planByIdQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { revenueentitlementid: entitlementId, id: planId },
      limit: 1,
      offset: 0,
      type: 'plan'
    },
    { skip: !entitlementId }
  );

  const billingSchedulesQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { entitlementid: entitlementId, planid: planId },
      limit: pagination.size,
      offset: pagination.page,
      type: 'billingschedule'
    },
    { skip: !entitlementId || !planId }
  );

  const handleCloseModal = () => setModalState(undefined);

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  return (
    <>
      <AdminLayout
        headingProps={{
          title: 'Plan Details',
          onBack: () => router.push(`/dashboard/billing/${entitlementId}?source=${source}`),
          breadcrumb: [
            {
              title: 'Billing Dashboard',
              href: source === 'dashboard' ? '/dashboard/billing' : `/dashboard/crm/account/${source}`
            },
            { title: planByIdQuery.data?.name }
          ]
        }}
        error={planByIdQuery.error}
        onReload={planByIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy
            initialSection={searchParams.get('tab')}
            sections={sections}
            titles={['Details', 'Billing Schedules']}
          >
            {sections?.map((eachSect: any) => (
              <>
                {eachSect === 'Details' && (
                  <>
                    {planByIdQuery?.isError && (
                      <ErrorResult error={planByIdQuery?.error} errorMessage="Error while fetching Role data!" />
                    )}
                    {planByIdQuery?.isSuccess && (
                      <DetailRenderer
                        items={getPlansMetadata() as IMetadata[]}
                        numCols={3}
                        objectDetail={planByIdQuery?.data?.results?.[0]}
                        selectionMap={selectOptionsQuery?.data}
                      />
                    )}
                  </>
                )}

                {eachSect === 'Billing Schedules' && (
                  <Table
                    loading={billingSchedulesQuery.isLoading}
                    error={billingSchedulesQuery.error}
                    table={{
                      columnDefs: mapTableColumns({
                        fields: getBillingSchedulesMetadata(),
                        selectionMap: selectOptionsQuery?.data,
                        onView: (id: string) =>
                          router.push(`/dashboard/billing/${entitlementId}/${id}?source=${source}`)
                      }),
                      rowData: billingSchedulesQuery?.data?.results
                    }}
                    pagination={{
                      total: billingSchedulesQuery?.data?.totalRecords,
                      size: 'small',
                      current: billingSchedulesQuery?.data?.page,
                      defaultPageSize: pagination.size,
                      onChange: handlePaginationChange
                    }}
                  />
                )}
              </>
            ))}
          </ScrollSpy>
        </Flex>
      </AdminLayout>
    </>
  );
};

export default PlanDetail;
