'use client';

import React, { useEffect, useState } from 'react';

import { ImportOutlined, ExportOutlined, SaveOutlined, ShoppingOutlined, LoadingOutlined } from '@ant-design/icons';
import { Flex, theme, Spin } from 'antd';
import axios from 'axios';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';

import Bag from '@/components/bag/Bag';
import DetailRenderer from '@/components/common/DetailRenderer';
import Loading from '@/components/common/loading/Loading';
import { getBillingPreferencesMetadata } from '@/components/common/metadata/billing/billing';
import { getRevEntitlementPlanMetadata, getRevEntitlementPrefMetadata } from '@/components/common/metadata/qSmart';
import { getPriceRecipeMetadata } from '@/components/common/metadata/setup';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import { CustomBar } from '@/components/common2';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import { getPathNameByType, getSectionsByType } from '@/components/qSmart/qSmartHelper';
import RevenueEntitlementLayout from '@/components/qSmart/RevenueEntitlementLayout';
import RevenueEntitlementRelationTable from '@/components/qSmart/RevenueEntitlementRelationTable';
import BillingPreferencesConfigurationModal from '@/components/settings/modal/BillingPreferencesConfigurationModal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QSmartRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetCrmObjectByIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetQSmartObjectByIdQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useUpdateQSmartObjectMutation
} from '@/redux/actions';
import bagAPI from '@/redux/actions/bagAPI';
import { useImportFileMutation } from '@/redux/actions/metabenchAPI';
import { Mode } from '@/types/modal';
import { getLocalStorage } from '@/utils/localStorage';

const TabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();

  const { bagData, isFetchingBagData, setRevenueEntitlementPlan } = useCatalog();

  const searchParams = useSearchParams();
  const { token: themeToken } = theme.useToken();

  const entitlementId = params.revenueEntitlementId;
  const tab = params.child1;

  const id = searchParams.get('child1Id');
  const dispatch = useDispatch();

  const child1PathName = getPathNameByType({ type: tab });

  const [allFields, setAllFields] = useState<any>([]);
  const [modalState, setModalState] = useState<{ entity: QSmartRenderType; mode: Mode; data?: any }>();
  const [showBag, setShowBag] = useState(false);
  const [bagTab, setBagTab] = useState('recipes');
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);

  const [update] = useUpdateQSmartObjectMutation();
  const [importFile] = useImportFileMutation();

  const revEntitlementByIdQuery = useGetQSmartObjectByIdQuery(
    { pathName: ApiPathNames.QSmart.revenue_entitlement, id: entitlementId },
    { skip: !entitlementId }
  );
  const child1DataByIdQuery = useGetQSmartObjectByIdQuery({ id, pathName: child1PathName }, { skip: !id });

  const planDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.QSmart.plan,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const preferenceDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.QSmart.entitlement_pref,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const recipesByScopeQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.priceRecipe_by_scope_and_value}?scope=entitlement&scopeValue=${entitlementId}`
    },
    { skip: !showBag && bagTab !== 'bag' }
  );

  const getBillingPrefQuery = useGetCrmObjectByIdQuery(
    { id, type: ApiPathNames.Crm.billing_preferences },
    { skip: !id }
  );
  const sections = getSectionsByType({ type: tab });
  // const sections = getSectionsByType({ type: tab }).filter(
  //   (sec) =>
  //     !(
  //       tab === QSmartRenderType.Plan && [QSmartRenderType.UsageCollectors, QSmartRenderType.Aggregators].includes(sec)
  //     ) && child1DataByIdQuery.data?.model === ProductModelType.Consumption
  // );
  // console.log(tab === QSmartRenderType.Plan);
  // console.log({sections});
  // console.log(child1DataByIdQuery.data);

  // useEffect(() => {
  //   if (isUpsellBag && bagData && !isEmpty(bagData.lineItems)) {
  //     console.log({ bagData });
  //     update({
  //       pathName: 'bags',
  //       payload: { lineItems: bagData.lineItems, productConfigurationId: bagData.configuration.id }
  //     });
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [isUpsellBag, bagData]);

  useEffect(() => {
    if (planDefQuery?.isSuccess || preferenceDefQuery?.isSuccess) {
      switch (tab) {
        case QSmartRenderType.Plan:
          setAllFields(getRevEntitlementPlanMetadata({ entityDef: planDefQuery?.data }));
          break;
        case QSmartRenderType.Preference:
          setAllFields(getRevEntitlementPrefMetadata({ entityDef: preferenceDefQuery?.data }));
          break;
        default:
          break;
      }
    }
  }, [planDefQuery, preferenceDefQuery, tab]);

  const handleBack = () =>
    showBag ? setShowBag(false) : router.push(`/dashboard/revenueEntitlement/${entitlementId}?tab=${tab}`);

  const handleActionTab = (mode: Mode) => {
    if (decodeURIComponent(tab) !== QSmartRenderType.BillingPreferences) {
      setModalState({ mode, entity: tab, data: child1DataByIdQuery.data });
    } else {
      setIsEditModalOpen(true);
    }
  };

  const onActivated = async () => {
    const payload = {
      ...child1DataByIdQuery.data,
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

  const handleViewRow = (tabId: string, subtab: QSmartRenderType) => {
    // const child2Id = subtab === QSmartRenderType.Aggregators ? child1DataByIdQuery?.data?.planNumber : tabId;
    return router.push(`${pathname}/${subtab}?child1Id=${id}&child2Id=${tabId}`);
  };

  const handleRowAction = (data: any, entity: QSmartRenderType, mode: Mode) =>
    setModalState({
      mode,
      entity,
      data: {
        ...data,
        revenueEntitlementId: revEntitlementByIdQuery?.data?.id,
        revEntitlementName: revEntitlementByIdQuery?.data?.name
      }
    });

  const handleRefetch = () => {
    child1DataByIdQuery?.refetch();
  };

  const goToBag = async () => {
    await dispatch(bagAPI.endpoints.getBagByConfigId.initiate(bagData?.configuration.id, { forceRefetch: true }));
    setShowBag(true);
    setRevenueEntitlementPlan({
      revenueEntitlement: revEntitlementByIdQuery.data,
      plan: child1DataByIdQuery.data
    });
  };

  const handleCloseModal = () => setModalState(undefined);

  const handleImport = async () => {
    try {
      const planId = child1DataByIdQuery?.data?.id || id;
      const planName = child1DataByIdQuery?.data?.productName || child1DataByIdQuery?.data?.name;

      if (!planId) {
        console.error('Plan ID is not available for import');
        dispatchResponseMessage({
          response: '',
          entity: 'Import',
          messageType: 'error',
          name: '',
          infoMessage: 'Plan ID is required for import'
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

        // Add metaData as JSON string (matching the curl request)
        const metaData = {
          objectName: 'PLANUSAGE',
          objectType: 'PLANUSAGE',
          planId: planId,
          planName: planName,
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
              infoMessage: `File imported successfully for plan ${planName}`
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
      const planId = child1DataByIdQuery?.data?.id || id;
      const scopeNumber = child1DataByIdQuery?.data?.planNumber || child1DataByIdQuery?.data?.name;
      const entityType = 'Plan';

      if (!planId) {
        console.error('Plan ID is not available for export');
        dispatchResponseMessage({
          response: '',
          entity: 'Export',
          messageType: 'error',
          name: '',
          infoMessage: 'Plan ID is required for export'
        });
        return;
      }

      // Use direct axios call like the reference function
      const token = getLocalStorage('accessToken');
      const url = `${process.env.NEXT_PUBLIC_DOCGEN_URI}/download-plan-usage-excel/${planId}?scopeNumber=${scopeNumber}&entityType=${entityType}`;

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
      a.setAttribute('download', `plan-usage-${scopeNumber}.xlsx`);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(href);

      dispatchResponseMessage({
        response: '',
        entity: 'Export',
        messageType: 'info',
        name: '',
        infoMessage: 'Plan usage excel exported successfully'
      });
    } catch (error: any) {
      console.error('Export failed:', error);
      dispatchResponseMessage({
        response: '',
        entity: 'Export',
        messageType: 'error',
        name: '',
        infoMessage: `Failed to export plan usage excel: ${error.message || 'Unknown error'}`
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spin spinning={loading} indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />}>
      <RevenueEntitlementLayout
        headingProps={{
          title: child1DataByIdQuery.data?.productName || getBillingPrefQuery.data?.name,
          onBack: handleBack,
          breadcrumb: [
            { title: 'Revenue Entitlements', href: '/dashboard/revenueEntitlement' },
            { title: revEntitlementByIdQuery?.data?.name, href: `/dashboard/revenueEntitlement/${entitlementId}` },
            // { title: tab, href: `/dashboard/revenueEntitlement/${entitlementId}?tab=${tab}` },
            { title: tab },
            { title: child1DataByIdQuery.data?.productName },
            ...(showBag ? [{ title: 'Bag' }] : [])
          ],
          buttons: [
            <>
              {child1DataByIdQuery?.data?.status?.toLowerCase() === 'created' &&
                child1DataByIdQuery?.data?.hasPricing && (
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
            {
              tooltipProps: { title: 'Upsell' },
              buttonProps: {
                icon: <ShoppingOutlined />,
                onClick: goToBag
              }
            },
            common.onEdit(() => handleActionTab(Mode.Edit)),
            ...(decodeURIComponent(tab) !== QSmartRenderType.BillingPreferences
              ? [common.onDelete(() => handleActionTab(Mode.Delete))]
              : [])
          ]
        }}
        error={child1DataByIdQuery.error}
        onReload={handleRefetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        {isFetchingBagData && <Loading />}
        {showBag && (
          <>
            <CustomBar
              left={(common) => [
                common.tabs({
                  items: [
                    { key: 'recipes', label: 'Recipes' },
                    { key: 'bag', label: 'Bag' }
                  ],
                  activeKey: bagTab,
                  onChange: setBagTab
                })
              ]}
            />
            <div style={{ height: 'calc(100% - 44px)' }}>
              {bagTab === 'recipes' && (
                <Table
                  loading={recipesByScopeQuery.isFetching}
                  table={{
                    rowData: recipesByScopeQuery.data,
                    columnDefs: mapTableColumns({
                      fields: getPriceRecipeMetadata({}),
                      selectionMap: selectOptionsQuery?.data
                    })
                  }}
                />
              )}
              {bagTab === 'bag' && <Bag entity="" />}
            </div>
          </>
        )}
        {!showBag && (
          <Flex vertical gap={themeToken.padding} className="h-full">
            {decodeURIComponent(tab) !== QSmartRenderType.BillingPreferences ? (
              <ScrollSpy
                initialSection={tab}
                sections={sections}
                titles={sections.map((section) => (section === tab ? 'Details' : section))}
              >
                {sections?.map((eachSect: any) => (
                  <>
                    {eachSect === tab && (
                      <DetailRenderer
                        items={allFields}
                        numCols={3}
                        objectDetail={child1DataByIdQuery?.data}
                        selectionMap={selectOptionsQuery?.data}
                      />
                    )}

                    {eachSect !== tab && (
                      <RevenueEntitlementRelationTable
                        currencyCode={child1DataByIdQuery.data?.currencyIsoCode}
                        key={eachSect}
                        onView={handleViewRow}
                        onEdit={handleRowAction}
                        onDelete={handleRowAction}
                        planData={child1DataByIdQuery?.data}
                        parentData={child1DataByIdQuery?.data}
                        childType={eachSect}
                        child1Id={id ?? undefined}
                        entitlementId={entitlementId}
                      />
                    )}
                  </>
                ))}
              </ScrollSpy>
            ) : (
              <>
                <DetailRenderer
                  items={getBillingPreferencesMetadata({})}
                  numCols={3}
                  objectDetail={getBillingPrefQuery?.data}
                  selectionMap={selectOptionsQuery?.data}
                />
                <BillingPreferencesConfigurationModal
                  open={isEditModalOpen}
                  entity={EntityNames.Crm.billing_preferences}
                  onCancel={() => setIsEditModalOpen(false)}
                  query={getBillingPrefQuery}
                  scope="RevenueEntitlement"
                  referenceId={entitlementId}
                  editData={getBillingPrefQuery?.data}
                />
              </>
            )}
          </Flex>
        )}
      </RevenueEntitlementLayout>
    </Spin>
  );
};

export default TabDetail;
