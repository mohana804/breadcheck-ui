'use client';

import React, { useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getAttributeGroupMetadata } from '@/components/common/metadata/setup';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { useGetSetupObjectQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IAttributeGroup, SetupRenderType } from '@/types/setup';

type Props = { params: Params };

const AttributeGroupDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { attributeGroupId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ mode: Mode; data?: IAttributeGroup }>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.attributeGroup,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const attributeGroupByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate}/${attributeGroupId}?isActive=true` },
    { skip: !attributeGroupId }
  );

  const associatedOptionsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.attributeGroup_groupTemplate}/${attributeGroupId}` },
    { skip: !attributeGroupId }
  );

  const handleActionAttributeGroup = (mode: Mode) => {
    setModalState({ mode, data: attributeGroupByIdQuery.data });
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <>
      <CommonSetupLayout
        headingProps={{
          title: attributeGroupByIdQuery.data?.name,
          onBack: () => router.push(RouteNames.Setup.attributeGroup),
          entityName: EntityNames.Setup.attributeGroup,
          breadcrumb: [
            { title: 'Attribute Groups', href: RouteNames.Setup.attributeGroup },
            { title: attributeGroupByIdQuery?.data?.name }
          ],
          iconButtons: (common) => [
            common.onEdit(() => handleActionAttributeGroup(Mode.Edit)),
            common.onDelete(() => handleActionAttributeGroup(Mode.Delete))
          ]
        }}
        error={attributeGroupByIdQuery.error}
        onReload={attributeGroupByIdQuery.refetch}
        modalState={modalState ? { ...modalState, entity: SetupRenderType.AttributeGroup } : undefined}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy sections={['Details', 'Attributes']} titles={['Details', 'Attributes']}>
            {[
              <>
                <DetailRenderer
                  items={getAttributeGroupMetadata({ entityDef: entityDefQuery?.data })}
                  numCols={3}
                  objectDetail={attributeGroupByIdQuery?.data}
                  selectionMap={selectOptionsQuery?.data}
                />
              </>,
              <>
                <Table
                  table={{
                    rowData: associatedOptionsQuery?.data?.attributes,
                    columnDefs: mapTableColumns({
                      fields: getAttributeGroupMetadata({}),
                      selectionMap: selectOptionsQuery?.data
                    })
                  }}
                />
              </>
            ]}
          </ScrollSpy>
        </Flex>
      </CommonSetupLayout>
    </>
  );
};

export default AttributeGroupDetail;
