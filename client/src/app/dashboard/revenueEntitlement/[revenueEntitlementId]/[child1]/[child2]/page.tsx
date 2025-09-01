'use client';

import React, { useEffect, useState } from 'react';

import { ImportOutlined, ExportOutlined, SaveOutlined, LoadingOutlined } from '@ant-design/icons';
import { Flex, theme, Spin } from 'antd';
import axios from 'axios';
import { isArray } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import {
  getRevEntitlementPlanFtrMetadata,
  getRevEntitlementPlanPxMetadata,
  getRevEntitlementPlanTxMetadata
} from '@/components/common/metadata/qSmart';
import ScrollSpy from '@/components/common/ScrollSpy';
import Button from '@/components/custom/Button';
import { getPathNameByType, getSectionsByType } from '@/components/qSmart/qSmartHelper';
import RevenueEntitlementLayout from '@/components/qSmart/RevenueEntitlementLayout';
import RevenueEntitlementRelationTable from '@/components/qSmart/RevenueEntitlementRelationTable';
import { getAggregatorsMetadata } from '@/components/revenueEntitlement/metadata';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QSmartRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetSelectOptionsQuery,
  useGetQSmartObjectByIdQuery,
  useGetMetabenchObjByNameQuery,
  useUpdateQSmartObjectMutation,
  useGetRatingObjectQuery
} from '@/redux/actions';
import { useImportFileMutation } from '@/redux/actions/metabenchAPI';
import { Mode } from '@/types/modal';
import { getLocalStorage } from '@/utils/localStorage';

const TabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();

  const searchParams = useSearchParams();
  const { token: themeToken } = theme.useToken();

  const entitlementId = params.revenueEntitlementId;
  const child1Tab = params.child1;
  const tab = params.child2;

  const child1Id = searchParams.get('child1Id');
  const id = searchParams.get('child2Id');
  // console.log('child1Id', child1Id);
  // console.log('id', id);

  const child1PathName = getPathNameByType({ type: child1Tab });
  const child2PathName = getPathNameByType({ type: tab });
  const sections = getSectionsByType({ type: tab });

  const [allFields, setAllFields] = useState<any>([]);
  const [modalState, setModalState] = useState<{ entity: QSmartRenderType; mode: Mode; data?: any }>();
  const [child2Data, setChild2Data] = useState<any>(undefined);
  const [loading, setLoading] = useState(false);
  const [update] = useUpdateQSmartObjectMutation();
  const [importFile] = useImportFileMutation();

  const revEntitlementByIdQuery = useGetQSmartObjectByIdQuery(
    { pathName: ApiPathNames.QSmart.revenue_entitlement, id: entitlementId },
    { skip: !entitlementId }
  );
  const child1DataByIdQuery = useGetQSmartObjectByIdQuery(
    { id: child1Id, pathName: child1PathName },
    { skip: !child1Id }
  );
  const child2DataByIdQuery = useGetQSmartObjectByIdQuery(
    { id, pathName: child2PathName },
    { skip: !id || tab === QSmartRenderType.Aggregators }
  );
  const child2AggregatorDataByIdQuery = useGetRatingObjectQuery(
    { id, pathName: child2PathName },
    { skip: !id || tab !== QSmartRenderType.Aggregators }
  );

  useEffect(() => {
    if (tab !== QSmartRenderType.Aggregators && child2DataByIdQuery?.isSuccess) {
      setChild2Data(child2DataByIdQuery.data);
    }
    if (tab === QSmartRenderType.Aggregators && child2AggregatorDataByIdQuery?.isSuccess) {
      if (isArray(child2AggregatorDataByIdQuery.data)) {
        setChild2Data(child2AggregatorDataByIdQuery.data[0]);
      } else {
        // If the data is not an array, we can still set it directly
        // This might happen if the API returns a single object instead of an array
        setChild2Data(child2AggregatorDataByIdQuery.data);
      }
    }
  }, [child2DataByIdQuery, child2AggregatorDataByIdQuery, tab]);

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

  const handleBack = () => router.push(`/dashboard/revenueEntitlement/${entitlementId}/${tab}?tab=${tab}`);

  const handleActionTab = (mode: Mode) => setModalState({ mode, entity: tab, data: child2DataByIdQuery.data });

  const handleViewRow = (tabId: string, subtab: QSmartRenderType) =>
    router.push(
      `${pathname}/${subtab}?child1Id=${child1DataByIdQuery.data?.id}&child2Id=${child2DataByIdQuery.data?.id}&child3Id=${tabId}`
    );

  const handleRefetch = () => {
    child2DataByIdQuery?.refetch();
  };

  const onActivated = async () => {
    const payload = {
      ...child2DataByIdQuery.data,
      status: 'activated'
    };
    const response: any = await update({ pathName: ApiPathNames.QSmart.plan, payload });
    const status = response?.data?.statusCode;
    if (status === 200 || status === 201) {
      dispatchResponseMessage({
        response: '',
        entity: ApiPathNames.QSmart.revenue_entitlement,
        messageType: 'info',
        name: '',
        infoMessage: (
          <>
            Updated {ApiPathNames.QSmart.revenue_entitlement} <b>{payload.name}</b> changes successfully
          </>
        )
      });
      handleRefetch();
    }
  };

  const handleCloseModal = () => setModalState(undefined);

  const handleImport = async () => {
    try {
      const planFeatureId = child2Data?.id || id;
      const planFeatureName = child2Data?.name || child2Data?.featureName;

      if (!planFeatureId) {
        console.error('Plan Feature ID is not available for import');
        dispatchResponseMessage({
          response: '',
          entity: 'Import',
          messageType: 'error',
          name: '',
          infoMessage: 'Plan Feature ID is required for import'
        });
        return;
      }

      // Create file input element
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.xlsx,.csv,.json';
      fileInput.style.display = 'none';

      fileInput.onchange = async (event: any) => {
        const file = event.target.files[0];
        if (!file) return;

        // Prepare form data matching the curl request format
        const formData = new FormData();
        formData.append('file', file);

        // Add metaData as JSON string with planfeature entity type
        const metaData = {
          objectName: 'PLANFEATURE',
          objectType: 'PLANFEATURE',
          planFeatureId: planFeatureId,
          planFeatureName: planFeatureName,
          planId: child1Id,
          revenueEntitlementId: entitlementId
        };
        formData.append('metaData', JSON.stringify(metaData));

        try {
          // Use Redux API mutation to handle authentication and CORS properly
          const response: any = await importFile(formData);

          if (response.data) {
            dispatchResponseMessage({
              response: '',
              entity: 'Import',
              messageType: 'info',
              name: '',
              infoMessage: `File imported successfully for plan feature ${planFeatureName}`
            });

            // Refetch data to show updated information
            handleRefetch();
          } else if (response.error) {
            throw new Error(response.error?.data?.message || 'Import failed');
          }
        } catch (error) {
          console.error('Import failed:', error);
          dispatchResponseMessage({
            response: '',
            entity: 'Import',
            messageType: 'error',
            name: '',
            infoMessage: 'Failed to import file'
          });
        }

        // Clean up
        document.body.removeChild(fileInput);
      };

      // Trigger file selection dialog
      document.body.appendChild(fileInput);
      fileInput.click();
    } catch (error) {
      console.error('Import setup failed:', error);
      dispatchResponseMessage({
        response: '',
        entity: 'Import',
        messageType: 'error',
        name: '',
        infoMessage: 'Failed to setup import'
      });
    }
  };

  const handleExport = async () => {
    setLoading(true);
    try {
      const planFeatureId = child2Data?.id || id;
      const scopeNumber = child2Data?.name || child2Data?.featureName;
      const entityType = 'planfeature';

      if (!planFeatureId) {
        console.error('Plan Feature ID is not available for export');
        dispatchResponseMessage({
          response: '',
          entity: 'Export',
          messageType: 'error',
          name: '',
          infoMessage: 'Plan Feature ID is required for export'
        });
        return;
      }

      // Use direct axios call like the reference function
      const token = getLocalStorage('accessToken');
      const url = `${process.env.NEXT_PUBLIC_DOCGEN_URI}/download-plan-usage-excel/${planFeatureId}?scopeNumber=${scopeNumber}&entityType=${entityType}`;

      const response = await axios({
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'GET',
        responseType: 'blob',
        url: url
      });

      // Create downloadable file from the response
      const href = window.URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = href;
      a.setAttribute('download', `plan-feature-usage-${scopeNumber}.xlsx`);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(href);

      dispatchResponseMessage({
        response: '',
        entity: 'Export',
        messageType: 'info',
        name: '',
        infoMessage: 'Plan feature usage excel exported successfully'
      });
    } catch (error: any) {
      console.error('Export failed:', error);
      dispatchResponseMessage({
        response: '',
        entity: 'Export',
        messageType: 'error',
        name: '',
        infoMessage: `Failed to export plan feature usage excel: ${error.message || 'Unknown error'}`
      });
    } finally {
      setLoading(false);
    }
  };

  const child1Path = pathname?.split('/')?.slice(0, -1)?.join('/');

  return (
    <Spin spinning={loading} indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />}>
      <RevenueEntitlementLayout
        headingProps={{
          title: child2DataByIdQuery.data?.name,
          onBack: handleBack,
          breadcrumb: [
            { title: 'Revenue Entitlements', href: '/dashboard/revenueEntitlement' },
            { title: revEntitlementByIdQuery?.data?.name, href: `/dashboard/revenueEntitlement/${entitlementId}` },
            {
              title: `${params.child1}`
              // href: `/dashboard/revenueEntitlement/${entitlementId}?tab=${tab}&child1Id=${child1Id}`
            },
            {
              title: child1DataByIdQuery?.data?.productName,
              href: `${child1Path}?tab=${tab}&child1Id=${child1Id}`
            },
            {
              title: tab
              // href: `/dashboard/revenueEntitlement/${entitlementId}?tab=${tab}&child1Id=${child1Id}&child2Id=${child2DataByIdQuery.data?.id}`
            },
            { title: child2DataByIdQuery.data?.name || child2DataByIdQuery.data?.featureName }
          ],
          buttons: [
            <>
              {child2DataByIdQuery?.data?.status?.toLowerCase() === 'created' &&
                child2DataByIdQuery?.data?.hasPricing && (
                  <Button key={Math.random()} size="large" icon={<SaveOutlined />} onClick={onActivated}>
                    Activate
                  </Button>
                )}
            </>
          ],
          iconButtons: (common) => [
            {
              tooltipProps: { title: 'Import' },
              buttonProps: {
                icon: <ImportOutlined />,
                onClick: handleImport
              }
            },
            {
              tooltipProps: { title: 'Export' },
              buttonProps: {
                icon: <ExportOutlined />,
                onClick: handleExport
              }
            },
            common.onEdit(() => handleActionTab(Mode.Edit)),
            common.onDelete(() => handleActionTab(Mode.Delete))
          ]
        }}
        error={child2DataByIdQuery.error}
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
                      objectDetail={child2Data}
                      selectionMap={selectOptionsQuery?.data}
                    />
                    {eachSect === QSmartRenderType.Aggregators && (
                      <RevenueEntitlementRelationTable
                        key={eachSect}
                        onView={handleViewRow}
                        parentData={child2Data}
                        childType={QSmartRenderType.Matrix}
                        parentType={QSmartRenderType.Aggregators}
                        planData={child1DataByIdQuery.data}
                      />
                    )}
                  </>
                )}

                {eachSect !== tab && (
                  <RevenueEntitlementRelationTable
                    currencyCode={child2DataByIdQuery.data?.currencyIsoCode}
                    key={eachSect}
                    onView={handleViewRow}
                    parentData={child2Data}
                    childType={eachSect}
                    planData={child1DataByIdQuery.data}
                  />
                )}
              </>
            ))}
          </ScrollSpy>
        </Flex>
      </RevenueEntitlementLayout>
    </Spin>
  );
};

export default TabDetail;
