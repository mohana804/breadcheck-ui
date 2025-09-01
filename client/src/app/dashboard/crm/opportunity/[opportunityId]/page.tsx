'use client';

import React, { useCallback, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button, Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getOppMetadata } from '@/components/common/metadata/crm';
import ScrollSpy from '@/components/common/ScrollSpy';
import QuoteFormModal from '@/components/cpq/quote/modal/QuoteFormModal';
import CrmLayout from '@/components/crm/CrmLayout';
import CrmRelatedEntityTable from '@/components/crm/RelatedEntityTable';
import { LabelNames } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import { useGetCrmObjectByIdQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { crm_types } from '@/types/api';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { getCrmRelatedEntityByTab } from '@/utils/type';

type Props = { params: Params };

const OpportunityDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { opportunityId } = params;
  const { token: themeToken } = theme.useToken();
  const { entityPermission } = usePermissions(EntityNames.Crm.opportunity);

  const [modalState, setModalState] = useState<{ entity: CrmRenderType; mode: Mode; data?: any }>();
  const [quoteMode, setQuoteMode] = useState<Mode>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Crm.opportunity,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const oppByIdQuery = useGetCrmObjectByIdQuery(
    { id: opportunityId, type: crm_types.opportunities },
    { skip: !opportunityId }
  );

  const handleActionOpportunity = (mode: Mode) => {
    setModalState({
      mode,
      entity: CrmRenderType.Opportunity,
      data: oppByIdQuery.data
    });
  };

  const handleViewRelatedEntity = (id: string, tab: CrmRenderType) =>
    router.push(`${pathname}/${tab}/${id}?opportunityName=${oppByIdQuery?.data?.name}`);

  const handleAddRelatedEntity = (tab: CrmRenderType) => {
    setModalState({
      mode: Mode.Create,
      entity: tab,
      data: {
        isRelatedEntity: true,
        parentId: oppByIdQuery.data?.id,
        parentName: oppByIdQuery.data?.name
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
          parentId: oppByIdQuery.data?.id,
          parentName: oppByIdQuery.data?.name
        }
      });
    }
  };

  const handleCloseModal = () => {
    if (modalState) setModalState(undefined);
    if (quoteMode) setQuoteMode(undefined);
  };

  const getActions = useCallback(
    (common: any) => {
      const actions = [];
      if (entityPermission?.permissionTypes?.includes(PermissionType.UPDATE)) {
        actions.push(common.onEdit(() => handleActionOpportunity(Mode.Edit)));
      }
      if (entityPermission?.permissionTypes?.includes(PermissionType.DELETE)) {
        actions.push(common.onDelete(() => handleActionOpportunity(Mode.Delete)));
      }
      return actions;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entityPermission?.permissionTypes]
  );

  return (
    <>
      {quoteMode && (
        <QuoteFormModal
          editedData={{ accountId: oppByIdQuery.data?.accountId, opportunityId: oppByIdQuery.data?.id }}
          mode={quoteMode}
          open={!!(quoteMode && quoteMode !== Mode.Delete)}
          onClose={handleCloseModal}
          refreshOpps={true}
        />
      )}
      <CrmLayout
        headingProps={{
          title: oppByIdQuery.data?.name,
          onBack: () => router.push('/dashboard/crm/opportunity'),
          entityName: EntityNames.Crm.opportunity,
          ...(entityPermission?.permissionTypes?.includes(PermissionType.CREATE) && {
            buttons: [
              <Button
                key="addQuoteFromOpportunity"
                size="large"
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setQuoteMode(Mode.Create)}
              >
                {LabelNames.offer_quote}
              </Button>
            ]
          }),
          breadcrumb: [
            { title: 'Opportunities', href: '/dashboard/crm/opportunity' },
            { title: oppByIdQuery?.data?.name }
          ],
          iconButtons: getActions
        }}
        error={oppByIdQuery.error}
        onReload={oppByIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy
            initialSection={searchParams.get('tab')}
            sections={['Information', 'Opportunity Product', 'Opportunity Team', 'Activity', 'Billing Preferences']}
            titles={[
              'Details',
              'Opportunity Product',
              'Opportunity Team',
              getCrmRelatedEntityByTab(CrmRenderType.Activity),
              'Billing Preferences'
            ]}
          >
            {[
              <>
                {oppByIdQuery?.isError && (
                  <ErrorResult error={oppByIdQuery?.error} errorMessage="Error while fetching Opportunity data!" />
                )}
                {oppByIdQuery?.isSuccess && (
                  <DetailRenderer
                    items={getOppMetadata({ entityDef: entityDefQuery.data })}
                    numCols={3}
                    objectDetail={oppByIdQuery?.data}
                    selectionMap={selectOptionsQuery?.data}
                  />
                )}
              </>,
              <CrmRelatedEntityTable
                key={CrmRenderType.OpportunityProduct}
                parentId={opportunityId}
                parentType={crm_types.opportunities}
                relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.OpportunityProduct)}
                onView={handleViewRelatedEntity}
                onEdit={handleActionRelatedEntity}
                onDelete={handleActionRelatedEntity}
                onAddRelatedEntity={handleAddRelatedEntity}
              />,
              <CrmRelatedEntityTable
                key={CrmRenderType.OpportunityTeam}
                parentId={opportunityId}
                parentType={crm_types.opportunities}
                relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.OpportunityTeam)}
                onView={handleViewRelatedEntity}
                onEdit={handleActionRelatedEntity}
                onDelete={handleActionRelatedEntity}
                onAddRelatedEntity={handleAddRelatedEntity}
              />,
              <CrmRelatedEntityTable
                key={CrmRenderType.Activity}
                parentId={opportunityId}
                parentType={crm_types.opportunities}
                relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.Activity)}
                onView={handleViewRelatedEntity}
                onEdit={handleActionRelatedEntity}
                onDelete={handleActionRelatedEntity}
                onAddRelatedEntity={handleAddRelatedEntity}
              />,
              <CrmRelatedEntityTable
                key={CrmRenderType.BillingPreferences}
                parentId={opportunityId}
                parentType={crm_types.opportunities}
                relatedEntityType={getCrmRelatedEntityByTab(CrmRenderType.BillingPreferences)}
                onAddRelatedEntity={handleAddRelatedEntity}
                onView={handleViewRelatedEntity}
                onEdit={handleActionRelatedEntity}
                onDelete={handleActionRelatedEntity}
              />
            ]}
          </ScrollSpy>
        </Flex>
      </CrmLayout>
    </>
  );
};

export default OpportunityDetail;
