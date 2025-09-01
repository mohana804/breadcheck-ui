'use client';

import React, { useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getAttrValueMetadata, getAttributeMetadata } from '@/components/common/metadata/setup';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import {
  useGetAttributeValuesByAttributeIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IAttribute, SetupRenderType } from '@/types/setup';

type Props = { params: Params };

const AttributeDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { attributeId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ mode: Mode; data?: IAttribute }>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.attribute,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const attributeByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.attribute}/${attributeId}` },
    { skip: !attributeId }
  );

  const allAttributeValuesQuery = useGetAttributeValuesByAttributeIdQuery(attributeId, { skip: !attributeId });

  const handleActionAttribute = (mode: Mode) => {
    setModalState({ mode, data: attributeByIdQuery.data });
  };

  const handleRefetch = () => {
    attributeByIdQuery?.refetch();
  };
  const handleCloseModal = () => setModalState(undefined);

  return (
    <CommonSetupLayout
      headingProps={{
        title: attributeByIdQuery.data?.name,
        onBack: () => router.push(RouteNames.Setup.attribute),
        entityName: EntityNames.Setup.attribute,
        breadcrumb: [
          { title: 'Attributes', href: RouteNames.Setup.attribute },
          { title: attributeByIdQuery?.data?.name }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionAttribute(Mode.Edit)),
          common.onDelete(() => handleActionAttribute(Mode.Delete))
        ]
      }}
      error={attributeByIdQuery.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: SetupRenderType.Attribute } : undefined}
      onCloseModal={handleCloseModal}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        <ScrollSpy sections={['Details', 'Attribute Values']} titles={['Details', 'Attribute Values']}>
          {[
            <DetailRenderer
              key="Attribute-detail-renderer"
              items={getAttributeMetadata({ entityDef: entityDefQuery?.data })}
              numCols={3}
              objectDetail={attributeByIdQuery?.data}
              selectionMap={selectOptionsQuery?.data}
            />,
            <Table
              key="Attribute-value-associated-table"
              table={{
                rowData: allAttributeValuesQuery?.data,
                columnDefs: mapTableColumns({
                  fields: getAttrValueMetadata({}),
                  selectionMap: selectOptionsQuery?.data
                })
              }}
            />
          ]}
        </ScrollSpy>
      </Flex>
    </CommonSetupLayout>
  );
};

export default AttributeDetail;
