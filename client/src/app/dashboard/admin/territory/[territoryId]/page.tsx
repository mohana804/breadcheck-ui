'use client';

import React, { useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import AdminLayout from '@/components/admin/AdminLayout';
import DetailRenderer from '@/components/common/DetailRenderer';
import { getTerritoryMetadata } from '@/components/common/metadata/admin';
import { Text } from '@/components/custom/Typography';
import { AdminRenderType } from '@/constants/renderType';
import { useGetSelectOptionsQuery, useGetTerritoryByIdQuery } from '@/redux/actions';
import { ITerritory } from '@/types/admin/territory';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const TerritoryDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { territoryId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ entity: AdminRenderType; mode: Mode; data?: ITerritory }>();

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const territoryByIdQuery = useGetTerritoryByIdQuery(territoryId, { skip: !territoryId });

  const handleActionGroup = (mode: Mode) => {
    setModalState({ mode, entity: AdminRenderType.Territory, data: territoryByIdQuery.data });
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <>
      <AdminLayout
        headingProps={{
          title: territoryByIdQuery.data?.name,
          onBack: () => router.push('/dashboard/admin/territory'),
          breadcrumb: [
            { title: 'Territories', href: '/dashboard/admin/territory' },
            { title: territoryByIdQuery?.data?.name }
          ],
          iconButtons: (common) => [
            common.onEdit(() => handleActionGroup(Mode.Edit)),
            common.onDelete(() => handleActionGroup(Mode.Delete))
          ]
        }}
        error={territoryByIdQuery.error}
        onReload={territoryByIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <Text strong className="mb-2">
            Details
          </Text>
          <DetailRenderer
            items={getTerritoryMetadata({})}
            numCols={3}
            objectDetail={territoryByIdQuery?.data}
            selectionMap={selectOptionsQuery?.data}
          />
        </Flex>
      </AdminLayout>
    </>
  );
};

export default TerritoryDetail;
