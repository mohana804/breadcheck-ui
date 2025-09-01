'use client';

import React, { useEffect, useState } from 'react';

import { ExportOutlined } from '@ant-design/icons';
import { Flex, theme } from 'antd';
import { filter, find, sortBy } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import {
  getPriceListItemConsMetadata,
  getPriceListItemSubsMetadata,
  getMatrixMetadata,
  getAttributeGroupMetadata,
  getAttributeMetadata
} from '@/components/common/metadata/setup';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import ProductLayout from '@/components/setup/product/ProductLayout';
import ProductRelationTable from '@/components/setup/product/ProductRelationTable';
import { mapEntriesRowData, mapReadOnlyMatrixEntryColumns } from '@/components/setup/product/stepper/helper';
import { VR_ELIGIBLE_FIELD } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ProductRenderType } from '@/constants/renderType';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetAllSetupObjectsQuery,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetPriceListItemsByProductIdsQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { ProductModelType } from '@/types/setup/product';

const TabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const searchParams = useSearchParams();

  const {
    productId,
    tab: [tabName, id]
  } = params;
  const pliId = searchParams.get('pliId');
  const { token: themeToken } = theme.useToken();

  const [isActive] = useState(true);
  const [mode, setMode] = useState<Mode>();
  const [allFields, setAllFields] = useState<any>([]);
  const [objDetail, setObjDetail] = useState<any>({});
  const [product, setProduct] = useState<any>();
  const [pli, setPli] = useState<any>();
  const [formType, setFormType] = useState<ProductRenderType>(ProductRenderType.Pricing);
  const [matrix, setMatrix] = useState<any>();
  const [entryTableColumns, setEntryTableColumns] = useState<any[]>([]);
  const [entryTableRows, setEntryTableRows] = useState<any[]>([]);
  const [editedData, setEditedData] = useState<any>();
  const [triggerRefetch, setTriggerRefetch] = useState(0);

  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const productByIdQuery = useGetSetupObjectQuery(
    { id: productId, isActive, pathName: `${ApiPathNames.Setup.products}/${productId}` },
    { skip: !productId }
  );
  const objSettingEntity = tabName === ProductRenderType.Pricing ? 'priceListItem' : null;
  const objectSettingsQuery = useGetMetabenchApiQuery(
    {
      pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=${objSettingEntity}`
    },
    { skip: !objSettingEntity }
  );
  const attrGrpDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Setup.attributeGroup,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    {
      skip: tabName !== ProductRenderType.Attributes
    }
  );
  const attributeDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Setup.attribute,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    {
      skip: tabName !== ProductRenderType.Attributes
    }
  );
  const pliDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Setup.priceListItem,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    {
      skip: tabName !== ProductRenderType.Pricing
    }
  );
  const matrixDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Setup.rateMatrix,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    {
      skip: tabName !== ProductRenderType.AssociatedMatrices
    }
  );
  const dimensionDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Setup.dimension,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    {
      skip: tabName !== ProductRenderType.AssociatedMatrices
    }
  );

  const allUOMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const priceListItemsQuery = useGetPriceListItemsByProductIdsQuery(
    { model: searchParams.get('model'), productIds: [params.productId] },
    { skip: tabName !== ProductRenderType.Pricing && tabName !== ProductRenderType.AssociatedMatrices }
  );
  const matricesByPLItemIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.rateMatrix_by_PLI}/${pliId}` },
    { skip: !pliId }
  );
  const matrixEntriesQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.rateMatrixEntries_by_matrixId}/${objDetail?.id}` },
    {
      skip: objDetail === undefined || tabName !== ProductRenderType.AssociatedMatrices
    }
  );

  useEffect(() => {
    setFormType(tabName);
  }, [tabName]);

  useEffect(() => {
    if (productByIdQuery.isSuccess) {
      setProduct(productByIdQuery?.data);
    }
  }, [productByIdQuery, productId]);

  useEffect(() => {
    if (tabName === ProductRenderType.Pricing) {
      const foundPliData = find(priceListItemsQuery?.data, (i: any) => i.id === id);
      setPli(foundPliData);
      const parentProductName = filter(allProductsQuery.data, (e) => e?.id === foundPliData?.parentProductId)?.[0]
        ?.name;
      setObjDetail({ ...foundPliData, parentProductName });
      setAllFields(
        foundPliData?.model === ProductModelType.Subscription
          ? getPriceListItemSubsMetadata({ entityDef: pliDefQuery?.data, token: themeToken })
          : getPriceListItemConsMetadata({ entityDef: pliDefQuery?.data, token: themeToken })
      );
    } else if (tabName === ProductRenderType.Attributes) {
      setObjDetail({
        name: 'Attribute Group Name',
        description: 'Description',
        isActive: true,
        tags: ['Marketing Cloud']
      });
      setAllFields(getAttributeGroupMetadata({ entityDef: attrGrpDefQuery?.data }));
    } else if (tabName === ProductRenderType.AssociatedMatrices) {
      const foundPliData = find(priceListItemsQuery?.data, (i: any) => i.id === pliId);
      const foundMatrix = find(matricesByPLItemIdQuery?.data, (e: any) => e?.id === id);
      setPli(foundPliData);
      setMatrix(foundMatrix);
      setObjDetail(foundMatrix);
      setAllFields(getMatrixMetadata({ entityDef: matrixDefQuery?.data }));
      setEntryTableColumns(mapReadOnlyMatrixEntryColumns(foundMatrix));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    allProductsQuery,
    id,
    pliId,
    tabName,
    pliDefQuery,
    searchParams,
    matrixDefQuery,
    attrGrpDefQuery,
    priceListItemsQuery,
    matricesByPLItemIdQuery
  ]);

  useEffect(() => {
    if (matrixEntriesQuery?.isSuccess) {
      const minFieldName: any = find(entryTableColumns, (e) => e.name?.includes('Min'))?.name;
      const entries = sortBy(
        mapEntriesRowData({
          allRateMatrixEntries: matrixEntriesQuery.data,
          volRangeField: objDetail?.[VR_ELIGIBLE_FIELD],
          allUOMs: allUOMsQuery.data
        }),
        [minFieldName]
      );
      setEntryTableRows(entries);
    }
  }, [entryTableColumns, matrixEntriesQuery, objDetail, selectOptionsQuery, allUOMsQuery]);

  const handleBack = () => router.push(`/dashboard/setup/product/${params.productId}?tab=${tabName}`);

  const handleEdit = () => {
    setEditedData(objDetail);
    setMode(Mode.Edit);
    setFormType(tabName === ProductRenderType.Attributes ? ProductRenderType.Attributes : (tabName as any));
  };
  const handleDelete = () => {
    setMode(Mode.Delete);
    setFormType(tabName);
    setEditedData(objDetail);
  };

  const handleViewRow = (_id: string, tab: ProductRenderType | 'optionGroup') => {
    router.push(`/dashboard/setup/product/${params.productId}/${tab}/${_id}?productName=${product?.name}&pliId=${id}`);
  };

  const handleEditRow = (data: any, tab: ProductRenderType, mode: Mode) => {
    if (tab === ProductRenderType.AssociatedMatrices) {
      setMatrix(data);
      setPli(objDetail);
    }
    setEditedData(data);
    setMode(mode);
    setFormType(tab);
  };

  const handleAddRow = (tab: ProductRenderType, pli: any) => {
    if (tab === ProductRenderType.AssociatedMatrices) {
      setPli(pli);
    }
    setMode(Mode.Create);
    setFormType(tab as any);
  };

  const handleDeleteRow = (data: any, tab: ProductRenderType, mode: Mode) => {
    setMode(mode);
    setFormType(tab);
    setEditedData(data);
  };

  const handleCloseModal = () => {
    setMode(undefined);
    if (tabName === ProductRenderType.Pricing) {
      priceListItemsQuery.refetch();
    } else if (tabName === ProductRenderType.AssociatedMatrices) {
      priceListItemsQuery.refetch();
      matricesByPLItemIdQuery.refetch();
    }
  };

  const handleRefetch = () => {
    if (formType === ProductRenderType.Pricing) {
      priceListItemsQuery.refetch();
    } else if (formType === ProductRenderType.AssociatedMatrices) {
      priceListItemsQuery.refetch();
      matricesByPLItemIdQuery.refetch();
    }
    setTriggerRefetch((prev) => prev + 1);
  };

  return (
    <>
      <ProductLayout
        breadcrumb={[
          { title: 'Product', href: '/dashboard/setup/product' },
          {
            title: searchParams.get('productName'),
            href: `/dashboard/setup/product/${params.productId}`
          },
          {
            title: tabName,
            href: `/dashboard/setup/product/${params.productId}?tab=${tabName}`
          },
          { title: objDetail?.name }
        ]}
        openedFormType={formType}
        detailName={objDetail?.name}
        editedData={editedData}
        matrix={matrix}
        mode={mode}
        pli={pli}
        product={product}
        onBack={formType == tabName ? handleBack : undefined}
        onCloseModal={handleCloseModal}
        onClickEdit={handleEdit}
        onClickDelete={handleDelete}
        onRefetchData={handleRefetch}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <div style={{ height: 'calc(100% - 20px)', overflow: 'auto' }}>
            <Title className="mb-2">
              <b>Info</b>
            </Title>
            <DetailRenderer
              items={allFields}
              numCols={tabName === ProductRenderType.Attributes ? 2 : 3}
              objectDetail={objDetail}
              selectionMap={selectOptionsQuery?.data}
              objectSettings={
                tabName === ProductRenderType.Pricing
                  ? find(
                      objectSettingsQuery.data,
                      (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'priceListItem'
                    )?.detailFields
                  : []
              }
            />

            {tabName === ProductRenderType.Attributes && (
              <div className="mt-8">
                <Flex justify="space-between" align="center">
                  <Title>
                    <b>Associated Attributes</b>
                  </Title>
                  <Button type="text" icon={<ExportOutlined />}>
                    Export
                  </Button>
                </Flex>
                <Table
                  table={{
                    rowData: [{ name: 'Attribute_01', isActive: true, Descriptions: 'Attribute Description' }],
                    columnDefs: mapTableColumns({
                      fields: getAttributeMetadata({ entityDef: attributeDefQuery.data }),
                      selectionMap: selectOptionsQuery?.data
                    })
                  }}
                />
              </div>
            )}

            {tabName === ProductRenderType.Pricing && objDetail?.rateMatrixEnabled && (
              <div className="mt-8">
                <ProductRelationTable
                  pli={objDetail}
                  relatedEntityType={ProductRenderType.AssociatedMatrices}
                  onView={handleViewRow}
                  onEdit={handleEditRow}
                  onDelete={handleDeleteRow}
                  triggerRefetch={triggerRefetch}
                  onAddRelatedEntity={(tab) => handleAddRow(tab, objDetail)}
                />
              </div>
            )}

            {tabName === ProductRenderType.AssociatedMatrices && (
              <>
                <div className="mt-8">
                  <Flex justify="space-between" align="center">
                    <Title>
                      <b>Associated Dimensions</b>
                    </Title>
                    <Button type="text" icon={<ExportOutlined />}>
                      Export
                    </Button>
                  </Flex>
                  <Table
                    table={{
                      rowData: objDetail?.dimensions,
                      columnDefs: mapTableColumns({
                        fields: getAttributeMetadata({ entityDef: dimensionDefQuery.data }),
                        selectionMap: selectOptionsQuery?.data
                      })
                    }}
                  />
                </div>
                <div className="mt-8">
                  <Flex justify="space-between" align="center">
                    <Title>
                      <b>Matrix Entries</b>
                    </Title>
                    <Button type="text" icon={<ExportOutlined />}>
                      Export
                    </Button>
                  </Flex>
                  <Table table={{ rowData: entryTableRows, columnDefs: entryTableColumns }} />
                </div>
              </>
            )}
          </div>
        </Flex>
      </ProductLayout>
    </>
  );
};

export default TabDetail;
