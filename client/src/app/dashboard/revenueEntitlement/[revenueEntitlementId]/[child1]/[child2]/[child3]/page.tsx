'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import {
  getRevEntitlementPlanFtrMetadata,
  getRevEntitlementPlanPxMetadata,
  getRevEntitlementPlanTxMetadata
} from '@/components/common/metadata/qSmart';
import ScrollSpy from '@/components/common/ScrollSpy';
import { getPathNameByType, getSectionsByType } from '@/components/qSmart/qSmartHelper';
import RevenueEntitlementLayout from '@/components/qSmart/RevenueEntitlementLayout';
import RevenueEntitlementRelationTable from '@/components/qSmart/RevenueEntitlementRelationTable';
import { getAggregatorsMetadata } from '@/components/revenueEntitlement/metadata';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QSmartRenderType } from '@/constants/renderType';
import {
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetQSmartObjectByIdQuery,
  useGetRatingObjectQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';

const TabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();

  const searchParams = useSearchParams();
  const { token: themeToken } = theme.useToken();

  const entitlementId = params.revenueEntitlementId;
  const child1Tab = params.child1;
  const child2Tab = params.child2;
  const tab = params.child3;

  const child1Id = searchParams.get('child1Id');
  const child2Id = searchParams.get('child2Id');
  const id = searchParams.get('child3Id');

  const child1PathName = getPathNameByType({ type: child1Tab });
  const child2PathName = getPathNameByType({ type: child2Tab });
  const child3PathName = getPathNameByType({ type: tab });
  const sections = getSectionsByType({ type: tab });

  const [child3Data, setChild3Data] = useState<any>();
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
  const child3QSmartDataByIdQuery = useGetQSmartObjectByIdQuery(
    { id, pathName: child3PathName },
    { skip: !id || tab === QSmartRenderType.Aggregators }
  );
  const child3RatingDataByIdQuery = useGetRatingObjectQuery(
    { pathName: `${child3PathName}/${id}` },
    { skip: !id || tab !== QSmartRenderType.Aggregators }
  );

  const planFtrDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.QSmart.plan_ftr,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const planPxDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.QSmart.plan_px,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const planTxDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.QSmart.plan_tx,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (child3QSmartDataByIdQuery?.isSuccess) {
      setChild3Data(child3QSmartDataByIdQuery.data);
    }
    if (child3RatingDataByIdQuery?.isSuccess) {
      setChild3Data(child3RatingDataByIdQuery.data);
    }
    if (child3QSmartDataByIdQuery?.isError || child3RatingDataByIdQuery?.isError) {
      setChild3Data(undefined);
    }
  }, [child3QSmartDataByIdQuery, child3RatingDataByIdQuery]);

  useEffect(() => {
    if (planFtrDefQuery?.isSuccess || planPxDefQuery?.isSuccess || planTxDefQuery?.isSuccess) {
      switch (tab) {
        case QSmartRenderType.Feature:
          setAllFields(getRevEntitlementPlanFtrMetadata({ entityDef: planFtrDefQuery?.data }));
          break;
        case QSmartRenderType.Pricing:
          setAllFields(getRevEntitlementPlanPxMetadata({ entityDef: planPxDefQuery?.data }));
          break;
        case QSmartRenderType.Transaction:
          setAllFields(getRevEntitlementPlanTxMetadata({ entityDef: planTxDefQuery?.data }));
          break;
        case QSmartRenderType.Aggregators:
          setAllFields(getAggregatorsMetadata());
          break;
        default:
          break;
      }
    }
  }, [planFtrDefQuery, planPxDefQuery, planTxDefQuery, tab]);

  const handleBack = () =>
    router.push(`/dashboard/revenueEntitlement/${params.revenueEntitlementId}/${tab}?tab=${tab}`);

  const handleActionTab = (mode: Mode) => setModalState({ mode, entity: tab, data: child3Data });

  const handleAddChild = (entity: QSmartRenderType) => {
    setModalState({ mode: Mode.Create, entity });
  };

  const handleViewRow = (tabId: string, subtab: QSmartRenderType) =>
    router.push(
      `${pathname}/${subtab}?child1Id=${id}&child2Id=${searchParams.get('child2Id')}&child3Id=${searchParams.get('child3Id')}&child4Id=${tabId}`
    );

  const handleRowAction = (data: any, entity: QSmartRenderType, mode: Mode) => setModalState({ mode, entity, data });

  const handleRefetch = () => {
    tab === QSmartRenderType.Aggregators ? child3RatingDataByIdQuery?.refetch() : child3QSmartDataByIdQuery?.refetch();
  };

  const handleCloseModal = () => setModalState(undefined);

  const child2Path = pathname?.split('/')?.slice(0, -1)?.join('/');
  const child1Path = pathname?.split('/')?.slice(0, -2)?.join('/');

  return (
    <RevenueEntitlementLayout
      headingProps={{
        title: child3Data?.name,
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
            title: tab
          },
          { title: child3Data?.accountNumber }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionTab(Mode.Edit)),
          common.onDelete(() => handleActionTab(Mode.Delete))
        ]
      }}
      error={child3QSmartDataByIdQuery.error || child3RatingDataByIdQuery.error}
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
                    objectDetail={child3Data}
                    selectionMap={selectOptionsQuery?.data}
                  />
                  {eachSect === QSmartRenderType.Aggregators && (
                    <RevenueEntitlementRelationTable
                      key={eachSect}
                      onView={handleViewRow}
                      parentData={child3Data}
                      childType={QSmartRenderType.Matrix}
                      parentType={QSmartRenderType.Aggregators}
                      planData={child1DataByIdQuery.data}
                    />
                  )}
                </>
              )}

              {eachSect !== tab && (
                <RevenueEntitlementRelationTable
                  key={eachSect}
                  onView={handleViewRow}
                  onEdit={handleRowAction}
                  onDelete={handleRowAction}
                  parentData={child3Data}
                  childType={eachSect}
                  onAddChild={handleAddChild}
                />
              )}
            </>
          ))}
        </ScrollSpy>
      </Flex>
    </RevenueEntitlementLayout>
  );
};

export default TabDetail;
