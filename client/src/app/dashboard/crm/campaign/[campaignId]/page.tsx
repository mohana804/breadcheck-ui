'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getCampaignMetadata } from '@/components/common/metadata/crm';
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

const CampaignDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { campaignId } = params;
  const { token: themeToken } = theme.useToken();

  const [allFields, setAllFields] = useState<any>([]);
  const [modalState, setModalState] = useState<{ entity: CrmRenderType; mode: Mode; data?: any }>();

  const [sections] = useState<CrmRenderType[]>([
    CrmRenderType.Information,
    CrmRenderType.Opportunity,
    CrmRenderType.Campaign,
    CrmRenderType.Activity
  ]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Crm.campaign,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const campaignByIdQuery = useGetCrmObjectByIdQuery(
    { id: campaignId, type: crm_types.campaigns },
    { skip: !campaignId }
  );

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      const metadata: any[] = getCampaignMetadata({
        entityDef: entityDefQuery?.data
      });
      // const customFlds = entityDefQuery?.data?.fieldDefinitions?.filter((i: any) => i?.fieldType === FieldTypes.custom);
      // setAllFields([...metadata, ...(customFlds ?? [])]);
      setAllFields(metadata);
    }
  }, [entityDefQuery]);

  const handleEditCampaign = () => {
    setModalState({
      mode: Mode.Edit,
      entity: CrmRenderType.Campaign,
      data: campaignByIdQuery.data
    });
  };
  const handleDeleteCampaign = () => {
    setModalState({
      mode: Mode.Delete,
      entity: CrmRenderType.Campaign,
      data: campaignByIdQuery.data
    });
  };

  const handleViewRelatedEntity = (id: string, tab: CrmRenderType) =>
    router.push(`${pathname}/${tab}/${id}?campaignName=${campaignByIdQuery?.data?.name}`);

  const handleAddRelatedEntity = (tab: CrmRenderType) => {
    setModalState({
      mode: Mode.Create,
      entity: tab,
      data: {
        isRelatedEntity: true,
        parentId: campaignByIdQuery.data?.id,
        parentName: campaignByIdQuery.data?.name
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
          parentId: campaignByIdQuery.data?.id,
          parentName: campaignByIdQuery.data?.name
        }
      });
    }
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <>
      <CrmLayout
        headingProps={{
          title: campaignByIdQuery.data?.name,
          onBack: () => router.push('/dashboard/crm/campaign'),
          entityName: EntityNames.Crm.campaign,
          breadcrumb: [
            { title: 'Campaigns', href: '/dashboard/crm/campaign' },
            { title: campaignByIdQuery?.data?.name }
          ],
          iconButtons: (common) => [common.onEdit(handleEditCampaign), common.onDelete(handleDeleteCampaign)]
        }}
        error={campaignByIdQuery.error}
        onReload={campaignByIdQuery.refetch}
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
              getCrmRelatedEntityByTab(CrmRenderType.Campaign),
              getCrmRelatedEntityByTab(CrmRenderType.Activity)
            ]}
          >
            {sections.map((eachSect: any) => (
              <>
                {eachSect === CrmRenderType.Information && (
                  <>
                    {campaignByIdQuery?.isError && (
                      <ErrorResult
                        error={campaignByIdQuery?.error}
                        errorMessage="Error while fetching Campaign data!"
                      />
                    )}
                    {campaignByIdQuery?.isSuccess && (
                      <DetailRenderer
                        items={allFields}
                        numCols={3}
                        objectDetail={campaignByIdQuery?.data}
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
                    parentId={campaignId}
                    parentType={crm_types.campaigns}
                    relatedEntityType={getCrmRelatedEntityByTab(eachSect)}
                    onAddRelatedEntity={handleAddRelatedEntity}
                  />
                )}
              </>
            ))}
          </ScrollSpy>
        </Flex>
      </CrmLayout>
    </>
  );
};

export default CampaignDetail;
