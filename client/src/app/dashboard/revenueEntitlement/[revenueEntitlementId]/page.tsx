'use client';

import React, { useEffect, useState } from 'react';

import { SaveOutlined, ShoppingOutlined } from '@ant-design/icons';
import { Flex, theme } from 'antd';
import { Dayjs } from 'dayjs';
import { find, isEmpty } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import Bag from '@/components/bag/Bag';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getInvoiceHeaderMetadata } from '@/components/common/metadata/billing/billing';
import { getRevEntitlementMetadata } from '@/components/common/metadata/qSmart';
import { getPriceRecipeMetadata } from '@/components/common/metadata/setup';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import { CustomBar } from '@/components/common2';
import BillingPreferencesTable from '@/components/cpq/quote/BillingPreferencesTable';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import ManualInvoiceModal from '@/components/modals/ManualInvoiceModal';
import DisablePastDatePicker from '@/components/qSmart/DisablePastDatePicker';
import PlansJourney from '@/components/qSmart/PlansJourney';
import RevenueEntitlementLayout from '@/components/qSmart/RevenueEntitlementLayout';
import RevenueEntitlementRelationTable from '@/components/qSmart/RevenueEntitlementRelationTable';
import CreateAgentModal from '@/components/revenueEntitlement/CreateAgentModal';
import UsageCollectorsModal from '@/components/revenueEntitlement/UsageCollectorsModal';
import BillingPreferencesConfigurationModal from '@/components/settings/modal/BillingPreferencesConfigurationModal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QSmartRenderType } from '@/constants/renderType';
import useBag from '@/contexts/bag/BagContext';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetCrmObjectQuery,
  useGetMetabenchObjByNameQuery,
  useGetQSmartObjectQuery,
  useGetQSmartObjectsByParentQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useGetSmartQuoteDataByTypeQuery,
  useUpdateQSmartObjectMutation,
  useUpsertBillingObjectMutation
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { mapToUnixDate } from '@/utils/dateUtils';

type Props = { params: Params };

const RevEntitlementDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { revenueEntitlementId } = params;
  const { token: themeToken } = theme.useToken();
  const [update, { isLoading: isActivating }] = useUpdateQSmartObjectMutation();
  const [invoiceUpsert] = useUpsertBillingObjectMutation();
  const { setRevenueEntitlementPlan } = useCatalog();
  const { initialBag } = useBag();

  const [openAgentModal, setOpenAgentModal] = useState(false);
  const [pagination, setPagination] = useState({ page: 0, size: 10 });
  const [allFields, setAllFields] = useState<any>([]);
  const [modalState, setModalState] = useState<{ entity: QSmartRenderType; mode: Mode; data?: any }>();
  const [sections] = useState<QSmartRenderType[]>([
    QSmartRenderType.RevenueEntitlement,
    QSmartRenderType.Plan,
    QSmartRenderType.Preference,
    QSmartRenderType.PlansJourney,
    QSmartRenderType.BillingPreferences,
    QSmartRenderType.Invoices
  ]);
  const [billingPrefModal, setBillingPrefModal] = useState<any>(null);
  const [editData, setEditData] = useState<any>({});
  const [hasActivate, setHasActivate] = useState<boolean>(false);
  const [isManualInvoiceModalOpen, setIsManualInvoiceModalOpen] = useState(false);
  const [isUsageCollectorsModalOpen, setIsUsageCollectorsModalOpen] = useState(false);
  const [showBag, setShowBag] = useState(false);
  const [bagTab, setBagTab] = useState('recipes');

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.QSmart.revenue_entitlement,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const revEntitlementByIdQuery = useGetQSmartObjectQuery(
    {
      pathName: `${ApiPathNames.QSmart.revenue_entitlement}/${revenueEntitlementId}`
    },
    { skip: !revenueEntitlementId }
  );

  const getBillingPrefQuery = useGetCrmObjectQuery(
    {
      pathName: `${ApiPathNames.Crm.billing_preferences}/RevenueEntitlement/${revenueEntitlementId}`
    },
    { skip: !revenueEntitlementId }
  );

  const getPlanstQuery = useGetQSmartObjectsByParentQuery(
    { pathName: `${ApiPathNames.QSmart.plan}/entitlement/${revenueEntitlementId}` },
    { skip: !revenueEntitlementId }
  );

  const recipesByScopeQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.priceRecipe_by_scope_and_value}?scope=entitlement&scopeValue=${revenueEntitlementId}`
    },
    { skip: !showBag && bagTab !== 'bag' }
  );

  const invoicesQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { entitlementid: revenueEntitlementId },
      limit: pagination.size,
      offset: pagination.page,
      type: 'invoiceheader'
    },
    { skip: !revenueEntitlementId }
  );

  useEffect(() => {
    if (!revEntitlementByIdQuery.data) return;
    setRevenueEntitlementPlan({
      revenueEntitlement: revEntitlementByIdQuery.data
    });
    initialBag({ revenueEntitlementId: revEntitlementByIdQuery.data.id });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revEntitlementByIdQuery]);

  useEffect(() => {
    getPlanstQuery.refetch();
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

  const handleActionRevEntitlement = (mode: Mode) => {
    setModalState({ mode, entity: QSmartRenderType.RevenueEntitlement, data: revEntitlementByIdQuery.data });
  };

  const handleViewRow = (tabId: string, tab: QSmartRenderType) => router.push(`${pathname}/${tab}?child1Id=${tabId}`);

  const handleEditRow = (id: string, tab: QSmartRenderType) => {
    if (tab === QSmartRenderType.BillingPreferences) {
      const findItem = find(getBillingPrefQuery?.data, (i) => i.id === id);
      setEditData(findItem);
      setBillingPrefModal(true);
    } else {
      setEditData(null);
    }
  };

  const onCustom = (data: any, entity: QSmartRenderType, mode: Mode) => {
    if (data) {
      setModalState({
        mode,
        entity,
        data: {
          revenueEntitlementId: revEntitlementByIdQuery?.data?.id,
          revEntitlementName: revEntitlementByIdQuery?.data?.name
        }
      });
    }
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
    revEntitlementByIdQuery?.refetch();
  };

  const onActivated = async (unixDate: number) => {
    try {
      const payload = {
        ...revEntitlementByIdQuery.data,
        status: 'activated',
        activationDate: unixDate
      };
      const response: any = await update({ pathName: ApiPathNames.QSmart.revenue_entitlement, payload });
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
        getPlanstQuery.refetch();
        handleRefetch();
        setHasActivate(false);
      } else if (!isEmpty(response?.error?.error)) {
        dispatchResponseMessage({
          response: '',
          entity: ApiPathNames.QSmart.revenue_entitlement,
          messageType: 'error',
          name: '',
          errorMessage: <>{response.error.error}</>
        });
      }
    } catch (error: any) {
      dispatchResponseMessage({
        response: '',
        entity: ApiPathNames.QSmart.revenue_entitlement,
        messageType: 'error',
        name: '',
        errorMessage: <>{error.message}</>
      });
    }
  };

  const handleManualInvoiceSubmit = async (startDate: Dayjs, endDate: Dayjs) => {
    await invoiceUpsert({
      pathName: 'invoices/generate',
      payload: {
        entitlementId: revenueEntitlementId,
        startDate: mapToUnixDate(startDate),
        endDate: mapToUnixDate(endDate)
      }
    });
    dispatchResponseMessage({
      response: '',
      entity: 'Invoice',
      messageType: 'info',
      name: '',
      infoMessage: <>Your invoice has been created successfully</>
    });
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handleCloseModal = () => setModalState(undefined);

  const goToBag = async () => {
    // await dispatch(bagAPI.endpoints.getBagByConfigId.initiate(bagData?.configuration.id, { forceRefetch: true }));
    setShowBag(true);
  };

  const handleBack = () => (showBag ? setShowBag(false) : router.push(`/dashboard/revenueEntitlement`));

  return (
    <>
      <ManualInvoiceModal
        open={isManualInvoiceModalOpen}
        onClose={() => setIsManualInvoiceModalOpen(false)}
        onSubmit={handleManualInvoiceSubmit}
      />

      {isUsageCollectorsModalOpen && revEntitlementByIdQuery.data && (
        <UsageCollectorsModal
          revenueEntitlement={revEntitlementByIdQuery.data}
          onClose={() => setIsUsageCollectorsModalOpen(false)}
        />
      )}
      {billingPrefModal && (
        <BillingPreferencesConfigurationModal
          open={billingPrefModal}
          entity={EntityNames.Crm.billing_preferences}
          onCancel={() => {
            setEditData({});
            setBillingPrefModal(undefined);
          }}
          query={getBillingPrefQuery}
          scope="RevenueEntitlement"
          referenceId={revEntitlementByIdQuery?.data?.id}
          editData={editData}
        />
      )}
      <RevenueEntitlementLayout
        headingProps={{
          title: revEntitlementByIdQuery.data?.name,
          onBack: handleBack,
          breadcrumb: [
            { title: 'Revenue Entitlements', href: '/dashboard/revenueEntitlement' },
            { title: revEntitlementByIdQuery?.data?.name }
          ],
          buttons: [
            <Button key="add-agent-button" size="large" type="primary" onClick={() => setOpenAgentModal(true)}>
              Create Agent
            </Button>,
            <>
              {revEntitlementByIdQuery?.data?.status.toLowerCase() === 'created' && (
                <Button key="activate" size="large" icon={<SaveOutlined />} onClick={() => setHasActivate(true)}>
                  Activate
                </Button>
              )}
              {revEntitlementByIdQuery?.data?.status.toLowerCase() === 'activated' && (
                <Button key="manual-invoice" size="large" onClick={() => setIsManualInvoiceModalOpen(true)}>
                  Generate Manual Invoice
                </Button>
              )}
              <Button
                key="usage-collectors"
                size="large"
                type="primary"
                onClick={() => setIsUsageCollectorsModalOpen(true)}
              >
                Usage Collectors
              </Button>
            </>
          ],
          iconButtons: (common) => [
            {
              tooltipProps: { title: 'Renewal' },
              buttonProps: {
                icon: <ShoppingOutlined />,
                onClick: goToBag
              }
            },
            common.onEdit(() => handleActionRevEntitlement(Mode.Edit)),
            common.onDelete(() => handleActionRevEntitlement(Mode.Delete))
          ]
        }}
        error={revEntitlementByIdQuery.error}
        onReload={handleRefetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        {openAgentModal && <CreateAgentModal onCancel={() => setOpenAgentModal(false)} />}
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
          <>
            <Flex vertical gap={themeToken.padding} className="h-full">
              <ScrollSpy
                initialSection={searchParams?.get('tab') ?? undefined}
                sections={sections}
                titles={[
                  'Details',
                  QSmartRenderType.Plan,
                  QSmartRenderType.Preference,
                  'Plans Journey',
                  QSmartRenderType.BillingPreferences,
                  'Invoices'
                ]}
              >
                {sections.map((eachSect: QSmartRenderType) => (
                  <>
                    {eachSect === QSmartRenderType.RevenueEntitlement && (
                      <>
                        {revEntitlementByIdQuery?.isError && (
                          <ErrorResult
                            error={revEntitlementByIdQuery?.error}
                            errorMessage="Error while fetching Revenue Entitlement data!"
                          />
                        )}
                        {revEntitlementByIdQuery?.isSuccess && (
                          <DetailRenderer
                            items={allFields}
                            numCols={3}
                            objectDetail={revEntitlementByIdQuery?.data}
                            selectionMap={selectOptionsQuery?.data}
                          />
                        )}
                      </>
                    )}

                    {eachSect === QSmartRenderType.PlansJourney && (
                      <PlansJourney revenueEntitlementId={revenueEntitlementId} />
                    )}

                    {eachSect === QSmartRenderType.BillingPreferences && (
                      <>
                        <Flex className="justify-end">
                          <Button onClick={() => setBillingPrefModal(true)}>Add</Button>
                        </Flex>
                        <BillingPreferencesTable
                          query={getBillingPrefQuery}
                          handleView={(id: any) => handleViewRow(id, QSmartRenderType.BillingPreferences)}
                          handleEdit={(id: any) => handleEditRow(id, QSmartRenderType.BillingPreferences)}
                        />
                      </>
                    )}

                    {eachSect === QSmartRenderType.Invoices && (
                      <Table
                        loading={invoicesQuery.isLoading}
                        error={invoicesQuery.error}
                        table={{
                          columnDefs: mapTableColumns({
                            fields: getInvoiceHeaderMetadata(),
                            onView: (id: string) =>
                              router.push(`/dashboard/billing/${revenueEntitlementId}/invoice-header/${id}`)
                          }),
                          rowData: invoicesQuery.data?.results
                        }}
                        pagination={{
                          total: invoicesQuery.data?.totalRecords,
                          size: 'small',
                          current: invoicesQuery.data?.page,
                          defaultPageSize: pagination.size,
                          onChange: handlePaginationChange
                        }}
                      />
                    )}

                    {eachSect !== QSmartRenderType.RevenueEntitlement &&
                      eachSect !== QSmartRenderType.PlansJourney &&
                      eachSect !== QSmartRenderType.BillingPreferences &&
                      eachSect !== QSmartRenderType.Invoices && (
                        <RevenueEntitlementRelationTable
                          key={eachSect}
                          onView={handleViewRow}
                          onEdit={handleRowAction}
                          onDelete={handleRowAction}
                          parentData={revEntitlementByIdQuery?.data}
                          childType={eachSect}
                          onCustom={onCustom}
                        />
                      )}
                  </>
                ))}
              </ScrollSpy>
            </Flex>
            {hasActivate && (
              <DisablePastDatePicker
                title={revEntitlementByIdQuery?.data?.name}
                handleDateSelected={(date) => onActivated(Number(date))}
                open={hasActivate}
                handleClose={() => setHasActivate(false)}
                isLoading={isActivating}
              />
            )}
          </>
        )}
      </RevenueEntitlementLayout>
    </>
  );
};

export default RevEntitlementDetail;
