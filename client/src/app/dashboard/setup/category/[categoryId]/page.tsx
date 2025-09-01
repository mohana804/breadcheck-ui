'use client';

import React, { useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import Graph from '@/components/common/graph/Graph';
import Loading from '@/components/common/loading/Loading';
import { getCategoryMetadata } from '@/components/common/metadata/setup';
import { Title } from '@/components/custom/Typography';
import { buildCategoryTree } from '@/components/setup/category/helper';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import {
  useGetAllProductCategoryAsscsQuery,
  useGetAllSetupObjectsQuery,
  useGetCategoryByIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { ICategory, SetupRenderType } from '@/types/setup';

type Props = { params: Params };

const CategoryDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { categoryId } = params;
  const { token: themeToken }: any = theme.useToken();

  const [modalState, setModalState] = useState<{ mode: Mode; data: ICategory }>();
  const [showDiagram, setShowDiagram] = useState(false);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.category,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const categoryByIdQuery = useGetCategoryByIdQuery({ id: categoryId, isActive: true }, { skip: !categoryId });
  const allCategoriesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.category });

  const allProductCategoryAsscsQuery = useGetAllProductCategoryAsscsQuery([]);

  const handleRefetch = () => {
    allCategoriesQuery.refetch();
    categoryByIdQuery.refetch();
    allProductCategoryAsscsQuery.refetch();
  };

  const handleActionCategory = (mode: Mode) => {
    setModalState({ mode, data: categoryByIdQuery.data });
  };
  const handleCloseModal = () => setModalState(undefined);

  return (
    <CommonSetupLayout
      headingProps={{
        title: categoryByIdQuery.data?.name,
        onBack: () => (showDiagram ? setShowDiagram(false) : router.push(RouteNames.Setup.category)),
        entityName: EntityNames.Setup.featureGroup,
        breadcrumb: [
          { title: 'Categories', href: RouteNames.Setup.category },
          { title: categoryByIdQuery?.data?.name },
          ...(showDiagram ? [{ title: 'Hierarchy' }] : [])
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionCategory(Mode.Edit)),
          common.onGraph(() => setShowDiagram(true)),
          common.onDelete(() => handleActionCategory(Mode.Delete))
        ]
      }}
      error={categoryByIdQuery.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: SetupRenderType.Category } : undefined}
      onCloseModal={handleCloseModal}
    >
      {(categoryByIdQuery.isFetching || allCategoriesQuery.isFetching) && <Loading />}

      <Flex vertical gap={themeToken.padding} className="h-full" style={{ background: themeToken.colorBgCard }}>
        {showDiagram ? (
          <Graph
            treeData={buildCategoryTree(
              categoryByIdQuery.data,
              allCategoriesQuery.data || [],
              allProductCategoryAsscsQuery.data
            )}
            nodeSize={{ x: 300, y: 300 }}
            separation={{ siblings: 1.8, nonSiblings: 1.8 }}
          />
        ) : (
          <div style={{ overflow: 'auto', height: '300px' }}>
            <Title className="mb-2">
              <b>Details</b>
            </Title>
            <DetailRenderer
              items={getCategoryMetadata({ entityDef: entityDefQuery?.data })}
              numCols={3}
              objectDetail={categoryByIdQuery?.data}
              selectionMap={selectOptionsQuery?.data}
            />
          </div>
        )}
      </Flex>
    </CommonSetupLayout>
  );
};

export default CategoryDetail;
