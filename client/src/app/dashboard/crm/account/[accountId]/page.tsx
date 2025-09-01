'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { PlusOutlined, TableOutlined, UploadOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Button, Dropdown, Flex, Modal, Tabs, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import BillingDashboard from '@/app/dashboard/billing/page';
import ImportTable from '@/components/catalog/import/ImportTable';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getAccountMetadata } from '@/components/common/metadata/crm';
import ScrollSpy from '@/components/common/ScrollSpy';
import CromOptyFormModal from '@/components/cpq/quote/modal/CromOptyFormModal';
import QuoteFormModal from '@/components/cpq/quote/modal/QuoteFormModal';
import AccountCatalog from '@/components/crm/AccountCatalog';
import AccountHierarchy from '@/components/crm/AccountHierarchy';
import { AccountWallet } from '@/components/crm/AccountWallet';
import CrmLayout from '@/components/crm/CrmLayout';
import CrmRelatedEntityTable from '@/components/crm/RelatedEntityTable';
import ReportModal from '@/components/crm/ReportModal';
import { LabelNames } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import {
  useGetAllRbacObjectsQuery,
  useGetCrmObjectByIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSFAccountDetailsMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { getCrmRelatedEntityByTab } from '@/utils/type';

type Props = { params: Params };
/* eslint-disable */
enum AccountLayoutType {
  Detail = 'Detail',
  Entitlement = 'Entitlement',
  Catalog = 'Catalog',
  Wallets = 'Wallets'
}

const AccountDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { accountId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ entity: CrmRenderType; mode: Mode; data?: any }>();
  const [showHierarchy, setShowHierarchy] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [quoteMode, setQuoteMode] = useState<Mode>();
  const [crmOptyModalData, setCrmOptyModalData] = useState<any>(null);
  const [uploadCatalogMode, setUploadCatalogMode] = useState<'Catalog DataSet' | 'NSC DataSet'>();
  const [fetchSFData] = useGetSFAccountDetailsMutation();
  const { entityPermission } = usePermissions(EntityNames.Crm.account);
  const [layoutType, setLayoutType] = useState<AccountLayoutType>(AccountLayoutType.Detail);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Crm.account,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const accountByIdQuery = useGetCrmObjectByIdQuery({ id: accountId, type: crm_types.accounts }, { skip: !accountId });
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });

  const [accountManagerName, setAccountManagerName] = useState<string>('');

  useEffect(() => {
    if (allUsersQuery.isSuccess && allUsersQuery.data && accountByIdQuery?.data?.accountManager) {
      setAccountManagerName(
        allUsersQuery.data.find((user: any) => user.id === accountByIdQuery.data.accountManager)?.name
      );
    }
  }, [allUsersQuery, accountByIdQuery]);

  const handleActionAccount = (mode: Mode) => {
    setModalState({
      mode,
      entity: CrmRenderType.Account,
      data: accountByIdQuery.data
    });
  };

  const handleViewRelatedEntity = (id: string, tab: CrmRenderType) =>
    router.push(`${pathname}/${tab}/${id}?accountName=${accountByIdQuery?.data?.name}`);

  const handleAddRelatedEntity = (tab: CrmRenderType) => {
    setModalState({
      mode: Mode.Create,
      entity: tab,
      data: {
        isRelatedEntity: true,
        parentId: accountByIdQuery.data?.id,
        parentName: accountByIdQuery.data?.name
      }
    });
  };

  const handleActionRelatedEntity = (data: any, tab: CrmRenderType, mode: Mode) => {
    if (data) {
      setModalState({
        mode,
        entity: tab,
        data: {
          ...data,
          isRelatedEntity: true,
          parentId: accountByIdQuery.data?.id,
          parentName: accountByIdQuery.data?.name
        }
      });
    }
  };

  const handleBack = () => {
    if (showHierarchy) {
      setShowHierarchy(false);
    } else {
      router.push('/dashboard/crm/account');
    }
  };

  const handleCloseModal = () => {
    if (modalState) setModalState(undefined);
    if (quoteMode) setQuoteMode(undefined);
    if (uploadCatalogMode) setUploadCatalogMode(undefined);
    if (showReport) setShowReport(false);
  };

  const uploadItems: MenuProps['items'] = [
    {
      key: '1',
      label: (
        <a rel="noopener noreferrer" href="#" onClick={() => setUploadCatalogMode('Catalog DataSet')}>
          Catalog
        </a>
      )
    },
    {
      key: '2',
      label: (
        <a rel="noopener noreferrer" href="#" onClick={() => setUploadCatalogMode('NSC DataSet')}>
          NSC Data
        </a>
      )
    }
  ];

  const fetchAccountFromSF = async () => {
    const sfResponse: any = await fetchSFData(accountByIdQuery.data?.id);
    console.log(sfResponse);
    setCrmOptyModalData('sfResponse?.data');
  };

  const getActions = useCallback(
    (common: any) => {
      const actions = [common.onGraph(() => setShowHierarchy(true)), common.onReport(() => setShowReport(true))];
      if (entityPermission?.permissionTypes?.includes(PermissionType.UPDATE)) {
        actions.push(common.onEdit(() => handleActionAccount(Mode.Edit)));
      }
      if (entityPermission?.permissionTypes?.includes(PermissionType.DELETE)) {
        actions.push(common.onDelete(() => handleActionAccount(Mode.Delete)));
      }
      return actions;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entityPermission?.permissionTypes]
  );

  return (
    <>
      <QuoteFormModal
        editedData={{ accountId: accountByIdQuery.data?.id }}
        mode={quoteMode}
        open={!!(quoteMode && quoteMode !== Mode.Delete)}
        onClose={handleCloseModal}
      />
      {crmOptyModalData && (
        <CromOptyFormModal
          fromDetail={crmOptyModalData}
          open={!!crmOptyModalData}
          onCancel={() => setCrmOptyModalData(null)}
        />
      )}
      {uploadCatalogMode && (
        <Modal width="90%" open title={' '} onCancel={handleCloseModal} footer={null}>
          <ImportTable
            accountId={accountId}
            layoutType={uploadCatalogMode}
            onBack={handleCloseModal}
            source="account"
          />
        </Modal>
      )}
      {showReport && <ReportModal showReport={showReport} handleCloseModal={handleCloseModal} />}
      <CrmLayout
        headingProps={{
          title: accountByIdQuery.data?.name,
          onBack: handleBack,
          entityName: EntityNames.Crm.account,
          buttons: [
            <>
              <Button
                key="addQuoteFromOpportunity"
                size="large"
                type="primary"
                icon={<PlusOutlined />}
                onClick={fetchAccountFromSF}
              >
                CRM Opty
              </Button>
              <Button
                key="addQuoteFromOpportunity"
                size="large"
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setQuoteMode(Mode.Create)}
              >
                {LabelNames.offer_quote}
              </Button>
              <Dropdown menu={{ items: uploadItems }} placement="bottom">
                <Button size="large" type="default" icon={<UploadOutlined />}>
                  Upload
                </Button>
              </Dropdown>
            </>
          ],
          breadcrumb: [
            { title: 'Accounts', href: '/dashboard/crm/account' },
            {
              title: accountByIdQuery?.data?.name,
              href: showHierarchy ? `/dashboard/crm/account/${accountId}` : undefined
            },
            ...(showHierarchy ? [{ title: 'Hierarchy' }] : [])
          ],
          iconButtons: getActions
        }}
        error={accountByIdQuery.error}
        onReload={accountByIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          {showHierarchy ? (
            <AccountHierarchy accountId={accountId} />
          ) : (
            <>
              <Tabs
                className="w-[436px] [&_.ant-tabs-nav]:m-0"
                size="small"
                onChange={(key) => setLayoutType(key as AccountLayoutType)}
                items={Object.keys(AccountLayoutType).map((layout) => ({
                  id: layout,
                  key: layout,
                  label: layout,
                  icon: <TableOutlined />
                }))}
              />
              {layoutType === AccountLayoutType.Detail && (
                <ScrollSpy
                  initialSection={searchParams?.get('tab')}
                  sections={[
                    'Information',
                    'Address',
                    'Contact',
                    'Note',
                    'Opportunity',
                    'Legal Entity',
                    'Billing Preferences'
                  ]}
                  titles={[
                    'Details',
                    'Address',
                    'Contact',
                    'Note',
                    'Opportunity',
                    'Legal Entity',
                    'Billing Preferences'
                  ]}
                >
                  {[
                    <>
                      {accountByIdQuery?.isError && (
                        <ErrorResult
                          error={accountByIdQuery?.error}
                          errorMessage="Error while fetching Account data!"
                        />
                      )}
                      {accountByIdQuery?.isSuccess && (
                        <DetailRenderer
                          items={getAccountMetadata({ entityDef: entityDefQuery?.data })}
                          numCols={3}
                          objectDetail={{
                            ...accountByIdQuery?.data,
                            accountManagerName
                          }}
                          selectionMap={selectOptionsQuery?.data}
                        />
                      )}
                    </>,
                    <CrmRelatedEntityTable
                      key={CrmRenderType.Address}
                      parentId={accountId}
                      parentType={crm_types.accounts}
                      relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.Address)}
                      onAddRelatedEntity={handleAddRelatedEntity}
                      onView={handleViewRelatedEntity}
                      onEdit={handleActionRelatedEntity}
                      onDelete={handleActionRelatedEntity}
                    />,
                    <CrmRelatedEntityTable
                      key={CrmRenderType.Contact}
                      parentId={accountId}
                      parentType={crm_types.accounts}
                      relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.Contact)}
                      onAddRelatedEntity={handleAddRelatedEntity}
                      onView={handleViewRelatedEntity}
                      onEdit={handleActionRelatedEntity}
                      onDelete={handleActionRelatedEntity}
                    />,
                    <CrmRelatedEntityTable
                      key={CrmRenderType.Note}
                      parentId={accountId}
                      parentType={crm_types.accounts}
                      relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.Note)}
                      onAddRelatedEntity={handleAddRelatedEntity}
                      onView={handleViewRelatedEntity}
                      onEdit={handleActionRelatedEntity}
                      onDelete={handleActionRelatedEntity}
                    />,
                    <CrmRelatedEntityTable
                      key={CrmRenderType.Opportunity}
                      parentId={accountId}
                      parentType={crm_types.accounts}
                      relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.Opportunity)}
                      onAddRelatedEntity={handleAddRelatedEntity}
                      onView={handleViewRelatedEntity}
                      onEdit={handleActionRelatedEntity}
                      onDelete={handleActionRelatedEntity}
                    />,
                    <CrmRelatedEntityTable
                      key={CrmRenderType.LegalEntity}
                      parentId={accountId}
                      parentType={crm_types.accounts}
                      relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.LegalEntity)}
                      onAddRelatedEntity={handleAddRelatedEntity}
                      onView={handleViewRelatedEntity}
                      onEdit={handleActionRelatedEntity}
                      onDelete={handleActionRelatedEntity}
                    />,
                    <CrmRelatedEntityTable
                      key={CrmRenderType.BillingPreferences}
                      parentId={accountId}
                      parentType={crm_types.accounts}
                      relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.BillingPreferences)}
                      onAddRelatedEntity={handleAddRelatedEntity}
                      onView={handleViewRelatedEntity}
                      onEdit={handleActionRelatedEntity}
                      onDelete={handleActionRelatedEntity}
                    />
                  ]}
                </ScrollSpy>
              )}
              {layoutType === AccountLayoutType.Entitlement && <BillingDashboard searchParams={accountId} />}
              {layoutType === AccountLayoutType.Catalog && <AccountCatalog account={accountByIdQuery.data} />}
              {layoutType === AccountLayoutType.Wallets && accountByIdQuery.data && (
                <AccountWallet account={accountByIdQuery.data} />
              )}
            </>
          )}
        </Flex>
      </CrmLayout>
    </>
  );
};

export default AccountDetail;
