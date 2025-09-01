'use client';
import React, { useEffect, useState } from 'react';

import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getFeatureGroupMetadata, getFGrpToProductAssociationMetadata } from '@/components/common/metadata/setup';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import {
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IProduct } from '@/types/setup';
import { SetupRenderType } from '@/types/setup/common';
import { IGroupTemplate } from '@/types/setup/group';

const FeatureGroupDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();

  const [modalState, setModalState] = useState<{ mode: Mode; data: IGroupTemplate }>();
  const [associatedFeatures, setAssociatedFetures] = useState<IProduct[]>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const featureGrpDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.featureGroup,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const fgTemplateById = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.groupTemplate}/${params.featureGroupId}`
  });
  const [filterPLIsByProdType, { isLoading: loadingPLIs }] = usePostSetupObjectMutation();

  const fgByFgTemplateIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureGroup_groupTemplate}/${params.featureGroupId}` },
    { refetchOnMountOrArgChange: true }
  );

  useEffect(() => {
    (async () => {
      if (fgByFgTemplateIdQuery.isSuccess) {
        const fIds = fgByFgTemplateIdQuery.data?.[0]?.features;
        const response: any = await filterPLIsByProdType({
          pathName: ApiPathNames.Setup.priceListItem_by_productIds,
          payload: fIds
        });
        setAssociatedFetures(response.data);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fgByFgTemplateIdQuery]);

  const handleRefetch = () => {};

  const handleActionFeatureGroup = (mode: Mode) => {
    setModalState({ mode, data: fgTemplateById.data });
  };
  const handleCloseModal = () => setModalState(undefined);

  return (
    <CommonSetupLayout
      headingProps={{
        title: fgTemplateById.data?.name,
        onBack: () => router.push(RouteNames.Setup.featureGroup),
        entityName: EntityNames.Setup.featureGroup,
        breadcrumb: [
          { title: 'Feature Groups', href: '/dashboard/setup/featureGroup' },
          { title: fgTemplateById.data?.name }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionFeatureGroup(Mode.Edit)),
          common.onDelete(() => handleActionFeatureGroup(Mode.Delete))
        ]
      }}
      error={fgTemplateById.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: SetupRenderType.FeatureGroup } : undefined}
      onCloseModal={handleCloseModal}
    >
      <div className="h-full">
        <ScrollSpy sections={['Detail', 'Features']} titles={['Details', 'Features']}>
          {[
            <DetailRenderer
              key="Feature-group-detail-renderer"
              items={getFeatureGroupMetadata({ entityDef: featureGrpDefQuery?.data })}
              numCols={3}
              objectDetail={fgTemplateById?.data}
              selectionMap={selectOptionsQuery?.data}
            />,
            <Table
              key="Feature-group-associated-products"
              loading={loadingPLIs}
              table={{
                rowData: associatedFeatures,
                columnDefs: mapTableColumns({
                  fields: getFGrpToProductAssociationMetadata({}),
                  selectionMap: selectOptionsQuery?.data
                })
              }}
            />
          ]}
        </ScrollSpy>
      </div>
    </CommonSetupLayout>
  );
};

export default FeatureGroupDetail;
