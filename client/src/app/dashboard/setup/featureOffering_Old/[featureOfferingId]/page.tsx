'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getFeatureMetadata } from '@/components/common/metadata/setup';
import { getFeatureOfferingMetadata } from '@/components/common/metadata/setup/featureOffering';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import ProductRelationTable from '@/components/setup/product/ProductRelationTable';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ProductRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { useGetSelectOptionsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IAttributeGroup, IProduct, ProductType, SetupRenderType } from '@/types/setup';

type Props = { params: Params };

const FeatureOfferingDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { featureOfferingId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ mode: Mode; data?: IAttributeGroup }>();

  const [features, setFeatures] = useState<IProduct[]>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const foTemplateByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate}/${featureOfferingId}?isActive=true` },
    { skip: !featureOfferingId }
  );
  const foByFgTemplateIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureOffering_groupTemplate}/${foTemplateByIdQuery.data?.id}` },
    { skip: !foTemplateByIdQuery.data }
  );

  useEffect(() => {
    if (foByFgTemplateIdQuery.isSuccess) {
      setFeatures(foByFgTemplateIdQuery.data?.features);
    }
  }, [foByFgTemplateIdQuery]);

  const handleActionAttributeGroup = (mode: Mode) => {
    setModalState({ mode, data: foTemplateByIdQuery.data });
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <>
      <CommonSetupLayout
        headingProps={{
          title: foTemplateByIdQuery.data?.name,
          onBack: () => router.push(RouteNames.Setup.featureOffering),
          entityName: EntityNames.Setup.featureOffering,
          breadcrumb: [
            { title: 'Attribute Groups', href: RouteNames.Setup.featureOffering },
            { title: foTemplateByIdQuery?.data?.name }
          ],
          iconButtons: (common) => [
            common.onEdit(() => handleActionAttributeGroup(Mode.Edit)),
            common.onDelete(() => handleActionAttributeGroup(Mode.Delete))
          ]
        }}
        error={foTemplateByIdQuery.error}
        onReload={foTemplateByIdQuery.refetch}
        modalState={modalState ? { ...modalState, entity: SetupRenderType.FeatureOffering } : undefined}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy sections={['Details', 'Features', 'Pricing']} titles={['Details', 'Features', 'Pricing']}>
            {[
              <>
                <DetailRenderer
                  items={getFeatureOfferingMetadata({})}
                  numCols={2}
                  objectDetail={foTemplateByIdQuery?.data}
                  selectionMap={selectOptionsQuery?.data}
                />
              </>,
              <>
                <Table
                  table={{
                    rowData: features,
                    columnDefs: mapTableColumns({
                      fields: getFeatureMetadata()
                        .filter((f) => f.name != 'productFamily')
                        .map((f) => ({ ...f, checkbox: false })),
                      selectionMap: selectOptionsQuery?.data
                    })
                  }}
                />
              </>,
              <>
                {foByFgTemplateIdQuery.data?.customFields?.featureGroupParentProduct ? (
                  <ProductRelationTable
                    product={foByFgTemplateIdQuery.data?.customFields?.featureGroupParentProduct}
                    relatedEntityType={ProductRenderType.Pricing}
                    filterRowData={(data: any) => {
                      return data.filter(
                        (d: any) => d.productType?.toLowerCase() === ProductType.FeatureOffering?.toLowerCase()
                      );
                    }}
                  />
                ) : (
                  <Empty />
                )}
              </>
            ]}
          </ScrollSpy>
        </Flex>
      </CommonSetupLayout>
    </>
  );
};

export default FeatureOfferingDetail;
