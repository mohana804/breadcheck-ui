'use client';

import React, { useEffect, useRef, useState } from 'react';

import { Flex, theme, Tree, TreeDataNode } from 'antd';
import dayjs from 'dayjs';
import { find, isArray, isEmpty, map, upperCase } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import styled from 'styled-components';

import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getGetSectionMetadata, getPriceRecipeMetadata, getRangeMetadata } from '@/components/common/metadata/setup';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { Text, Title } from '@/components/custom/Typography';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import ConditionRenderer from '@/components/setup/priceRecipe/ConditionRenderer';
import { expressionToCondition, groupConditionsByTitle, parseConditions } from '@/components/setup/priceRecipe/helper';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import {
  useGetAllContractsQuery,
  useGetAllCrmObjectsQuery,
  useGetAllQuotesQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { Mode } from '@/types/modal';
import { IPriceRecipe, SetupRenderType, TreeNode } from '@/types/setup';

const StyledTree = styled(Tree)`
  .ant-tree-treenode {
    min-height: 30px;
  }
`;

type Props = { params: Params };

const PriceRecipeDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();

  const { token } = theme.useToken();
  const searchParams = useSearchParams();
  const modalOpenFirst = useRef<boolean>(!!searchParams.get('modal'));
  const { priceRecipeId } = params;
  const { token: themeToken } = theme.useToken();

  const [generalFields, setGeneralFields] = useState<any>([]);
  const [scopeFields, setScopeFields] = useState<any>([]);
  const [adjustmentFields, setAdjustmentFields] = useState<any>([]);
  const [dimensionFields, setDimensionFields] = useState<any>([]);
  const [otherFields, setOtherFields] = useState<any>([]);
  const [currentRecipe, setCurrentRecipe] = useState<any>();
  const [modalState, setModalState] = useState<{ mode: Mode; data: IPriceRecipe }>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.priceRecipe,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const recipeByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.priceRecipe}/${priceRecipeId}` },
    { skip: !priceRecipeId }
  );
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allQuotesQuery = useGetAllQuotesQuery({ page: 0, size: 999 });
  const allProductsQuery = useGetSetupObjectQuery({ pathName: `${ApiPathNames.Setup.priceRecipe}?isActive=true` });
  const allRecipesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.priceRecipe });

  const pathname = usePathname();
  useEffect(() => {
    router.replace(pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (entityDefQuery?.isSuccess && currentRecipe) {
      const metadata: any[] = getPriceRecipeMetadata({
        entityDef: entityDefQuery?.data
      });
      // const customFlds = entityDefQuery?.data?.fieldDefinitions?.filter((i: any) => i?.fieldType === FieldTypes.custom);
      // setAllFields([...metadata, ...(customFlds ?? [])]);
      setGeneralFields(
        metadata.filter((i: any) => ['name', 'displayName', 'clonedFromName', 'isActive'].includes(i.name))
      );
      setScopeFields(metadata.filter((i: any) => ['scope', 'scopeValue'].includes(i.name)));
      // const isShowDimensionFields =
      //   currentRecipe.scope == 'quote' &&
      //   currentRecipe.scopeValue &&
      //   currentRecipe.category == 'range' &&
      //   currentRecipe.priceType == SelectionNames.Setup.PriceRecipe.price_type.cumulative_range;

      setAdjustmentFields(
        metadata.filter((i: any) =>
          [
            'category',
            'type',
            ...(currentRecipe.category == 'deal_max' && currentRecipe.priceType == 'voucher'
              ? ['voucherCode', 'voucherStartDate', 'voucherEndDate']
              : []),
            'applicationType',
            'pricingStrategy',
            ...(currentRecipe.category == 'range'
              ? ['dimensionType', 'dimensionObject', 'dimensionField']
              : ['applicationValue']),
            'appliedTo',
            'calculatedOn'
          ].includes(i.name)
        )
      );
      setOtherFields(
        metadata.filter((i: any) =>
          ['tags', 'kvTags', 'description', 'createdBy', 'createdDate', 'lastModifiedBy', 'lastModifiedDate'].includes(
            i.name
          )
        )
      );

      setDimensionFields(metadata.filter((i: any) => ['dimensions'].includes(i.name)));
    }
  }, [entityDefQuery, currentRecipe]);

  useEffect(() => {
    if (
      recipeByIdQuery?.isSuccess ||
      allContractsQuery?.isSuccess ||
      allAccountsQuery?.isSuccess ||
      allQuotesQuery?.isSuccess
    ) {
      const recipe = recipeByIdQuery?.data;

      const findScopeValue = (scope: any) => {
        switch (scope) {
          case 'contract':
            return find(allContractsQuery?.data?.data, (e) => e?.id === recipe?.scopeValue)?.name;
          case 'account':
            return find(allAccountsQuery?.data?.data, (e) => e?.id === recipe?.scopeValue)?.name;
          case 'quote':
            return find(allQuotesQuery?.data?.data, (e) => e?.id === recipe?.scopeValue)?.name;
          default:
            return null;
        }
      };
      const scopeValue = findScopeValue(recipe?.scope);
      const data = {
        ...recipe,
        dimensions: map(recipe?.dimensions, (d: any) => d.dimensionName),
        voucherCode: recipe?.voucher?.code,
        voucherStartDate: recipe?.voucher?.startDate ? dayjs(recipe?.voucher?.startDate) : null,
        voucherEndDate: recipe?.voucher?.endDate ? dayjs(recipe?.voucher?.endDate) : null,
        scopeValue
      };

      setCurrentRecipe(data);
      if (modalOpenFirst.current) {
        handleActionPriceRecipe(Mode.Edit);
        modalOpenFirst.current = false;
      }
    }
  }, [allContractsQuery, allAccountsQuery, allQuotesQuery, recipeByIdQuery]); // eslint-disable-line

  const handleActionPriceRecipe = (mode: Mode) => {
    setModalState({
      mode,
      data: modalOpenFirst.current
        ? {
            ...recipeByIdQuery?.data,
            name: `Clone_${recipeByIdQuery?.data?.name}`,
            displayName: `Clone_${recipeByIdQuery?.data?.name}`
          }
        : recipeByIdQuery?.data
    });
  };

  const handleCloseModal = () => {
    setModalState(undefined);
    // router.push(`/dashboard/setup/priceRecipe/${priceRecipeId}`);
  };

  const buildChildren = (data: TreeNode[]) => {
    const grouped = groupConditionsByTitle(data);
    return grouped.map((node, idx) => ({
      title: (
        <Text
          level={2}
          className="font-normal text-primary-light px-2 py-1 rounded"
          style={{ border: `1px solid ${themeToken.colorBorder}` }}
        >
          {node.title}
        </Text>
      ),
      key: `${idx}-0`,
      children: node.children?.map((child: any, index: number) => ({
        title: isArray(child) ? (
          <Flex gap={8}>
            {child.map((c: any) => (
              <ConditionRenderer
                key={c.object}
                combination={c.combination}
                title={c.title}
                object={c.object}
                operation={c.operation}
                value={c.value}
                isGroup={node.title.includes('Group')}
              />
            ))}
          </Flex>
        ) : (
          <ConditionRenderer
            combination={child.combination}
            title={child.title}
            object={child.object}
            operation={child.operation}
            value={child.value}
            isGroup={node.title.includes('Group')}
          />
        ),
        key: `${idx}-0-${index}`
      }))
    }));
  };

  const pricingCondition = parseConditions(currentRecipe?.pricingCondition);
  const appliedOn = parseConditions(currentRecipe?.appliedOn);
  // console.log({appliedOn});

  const treeCondition: TreeDataNode[] = [
    {
      title: (
        <Text level={2} className="font-normal text-primary-light">
          Pricing Condition
        </Text>
      ),
      key: 'Pricing Condition',
      children: buildChildren(pricingCondition)
    }
  ];

  const treeAppliesOn: TreeDataNode[] = [
    {
      title: (
        <Text level={2} className="font-normal text-primary-light">
          Applies On
        </Text>
      ),
      key: 'Applies On',
      children: buildChildren(appliedOn)
    }
  ];

  const treeBuySection: TreeDataNode[] = [
    {
      title: (
        <Text level={2} className="font-normal text-primary-light">
          Buy Section
        </Text>
      ),
      key: 'Buy Section',
      children: map(currentRecipe?.buyXGetY?.buySection?.rootConditions, (rC, index: number) => {
        const conditions = map(rC.conditions, (cond) => ({
          ...expressionToCondition(cond.expression),
          quantity: cond.quantity
        }));
        // console.log({ conditions });

        return {
          key: `section-${index}`,
          title: (
            <Flex vertical>
              <Text level={2} className="font-normal min-w-max mr-2" style={{ color: token.orange }}>
                {index == 0 ? 'IF' : upperCase(currentRecipe?.buyXGetY?.buySection?.operator)}
              </Text>
              {map(conditions, (cond, condIdx) => (
                <div className="ml-4">
                  <Flex>
                    {condIdx != 0 && (
                      <Text level={2} className="font-normal min-w-max mr-2" style={{ color: token.orange }}>
                        {rC.operator}
                      </Text>
                    )}
                    (
                    <div className="mr-2">
                      <ConditionRenderer
                        key={Math.random()}
                        title="ProductLine"
                        object={cond.field}
                        operation="=="
                        value={cond.value}
                      />
                    </div>
                    <ConditionRenderer
                      key={Math.random()}
                      combination={'AND'}
                      title="ProductLine"
                      object="quantity"
                      operation="=="
                      value={cond.quantity}
                    />
                    )
                  </Flex>
                </div>
              ))}
            </Flex>
          )
        };
      })
    }
  ];

  return (
    <>
      <CommonSetupLayout
        headingProps={{
          title: recipeByIdQuery.data?.name,
          onBack: () => router.push(RouteNames.Setup.priceRecipe),
          entityName: EntityNames.Setup.priceRecipe,
          breadcrumb: [
            { title: 'Price Recipe', href: '/dashboard/setup/priceRecipe' },
            { title: recipeByIdQuery?.data?.name }
          ],
          iconButtons: (common) => [
            common.onEdit(() => handleActionPriceRecipe(Mode.Edit)),
            common.onDelete(() => handleActionPriceRecipe(Mode.Delete))
          ]
        }}
        error={recipeByIdQuery.error}
        onReload={recipeByIdQuery.refetch}
        modalState={modalState ? { ...modalState, entity: SetupRenderType.PriceRecipe } : undefined}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full overflow-auto">
          {recipeByIdQuery?.isError && (
            <ErrorResult error={recipeByIdQuery?.error} errorMessage="Error while fetching Price Recipe data!" />
          )}
          {recipeByIdQuery?.isSuccess && (
            <>
              <Flex
                vertical
                gap={8}
                className="rounded-lg p-3"
                style={{ border: `1px solid ${themeToken.colorBorder}` }}
              >
                <Title>General</Title>
                <DetailRenderer
                  items={generalFields}
                  numCols={2}
                  objectDetail={{
                    ...currentRecipe,
                    clonedFromName: find(allRecipesQuery?.data, (q) => q.id === currentRecipe?.clonedFrom)?.name || '--'
                  }}
                  selectionMap={selectOptionsQuery?.data}
                />
              </Flex>

              <Flex
                vertical
                gap={8}
                className="rounded-lg p-3"
                style={{ border: `1px solid ${themeToken.colorBorder}` }}
              >
                <Title>Scope</Title>
                <DetailRenderer
                  items={scopeFields}
                  numCols={2}
                  objectDetail={currentRecipe}
                  selectionMap={selectOptionsQuery?.data}
                />
              </Flex>

              <Flex
                vertical
                gap={8}
                className="rounded-lg p-3"
                style={{ border: `1px solid ${themeToken.colorBorder}` }}
              >
                <Title>Adjustments</Title>
                <DetailRenderer
                  items={adjustmentFields}
                  numCols={2}
                  objectDetail={currentRecipe}
                  selectionMap={selectOptionsQuery?.data}
                />
                {currentRecipe?.category == 'range' && (
                  <div className="">
                    <Title>Ranges</Title>
                    <DetailRenderer
                      items={dimensionFields}
                      numCols={2}
                      objectDetail={currentRecipe}
                      selectionMap={selectOptionsQuery?.data}
                    />
                    <Table
                      table={{
                        rowData: currentRecipe?.ranges,
                        columnDefs: mapTableColumns({
                          fields: getRangeMetadata()
                        })
                      }}
                    />
                  </div>
                )}
              </Flex>

              <Flex
                vertical
                gap={8}
                className="rounded-lg p-3"
                style={{ border: `1px solid ${themeToken.colorBorder}` }}
              >
                <Title>Conditions</Title>
                {isEmpty(pricingCondition) &&
                isEmpty(appliedOn) &&
                isEmpty(currentRecipe?.buyXGetY?.getSection?.adjustments) &&
                isEmpty(currentRecipe?.buyXGetY?.buySection?.rootConditions) ? (
                  <Flex className="size-full items-center justify-center">
                    <Empty type="colorful" />
                  </Flex>
                ) : (
                  <>
                    {!isEmpty(pricingCondition) && (
                      <Flex className="rounded-md p-3" style={{ backgroundColor: themeToken.colorBgContainer }}>
                        <StyledTree showLine={true} defaultExpandAll={true} treeData={treeCondition} />
                      </Flex>
                    )}
                    {!isEmpty(appliedOn) && (
                      <Flex className="rounded-md p-3" style={{ backgroundColor: themeToken.colorBgContainer }}>
                        <StyledTree showLine={true} defaultExpandAll={true} treeData={treeAppliesOn} />
                      </Flex>
                    )}

                    {!isEmpty(currentRecipe?.buyXGetY?.buySection?.rootConditions) && (
                      <>
                        <Title className="mb-2">Buy Section</Title>
                        <Flex className="rounded-md p-3" style={{ backgroundColor: themeToken.colorBgContainer }}>
                          <StyledTree showLine={true} defaultExpandAll={true} treeData={treeBuySection} />
                        </Flex>
                      </>
                    )}

                    {!isEmpty(currentRecipe?.buyXGetY?.getSection?.adjustments) && (
                      <>
                        <Title className="mb-2">Get Section</Title>
                        <Table
                          table={{
                            rowData: map(currentRecipe?.buyXGetY?.getSection?.adjustments, (item) => ({
                              ...item,
                              productName: find(allProductsQuery.data, (p) => p.id == item.productId)?.name
                            })),
                            columnDefs: mapTableColumns({
                              fields: getGetSectionMetadata({}).filter((f) => f.isViewable)
                            })
                          }}
                        />
                      </>
                    )}
                  </>
                )}
              </Flex>

              <Flex
                vertical
                gap={8}
                className="rounded-lg p-3"
                style={{ border: `1px solid ${themeToken.colorBorder}` }}
              >
                <Title>Others</Title>
                <DetailRenderer
                  items={otherFields}
                  numCols={2}
                  objectDetail={currentRecipe}
                  selectionMap={selectOptionsQuery?.data}
                />
              </Flex>
            </>
          )}
        </Flex>
      </CommonSetupLayout>
    </>
  );
};

export default PriceRecipeDetail;
