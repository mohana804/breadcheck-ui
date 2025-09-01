'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { isArray, isEmpty } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import ScrollSpy from '@/components/common/ScrollSpy';
import { getPathNameByType, getSectionsByType } from '@/components/qSmart/qSmartHelper';
import RevenueEntitlementLayout from '@/components/qSmart/RevenueEntitlementLayout';
import { getUsageCollectorsMetadata } from '@/components/revenueEntitlement/metadata';
import { ApiPathNames } from '@/constants/entity';
import { QSmartRenderType } from '@/constants/renderType';
import { useGetSelectOptionsQuery, useGetQSmartObjectByIdQuery, useGetRatingObjectQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';

const TabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();

  const searchParams = useSearchParams();
  const { token: themeToken } = theme.useToken();

  const entitlementId = params.revenueEntitlementId;
  const child1Tab = params.child1;
  const child2Tab = params.child2;
  const child3Tab = params.child3;
  const tab = params.child4;

  const child1Id = searchParams.get('child1Id');
  const child2Id = searchParams.get('child2Id');
  const child3Id = searchParams.get('child3Id');
  const id = searchParams.get('child4Id');

  const child1PathName = getPathNameByType({ type: child1Tab });
  const child2PathName = getPathNameByType({ type: child2Tab });
  const child3PathName = getPathNameByType({ type: child3Tab });
  const child4PathName = getPathNameByType({ type: tab });
  const sections = getSectionsByType({ type: tab });

  const [child4Data, setChild4Data] = useState<any>();
  const [allFields, setAllFields] = useState<any>([]);
  const [modalState, setModalState] = useState<{ entity: QSmartRenderType; mode: Mode; data?: any }>();

  const revEntitlementByIdQuery = useGetQSmartObjectByIdQuery(
    { pathName: ApiPathNames.QSmart.revenue_entitlement, id: entitlementId },
    { skip: !entitlementId }
  );
  const child1DataByIdQuery = useGetQSmartObjectByIdQuery(
    { id: child1Id, pathName: child1PathName },
    { skip: !child1Id }
  );
  const child2DataByIdQuery = useGetQSmartObjectByIdQuery(
    { id: child2Id, pathName: child2PathName },
    { skip: !child2Id }
  );
  const child3DataByIdQuery = useGetQSmartObjectByIdQuery(
    { id: child3Id, pathName: child3PathName },
    { skip: !child3Id }
  );
  const child4AggregatorDataByIdQuery = useGetRatingObjectQuery(
    { id, pathName: child4PathName },
    { skip: !id || tab !== QSmartRenderType.UsageCollectors }
  );

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (tab === QSmartRenderType.UsageCollectors && child4AggregatorDataByIdQuery?.isSuccess) {
      if (isArray(child4AggregatorDataByIdQuery.data) && !isEmpty(child4AggregatorDataByIdQuery.data)) {
        setChild4Data(child4AggregatorDataByIdQuery.data[0]);
      } else {
        // If the data is not an array, we can still set it directly
        // This might happen if the API returns a single object instead of an array
        setChild4Data(child4AggregatorDataByIdQuery.data);
      }
    }
  }, [child4AggregatorDataByIdQuery, tab]);

  useEffect(() => {
    switch (tab) {
      case QSmartRenderType.UsageCollectors:
        setAllFields(getUsageCollectorsMetadata({}));
        break;
      default:
        break;
    }
  }, [tab]);

  const handleBack = () =>
    router.push(`/dashboard/revenueEntitlement/${params.revenueEntitlementId}/${tab}?tab=${tab}`);

  const handleActionTab = (mode: Mode) => setModalState({ mode, entity: tab, data: child4Data });

  const handleRefetch = () => {
    tab === child4AggregatorDataByIdQuery?.refetch();
  };

  const handleCloseModal = () => setModalState(undefined);

  const child2Path = pathname?.split('/')?.slice(0, -1)?.join('/');
  const child1Path = pathname?.split('/')?.slice(0, -2)?.join('/');
  const child3Path = pathname?.split('/')?.slice(0, -3)?.join('/');
  return (
    <RevenueEntitlementLayout
      headingProps={{
        title: child4Data?.name,
        onBack: handleBack,
        breadcrumb: [
          { title: 'Revenue Entitlements', href: '/dashboard/revenueEntitlement' },
          { title: revEntitlementByIdQuery?.data?.name, href: `/dashboard/revenueEntitlement/${entitlementId}` },
          {
            title: `${params.child1}`
          },
          {
            title: child1DataByIdQuery?.data?.name || child1DataByIdQuery?.data?.productName,
            href: `${child1Path}?tab=${child1Tab}&child1Id=${child1Id}`
          },
          {
            title: `${params.child2}`
          },
          {
            title: child2DataByIdQuery?.data?.name || child2DataByIdQuery?.data?.featureName,
            href: `${child2Path}?tab=${child1Tab}&child1Id=${child1Id}&child2Id=${child2Id}`
          },
          {
            title: `${params.child3}`
          },
          {
            title: child3DataByIdQuery?.data?.name || child3DataByIdQuery?.data?.featureName,
            href: `${child3Path}?tab=${child1Tab}&child1Id=${child1Id}&child2Id=${child2Id}&child3Id=${child3Id}`
          },
          {
            title: tab
          },
          { title: child4Data?.accountNumber }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionTab(Mode.Edit)),
          common.onDelete(() => handleActionTab(Mode.Delete))
        ]
      }}
      error={child4AggregatorDataByIdQuery.error}
      onReload={handleRefetch}
      modalState={modalState}
      onCloseModal={handleCloseModal}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        <ScrollSpy
          initialSection={tab}
          sections={sections}
          titles={sections.map((section) => (section === tab ? 'Details' : section))}
        >
          {sections?.map((eachSect: any) => (
            <>
              {eachSect === tab && (
                <>
                  <DetailRenderer
                    items={allFields}
                    numCols={3}
                    objectDetail={child4Data}
                    selectionMap={selectOptionsQuery?.data}
                  />
                </>
              )}
            </>
          ))}
        </ScrollSpy>
      </Flex>
    </RevenueEntitlementLayout>
  );
};

export default TabDetail;
