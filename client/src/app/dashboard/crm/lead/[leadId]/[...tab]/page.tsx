'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { camelCase } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import {
  getActivityMetadata,
  getLeadMetadata,
  getNoteMetadata,
  getOppMetadata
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
    name: EntityNames.Crm.lead,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const byIdQuery = useGetCrmObjectByIdQuery({ id, type: getCrmTypeByRenderType(tab) }, { skip: !id });

  useEffect(() => {
    if (entityDefQuery.data) {
      switch (tab) {
        case CrmRenderType.Information:
          setAllFields(getLeadMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.Note:
          setAllFields(getNoteMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.Opportunity:
          setAllFields(getOppMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.Activity:
          setAllFields(getActivityMetadata({ entityDef: entityDefQuery?.data }));
          break;
        default:
          break;
      }
    }
  }, [entityDefQuery, tab]);

  const handleBack = () => router.push(`/dashboard/crm/lead/${params.leadId}?tab=${tab}`);

  const handleAction = (mode: Mode) => {
    setModalState({
      mode,
      entity: tab,
      data: {
        ...byIdQuery.data,
        ...(tab === CrmRenderType.Activity || tab === CrmRenderType.Note || tab === CrmRenderType.Opportunity
          ? { parentName: searchParams.get('leadName') }
          : {})
      }
    });
  };

  return (
    <CrmLayout
      headingProps={{
        title: byIdQuery.data?.name,
        onBack: handleBack,
        entityName: camelCase(tab),
        breadcrumb: [
          { title: 'Leads', href: '/dashboard/crm/lead' },
          {
            title: searchParams.get('leadName'),
            href: `/dashboard/crm/lead/${params.leadId}`
          },
          {
            title: tab,
            href: `/dashboard/crm/lead/${params.leadId}?tab=${tab}`
          },
          { title: byIdQuery.data?.name }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleAction(Mode.Edit)),
          common.onDelete(() => handleAction(Mode.Delete))
        ]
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
            selectionMap={selectOptionsQuery?.data}
          />
        </div>
      </Flex>
    </CrmLayout>
  );
};

export default TabDetail;
