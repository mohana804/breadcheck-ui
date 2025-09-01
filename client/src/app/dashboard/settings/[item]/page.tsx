'use client';
import React, { useEffect, useState } from 'react';

// eslint-disable-next-line no-unused-vars
import { EditOutlined } from '@ant-design/icons';
import { theme as antTheme, Button, Flex, Form } from 'antd';
import { isEmpty, startCase } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import { getWorkspaceMetadata } from '@/components/common/metadata/settings/workSpace';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import ModalForm from '@/components/common/modal/ModalForm';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Text, Title } from '@/components/custom/Typography';
import BillingPreferencesConfigurationModal from '@/components/settings/modal/BillingPreferencesConfigurationModal';
import ConfigureGridColumns from '@/components/settings/modal/ConfigureGridColumns';
import ContractNotificationModal from '@/components/settings/modal/ContractNotificationModal';
import CreateWorkspaceModal from '@/components/settings/modal/CreateWorkspaceModal';
import BillingSettingView from '@/components/settings/view/BillingSettingView';
import ConfigurationView from '@/components/settings/view/ConfigurationView';
import ConnectorView from '@/components/settings/view/ConnectorView';
import GeneralSettingView from '@/components/settings/view/GeneralSettingView';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetCrmObjectQuery, useGetUserPreferencesQuery } from '@/redux/actions';
import {
  useDeleteDynamicLayoutByIdMutation,
  useGetAllDynamicLayoutQuery,
  useUpsertDynamicLayoutMutation
} from '@/redux/actions/dynamicAPI';
import { Mode } from '@/types/modal';
import ComingSoonSVG from '@public/coming-soon.svg';

import { billingTabs, connectorsTabs, contractsTabs, generalTabs, offerTabs } from '../helper';

