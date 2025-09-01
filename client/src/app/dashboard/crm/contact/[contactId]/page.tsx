'use client';

import React, { useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getContactMetadata } from '@/components/common/metadata/crm';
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

const ContactDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { contactId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ entity: CrmRenderType; mode: Mode; data?: any }>();
  const [sections] = useState<CrmRenderType[]>([
    CrmRenderType.Information,
    CrmRenderType.Address,
    CrmRenderType.Note,
    CrmRenderType.Activity
  ]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Crm.contact,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const contactByIdQuery = useGetCrmObjectByIdQuery({ id: contactId, type: crm_types.contacts }, { skip: !contactId });

  const handleEditContact = () => {
    setModalState({
      mode: Mode.Edit,
      entity: CrmRenderType.Contact,
      data: contactByIdQuery.data
    });
  };
  const handleDeleteContact = () => {
    setModalState({
      mode: Mode.Delete,
      entity: CrmRenderType.Contact,
      data: contactByIdQuery.data
    });
  };

  const handleViewRelatedEntity = (id: string, tab: CrmRenderType) =>
    router.push(`${pathname}/${tab}/${id}?contactName=${contactByIdQuery?.data?.name}`);

  const handleAddRelatedEntity = (tab: CrmRenderType) => {
    setModalState({
      mode: Mode.Create,
      entity: tab,
      data: {
        isRelatedEntity: true,
        parentId: contactByIdQuery.data?.id,
        parentName: contactByIdQuery.data?.name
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
          parentId: contactByIdQuery.data?.id,
          parentName: contactByIdQuery.data?.name
        }
      });
    }
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <>
      <CrmLayout
        headingProps={{
          title: contactByIdQuery.data?.name,
          onBack: () => router.push('/dashboard/crm/contact'),
          entityName: EntityNames.Crm.contact,
          breadcrumb: [{ title: 'Contacts', href: '/dashboard/crm/contact' }, { title: contactByIdQuery?.data?.name }],
          iconButtons: (common) => [common.onEdit(handleEditContact), common.onDelete(handleDeleteContact)]
        }}
        error={contactByIdQuery.error}
        onReload={contactByIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy
            initialSection={searchParams.get('tab')}
            sections={sections}
            titles={[
              'Details',
              getCrmRelatedEntityByTab(CrmRenderType.Address),
              getCrmRelatedEntityByTab(CrmRenderType.Note),
              getCrmRelatedEntityByTab(CrmRenderType.Activity)
            ]}
          >
            {sections?.map((eachSect: any) => (
              <>
                {eachSect === CrmRenderType.Information && (
                  <>
                    {contactByIdQuery?.isError && (
                      <ErrorResult error={contactByIdQuery?.error} errorMessage="Error while fetching Contact data!" />
                    )}
                    {contactByIdQuery?.isSuccess && (
                      <DetailRenderer
                        items={getContactMetadata({
                          entityDef: entityDefQuery?.data
                        })}
                        numCols={3}
                        objectDetail={contactByIdQuery?.data}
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
                    parentId={contactId}
                    parentType={crm_types.contacts}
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

export default ContactDetail;
