'use client';

import React, { useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getLeadMetadata } from '@/components/common/metadata/crm';
import ScrollSpy from '@/components/common/ScrollSpy';
import CrmLayout from '@/components/crm/CrmLayout';
import CrmRelatedEntityTable from '@/components/crm/RelatedEntityTable';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { useGetCrmObjectByIdQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { crm_types } from '@/types/api';
import { Mode } from '@/types/modal';
import { getCrmRelatedEntityByTab } from '@/utils/type';

type Props = { params: Params };

const LeadDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { leadId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ entity: CrmRenderType; mode: Mode; data?: any }>();
  const [sections] = useState<CrmRenderType[]>([
    CrmRenderType.Information,
    CrmRenderType.Opportunity,
    CrmRenderType.Note,
    CrmRenderType.Activity
  ]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Crm.lead,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const leadByIdQuery = useGetCrmObjectByIdQuery({ id: leadId, type: crm_types.leads }, { skip: !leadId });

  const handleEditLead = () => {
    setModalState({
      mode: Mode.Edit,
      entity: CrmRenderType.Lead,
      data: leadByIdQuery.data
    });
  };
  const handleDeleteLead = () => {
    setModalState({
      mode: Mode.Delete,
      entity: CrmRenderType.Lead,
      data: leadByIdQuery.data
    });
  };

  const handleViewRelatedEntity = (id: string, tab: CrmRenderType) =>
    router.push(`${pathname}/${tab}/${id}?leadName=${leadByIdQuery?.data?.name}`);

  const handleAddRelatedEntity = (tab: CrmRenderType) => {
    setModalState({
      mode: Mode.Create,
      entity: tab,
      data: {
        isRelatedEntity: true,
        parentId: leadByIdQuery.data?.id,
        parentName: leadByIdQuery.data?.name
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
          parentId: leadByIdQuery.data?.id,
          parentName: leadByIdQuery.data?.name
        }
      });
    }
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <CrmLayout
      headingProps={{
        title: `${leadByIdQuery.data?.firstName} ${leadByIdQuery.data?.lastName}`,
        onBack: () => router.push('/dashboard/crm/lead'),
        entityName: EntityNames.Crm.account,
        breadcrumb: [
          { title: 'Leads', href: '/dashboard/crm/lead' },
          { title: `${leadByIdQuery.data?.firstName} ${leadByIdQuery.data?.lastName}` }
        ],
        iconButtons: (common) => [common.onEdit(handleEditLead), common.onDelete(handleDeleteLead)]
      }}
      error={leadByIdQuery.error}
      onReload={leadByIdQuery.refetch}
      modalState={modalState}
      onCloseModal={handleCloseModal}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        <ScrollSpy
          initialSection={searchParams.get('tab')}
          sections={sections}
          titles={[
            'Details',
            getCrmRelatedEntityByTab(CrmRenderType.Opportunity),
            getCrmRelatedEntityByTab(CrmRenderType.Note),
            getCrmRelatedEntityByTab(CrmRenderType.Activity)
          ]}
        >
          {sections?.map((eachSect: any) => (
            <>
              {eachSect === CrmRenderType.Information && (
                <>
                  {leadByIdQuery?.isError && (
                    <ErrorResult error={leadByIdQuery?.error} errorMessage="Error while fetching Lead data!" />
                  )}
                  {leadByIdQuery?.isSuccess && (
                    <DetailRenderer
                      items={getLeadMetadata({ entityDef: entityDefQuery?.data })}
                      numCols={3}
                      objectDetail={{
                        ...leadByIdQuery?.data,
                        name: `${leadByIdQuery.data?.firstName} ${leadByIdQuery.data?.lastName}`
                      }}
                      selectionMap={selectOptionsQuery?.data}
                    />
                  )}
                </>
              )}

              {eachSect !== CrmRenderType.Information && (
                <CrmRelatedEntityTable
                  key={eachSect}
                  onView={handleViewRelatedEntity}
                  onEdit={handleActionRelatedEntity}
                  onDelete={handleActionRelatedEntity}
                  parentId={leadId}
                  parentType={crm_types.leads}
                  relatedEntityType={getCrmRelatedEntityByTab(eachSect)}
                  onAddRelatedEntity={handleAddRelatedEntity}
                />
              )}
            </>
          ))}
        </ScrollSpy>
      </Flex>
    </CrmLayout>
  );
};

export default LeadDetail;