const LeftSideItem = styled('div')`
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    background: ${(props) => props.theme.antd.colorPrimaryBg};
  }
`;
const Page: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();
  const [form] = Form.useForm<any>();
  const { token } = antTheme.useToken();
  const itemName = startCase(params.item);

  const [tabs, setTabs] = useState<any>([]);
  const [selectedTab, setSelectedTab] = useState<any>(tabs[0]);
  const [openedModal, setOpenedModal] = useState<
    | 'generalConfiguration'
    | 'offerConfiguration'
    | 'quoteStatus'
    | 'catalog'
    | 'bag'
    | 'contractStatus'
    | 'salesforce'
    | 'mappers'
    | 'docuSign'
    | 'emailServices'
    | 'billingPreferences'
    | 'taxInvoices'
    | 'priceListItem'
    | 'product'
    | 'quote'
    | 'contract'
    | 'createWorkspace'
    | 'editWorkspace'
    | 'deleteWorkspace'
    | 'orgSetting'
    | 'scrollSpy'
    | undefined
  >();
  const [currentWorkspace, setCurrentWorkspace] = useState<any>(null);
  const [searchText, setSearchText] = useState('');

  const { data: preferences } = useGetUserPreferencesQuery({});
  const getBillingPrefQuery = useGetCrmObjectQuery({
    pathName: `${ApiPathNames.Crm.billing_preferences}/Organization/orgId`
  });

  // Workspace CRUD hooks
  const {
    data: allDynamicLayout,
    isLoading: isLoadingAllDynamicLayout,
    refetch: refetchAllDynamicLayout
  } = useGetAllDynamicLayoutQuery({ page: 0, size: 1000 }, { skip: params.item !== 'workspaceConfiguration' });
  const [upsertDynamicLayout, { isLoading: upsertingDynamicLayout }] = useUpsertDynamicLayoutMutation();
  const [deleteDynamicLayout, { isLoading: deletingDynamicLayout }] = useDeleteDynamicLayoutByIdMutation();

  // Workspace table data
  const [workspaceRowData, setWorkspaceRowData] = useState<any[]>([]);
  useEffect(() => {
    if (params.item === 'workspaceConfiguration' && allDynamicLayout) {
      setWorkspaceRowData(allDynamicLayout?.filter((data: any) => data?.type === 'Workspace') || []);
    }
  }, [allDynamicLayout, isLoadingAllDynamicLayout, searchText, params.item]);

  const handleView = (id: string) => {
    router.push(`/dashboard/settings/workspaceConfiguration/${id}`);
  };
  // Modal open/close handlers
  const handleWorkspaceCreate = () => {
    setOpenedModal('createWorkspace');
  };
  const handleWorkspaceEdit = (id: string) => {
    const found = workspaceRowData.find((r) => r.id === id);
    setCurrentWorkspace(found);
    form.setFieldsValue({ ...found });
    setOpenedModal('editWorkspace');
  };
  const handleWorkspaceDelete = (id: string) => {
    const found = workspaceRowData.find((r) => r.id === id);
    setCurrentWorkspace(found);
    setOpenedModal('deleteWorkspace');
  };
  const handleWorkspaceModalClose = () => {
    setOpenedModal(undefined);
    setCurrentWorkspace(null);
    form.resetFields();
  };

  // CRUD actions
  const handleWorkspaceDeleteConfirm = async () => {
    if (currentWorkspace?.id) {
      await deleteDynamicLayout({
        model: 'Workspace',
        id: currentWorkspace.id,
        pathName: 'workspaceConfiguration',
        getAllPathName: 'workspaceConfiguration'
      });
      refetchAllDynamicLayout();
      handleWorkspaceModalClose();
    }
  };
  const handleWorkspaceSubmit = async () => {
    const payload = {
      ...currentWorkspace,
      type: 'Workspace',
      status: openedModal === 'createWorkspace' ? 'Public' : currentWorkspace?.status,
      ...form.getFieldsValue()
    };
    await upsertDynamicLayout(payload);
    refetchAllDynamicLayout();
    handleWorkspaceModalClose();
  };
  const handleWorkspaceSearch = (val: string) => setSearchText(val);
  const handleWorkspaceReload = () => refetchAllDynamicLayout();

  // Tabs setup
  useEffect(() => {
    let _tabs: any[] = [];
    switch (params.item) {
      case 'generalSettings':
        _tabs = generalTabs;
        break;
      case 'offerConfiguration':
        _tabs = offerTabs;
        break;
      case 'contractConfiguration':
        _tabs = contractsTabs;
        break;
      case 'connectors':
        _tabs = connectorsTabs;
        break;
      case 'billingSettings':
        _tabs = billingTabs;
        break;
      case 'userSettings':
      case 'subscriptionConfiguration':
      case 'workspaceConfiguration':
      default:
        _tabs = [];
        break;
    }
    setTabs(_tabs);
    setSelectedTab(_tabs?.[0]?.key);
  }, [params]);

  // eslint-disable-next-line no-unused-vars
  const handleClickEdit = () => {
    setOpenedModal(selectedTab);
  };

  return (
    <div className="h-full overflow-hidden">
      {isEmpty(tabs) && params.item !== 'workspaceConfiguration' ? (
        <Flex gap={12} vertical align="center">
          <Image src={ComingSoonSVG} alt="Coming soon" width={400} height={400} />
          <Title level={2}>Coming Soon</Title>
          <Title level={4}>Please try again.</Title>
          <Button onClick={() => router.push('/dashboard/settings')} type="primary">
            Back to Settings
          </Button>
        </Flex>
      ) : (
        <CommonPageLayout
          headingProps={{
            title: itemName,
            entityName: EntityNames.Setup.userPreference,
            breadcrumb: [{ title: 'Settings', href: '/dashboard/settings' }, { title: itemName }],
            onBack: () => router.push('/dashboard/settings')
          }}
          modals={[
            (openedModal == 'catalog' || openedModal == 'bag') && (
              <ConfigureGridColumns
                open={true}
                entity={openedModal}
                onCancel={() => setOpenedModal(undefined)}
                onRefetch={() => alert(6)}
              />
            ),
            (openedModal === 'billingPreferences' || openedModal === 'taxInvoices') && (
              <BillingPreferencesConfigurationModal
                open={true}
                entity={openedModal}
                onCancel={() => setOpenedModal(undefined)}
                query={getBillingPrefQuery}
              />
            ),
            openedModal === 'createWorkspace' && (
              <CreateWorkspaceModal
                open={openedModal === 'createWorkspace'}
                onCancel={() => setOpenedModal(undefined)}
                onCreateFromScratch={() => {
                  router.push('/dashboard/settings/workspaceConfiguration/new');
                  setOpenedModal(undefined);
                }}
                onSelectTemplate={() => {
                  setOpenedModal(undefined);
                }}
              />
            ),
            openedModal === 'editWorkspace' && (
              <ModalForm
                key="modal-edit-workspace"
                width={500}
                open={openedModal === 'editWorkspace'}
                form={form}
                mode={Mode.Edit}
                title={generateModalTitle(['Workspace', `Edit ${currentWorkspace?.name || ''}`])}
                fields={getWorkspaceMetadata({}).filter((f) => f.isEditable)}
                onCancel={handleWorkspaceModalClose}
                onSubmit={handleWorkspaceSubmit}
                submitting={upsertingDynamicLayout}
              />
            ),
            openedModal === 'deleteWorkspace' && (
              <ModalConfirm
                key="confirm-delete-dynamic-modal"
                loading={deletingDynamicLayout}
                type="Delete"
                open={openedModal === 'deleteWorkspace'}
                name={currentWorkspace?.name}
                entity="Workspace"
                onCancel={handleWorkspaceModalClose}
                onConfirm={handleWorkspaceDeleteConfirm}
              />
            ),
            openedModal === 'orgSetting' && (
              <ContractNotificationModal
                open={true}
                onCancel={() => setOpenedModal(undefined)}
                onSubmit={() => setOpenedModal(undefined)}
                initialValues={preferences?.settings?.contractNotification || {}}
              />
            )
          ]}
        >
          <Flex gap={12} className="h-full">
            {params.item === 'workspaceConfiguration' ? (
              <Table
                table={{
                  columnDefs: mapTableColumns({
                    fields: getWorkspaceMetadata({}),
                    onEdit: handleWorkspaceEdit,
                    onDelete: handleWorkspaceDelete,
                    onView: handleView
                  }),
                  rowData: workspaceRowData
                }}
                tableActionsProps={{
                  onCreate: handleWorkspaceCreate,
                  onFilter: () => {},
                  onReload: handleWorkspaceReload,
                  numBulkItems: 0,
                  onSearchValueChange: handleWorkspaceSearch,
                  onExecuteBulkActions: () => {}
                }}
              />
            ) : (
              <>
                <Flex vertical className="w-[234px] gap-1">
                  {tabs.map((tab: { key: string; label: string }) => (
                    <LeftSideItem
                      key={tab.key}
                      style={{ backgroundColor: selectedTab === tab.key ? token.colorPrimaryBg : undefined }}
                      onClick={() => setSelectedTab(tab.key)}
                    >
                      <Text level={2}>{tab.label}</Text>
                    </LeftSideItem>
                  ))}
                </Flex>

                <div
                  className="flex-1 h-full p-4 rounded-lg overflow-auto"
                  style={{ border: `1px solid ${token.colorBorder}` }}
                >
                  {params.item !== 'connectors' && (
                    <Flex className="justify-between">
                      <Title
                        className="mb-3"
                        style={{ visibility: params.item === 'connectors' ? 'hidden' : undefined }}
                      >
                        {startCase(selectedTab)}
                      </Title>
                      <Button icon={<EditOutlined />} type="text" onClick={handleClickEdit}>
                        Edit
                      </Button>
                    </Flex>
                  )}
                  {params.item == 'generalSettings' && (
                    <GeneralSettingView
                      preferences={preferences}
                      selectedTab={selectedTab}
                      openedModal={openedModal}
                      setOpenedModal={setOpenedModal}
                    />
                  )}
                  {(params.item == 'offerConfiguration' || params.item == 'contractConfiguration') && (
                    <ConfigurationView
                      preferences={preferences}
                      type={params.item == 'offerConfiguration' ? 'offer' : 'contract'}
                      selectedTab={selectedTab}
                      openedModal={openedModal}
                      setOpenedModal={setOpenedModal}
                    />
                  )}
                  {params.item == 'connectors' && <ConnectorView selectedTab={selectedTab} />}
                  {params.item == 'billingSettings' && (
                    <BillingSettingView query={getBillingPrefQuery} selectedTab={selectedTab} />
                  )}
                </div>
              </>
            )}
          </Flex>
        </CommonPageLayout>
      )}
    </div>
  );
};

export default Page;
