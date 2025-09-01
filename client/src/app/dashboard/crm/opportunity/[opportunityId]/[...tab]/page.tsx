'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { camelCase } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getBillingPreferencesMetadata } from '@/components/common/metadata/billing/billing';
import {
  getActivityMetadata,
  getOppMetadata,
  getOppProdMetadata,
  getOppTeamMetadata
} from '@/components/common/metadata/crm';
import CrmLayout from '@/components/crm/CrmLayout';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { useGetCrmObjectByIdQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { getCrmTypeByRenderType } from '@/utils/type';

const TabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();

  const searchParams = useSearchParams();
  const { token: themeToken } = theme.useToken();
  const [tab, id] = params.tab;

  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ entity: CrmRenderType; mode: Mode; data?: any }>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Crm.opportunity,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const byIdQuery = useGetCrmObjectByIdQuery({ id, type: getCrmTypeByRenderType(tab) }, { skip: !id });

  useEffect(() => {
    if (entityDefQuery.isSuccess) {
      switch (tab) {
        case CrmRenderType.Information:
          setAllFields(getOppMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.OpportunityTeam:
          setAllFields(getOppTeamMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.OpportunityProduct:
          setAllFields(getOppProdMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.Activity:
          setAllFields(getActivityMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.BillingPreferences:
          setAllFields(getBillingPreferencesMetadata({}));
          break;
        default:
          break;
      }
    }
  }, [entityDefQuery, tab]);

  const handleBack = () => router.push(`/dashboard/crm/opportunity/${params.opportunityId}?tab=${tab}`);

  const handleAction = (mode: Mode) => {
    setModalState({
      entity: tab,
      data: {
        ...byIdQuery.data,
        ...(tab === CrmRenderType.Activity || tab === CrmRenderType.Note || tab === CrmRenderType.Opportunity
          ? { parentName: searchParams.get('opportunityName') }
          : {})
      },
      mode
    });
  };

  return (
    <CrmLayout
      headingProps={{
        title: byIdQuery.data?.name,
        onBack: handleBack,
        entityName: camelCase(tab),
        breadcrumb: [
          { title: 'Opportunities', href: '/dashboard/crm/opportunity' },
          { title: searchParams.get('opportunityName'), href: `/dashboard/crm/opportunity/${params.opportunityId}` },
          { title: tab, href: `/dashboard/crm/opportunity/${params.opportunityId}?tab=${tab}` },
          { title: byIdQuery?.data?.name }
        ],
        ...(tab === CrmRenderType.BillingPreferences && {
          iconButtons: (common) => [common.onEdit(() => handleAction(Mode.Edit))]
        }),
        ...(tab !== CrmRenderType.BillingPreferences && {
          iconButtons: (common) => [
            common.onEdit(() => handleAction(Mode.Edit)),
            common.onDelete(() => handleAction(Mode.Delete))
          ]
        })
      }}
      error={byIdQuery.error}
      onReload={byIdQuery.refetch}
      modalState={modalState}
      onCloseModal={() => setModalState(undefined)}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        <div style={{ height: 'calc(100% - 20px)', overflow: 'auto' }}>
          <Title className="mb-2">Detail</Title>
          <DetailRenderer
            items={allFields}
            numCols={3}
            objectDetail={byIdQuery.data}
            selectionMap={selectOptionsQuery.data}
          />
        </div>
      </Flex>
    </CrmLayout>
  );
};

export default TabDetail;
