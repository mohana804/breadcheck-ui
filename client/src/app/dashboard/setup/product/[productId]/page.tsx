'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Flex, theme } from 'antd';
import { find, includes, isEmpty, map } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getProductAdvancedMetadata, getProductMetadata } from '@/components/common/metadata/setup';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import CommonProductTable from '@/components/setup/product/CommonProductTable';
import CommonMatrixTable from '@/components/setup/product/matrix/CommonMatrixTable';
import ProductBundleDiagram from '@/components/setup/product/ProductBundleDiagram';
import ProductLayout from '@/components/setup/product/ProductLayout';
import ProductRelationTable from '@/components/setup/product/ProductRelationTable';
import CostProfile from '@/components/setup/productv2/costProfile/CostProfile';
import { getCostComponentMetadata } from '@/components/setup/productv2/metadata/costProduct.metadata';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ProductRenderType } from '@/constants/renderType';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { ICostComponent } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { ProductType } from '@/types/setup/product';

const ProductDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const modalOpenFirst = useRef<boolean>(!!searchParams.get('modal'));
  const { productId } = params;

  const { token: themeToken } = theme.useToken();

  const [tab, setTab] = useState<ProductRenderType>(ProductRenderType.Product);
  const [mode, setMode] = useState<Mode>();
  const [pli, setPli] = useState<any>();
  const [matrix, setMatrix] = useState<any>();
  const [formType, setFormType] = useState<ProductRenderType>(ProductRenderType.Product);
  const [allFields, setAllFields] = useState<any>([]);
  const [advancedFields, setAdvancedFields] = useState<any>([]);
  const [editedData, setEditedData] = useState<any>();
  const [product, setProduct] = useState<any>();
  const [sections, setSections] = useState<string[]>([]);
  const [titles, setTitles] = useState<string[]>([]);
  const [showDiagram, setShowDiagram] = useState(false);
  const [triggerRefetchRelated, setTriggerRefetchRelated] = useState(0);
  const [isOpenAGModal, setOpenAGModal] = useState<boolean>(false);
  const [optionGrpTemplate, setOptionGrpTemplate] = useState<IGroupTemplate>();
  const [featureXTemplate, setFeatureXTemplate] = useState<IGroupTemplate>();
  const [featureOfferingTemplate, setFeatureOfferingTemplate] = useState<IGroupTemplate>();
  const [historyPagination, setHistoryPagination] = useState({ page: 0, size: 20 });
  const [triggerRefetchHistory, setTriggerRefetchHistory] = useState(0);
  const [costComponent, setCostComponent] = useState<ICostComponent[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.product,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const productByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.products}/${productId}` },
    { skip: productId === null || productId === undefined }
  );
  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${productId}` },
    { skip: productId === null || productId === undefined }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=product`
  });
  const costComponentsByProdIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.Cost.components_by_productId}/${productId}` },
    { skip: !productId }
  );
  const [filterProduct, { data: versionHistory, isError, isLoading, error }] = usePostSetupObjectMutation();

  useEffect(() => {
    router.replace(pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (productByIdQuery.data) {
      filterProduct({
        pathName: `${ApiPathNames.Setup.products}/filter?page=${historyPagination.page}&size=${historyPagination.size}&sort=string`,
        payload: { productCode: productByIdQuery.data?.productCode, isActive: false }
      });
    }
  }, [filterProduct, historyPagination, triggerRefetchHistory, productByIdQuery]);

  useEffect(() => {
    if (productByIdQuery.isSuccess && templatesByProductIdQuery.isSuccess) {
      const prodData = productByIdQuery.data;
      setProduct(prodData);
      const types = map(templatesByProductIdQuery.data, (e) => e?.type?.toLowerCase());
      setOptionGrpTemplate(
        find(
          templatesByProductIdQuery.data,
          (e) =>
            e?.type?.toLowerCase() === ProductType.Bundle.toLowerCase() ||
            e?.type?.toLowerCase() === ProductType.CustomerBundle.toLowerCase()
        )
      );
      setFeatureOfferingTemplate(
        find(
          templatesByProductIdQuery.data,
          (e) => e?.type?.toLowerCase() === ProductType.FeatureOffering.toLowerCase()
        )
      );
      setFeatureXTemplate(
        find(templatesByProductIdQuery.data, (e) => e?.type?.toLowerCase() === ProductType.FeatureX.toLowerCase())
      );

      const items = [];
      const titleArr = ['Details'];
      items.push(ProductRenderType.Product);
      if (prodData?.hasattributes) {
        items.push(ProductRenderType.Attributes);
        titleArr.push(ProductRenderType.Attributes);
      }
      const isFeatureOfferingType = includes(types, ProductType.FeatureOffering.toLocaleLowerCase());
      const isAgentOfferingType = includes(types, ProductType.AgentOffering.toLocaleLowerCase());

      if (isEmpty(costComponentsByProdIdQuery?.data)) {
        items.push(ProductRenderType.Pricing);
        titleArr.push(ProductRenderType.Pricing);
      } else {
        items.push(ProductRenderType.Cost);
        titleArr.push(ProductRenderType.Cost);
      }

      if (
        includes(types, ProductType.Bundle?.toLowerCase()) ||
        includes(types, ProductType.CustomerBundle?.toLowerCase())
      ) {
        items.push(ProductRenderType.Options);
        titleArr.push(ProductRenderType.Options);
      }
      if (isFeatureOfferingType || isAgentOfferingType) {
        items.push(ProductRenderType.Features);
        titleArr.push(ProductRenderType.Features);
      }
      if (includes(types, ProductType.Option?.toLowerCase())) {
        items.push(ProductRenderType.Advanced);
        titleArr.push(ProductRenderType.Advanced);
      }
      if (includes(types, ProductType.FeatureX.toLowerCase())) {
        items.push(ProductRenderType.FeatureOffering);
        titleArr.push(ProductRenderType.FeatureOffering);
      }

      items.push('Version History');
      titleArr.push('Version History');

      setSections(items);
      setTitles(titleArr);
    }
  }, [productByIdQuery, templatesByProductIdQuery, costComponentsByProdIdQuery]);

  useEffect(() => {
    setTab((searchParams?.get('tab') as ProductRenderType) || ProductRenderType.Product);
  }, [searchParams]);

  useEffect(() => {
    if (modalOpenFirst.current && product) {
      setFormType(ProductRenderType.Product);
      handleEditProduct();
      modalOpenFirst.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  useEffect(() => {
    if (tab === ProductRenderType.Product) {
      if (entityDefQuery?.isSuccess) {
        const metadata: any[] = getProductMetadata({
          entityDef: entityDefQuery?.data
        });
        // const customFlds = entityDefQuery?.data?.fieldDefinitions?.filter((i: any) => i?.fieldType === FieldTypes.custom);
        // setAllFields([...metadata, ...(customFlds ?? [])]);
        setAllFields(metadata);

        const advMetadata: any[] = getProductAdvancedMetadata({
          entityDef: entityDefQuery?.data
        });
        setAdvancedFields(advMetadata);
      }
    }
  }, [tab, selectOptionsQuery, entityDefQuery, product]);

  useEffect(() => {
    if (costComponentsByProdIdQuery.data) {
      setCostComponent(costComponentsByProdIdQuery.data);
    }
  }, [costComponentsByProdIdQuery]);

  const handleAdd = (tab: ProductRenderType, pli: any) => {
    if (tab === ProductRenderType.AssociatedMatrices) {
      setPli(pli);
    } else {
      setPli(null);
    }

    setMode(Mode.Create);
    setFormType(tab as any);
    // setEditedData(null);
  };

  const handleEditProduct = () => {
    setMode(Mode.Edit);
    setProduct(
      modalOpenFirst.current
        ? {
            ...productByIdQuery?.data,
            name: `Clone_${productByIdQuery?.data?.name}`,
            displayName: `Clone_${productByIdQuery?.data?.name}`
          }
        : productByIdQuery?.data
    );
    setFormType(ProductRenderType.Product);
  };
  const handleDeleteProduct = () => {
    setMode(Mode.Delete);
    setFormType(ProductRenderType.Product);
  };

  const handleViewRow = (id: string, tab: ProductRenderType | 'optionGroup', pliId?: string) => {
    let route = '';
    if (tab === ProductRenderType.Attributes) {
      route = `/dashboard/setup/attributeGroup/${id}`;
    } else if (tab === 'optionGroup') {
      route = `/dashboard/setup/optionGroup/${id}`;
    } else if (tab === ProductRenderType.Options) {
      route = `/dashboard/setup/product/${id}`;
    } else if (tab === ProductRenderType.FeatureOffering) {
      route = `/dashboard/setup/featureOffering/${id}`;
    } else {
      if (pliId) {
        route = `${pathname}/${tab}/${id}?productName=${product?.name}&pliId=${pliId}`;
      } else {
        route = `${pathname}/${tab}/${id}?productName=${product?.name}`;
      }
    }

    window.open(route);
  };

  const handleEditRow = (data: any, tab: ProductRenderType, mode: Mode, pli?: any) => {
    if (tab === ProductRenderType.AssociatedMatrices) {
      setMatrix(data);
      setPli(pli);
    }
    setMode(mode);
    setEditedData(data);
    setFormType(tab);
    if (tab === ProductRenderType.Attributes) {
      setOpenAGModal(true);
    }
  };

  const handleDeleteRow = (data: any, tab: ProductRenderType, mode: Mode) => {
    setMode(mode);
    setEditedData(data);
    setFormType(tab);
  };

  const associatedMatrices: React.FC<any> = ({ ...props }) => {
    const onEdit = (matrix: any) => {
      props.onEdit(matrix, ProductRenderType.AssociatedMatrices, Mode.Edit, props.pli);
    };
    return (
      <div className="m-4 p-2" style={{ borderInline: `1px solid ${themeToken.colorFillSecondary}` }}>
        <CommonMatrixTable
          priceListItem={props.pli}
          onEdit={onEdit}
          triggerRefetch={triggerRefetchRelated}
          onAdd={() => handleAdd(ProductRenderType.AssociatedMatrices, props.pli)}
        />
      </div>
    );
  };

  const handleRefetch = () => {
    productByIdQuery.refetch();
    setTriggerRefetchRelated((prev) => prev + 1);
  };

  const handleBack = () => {
    if (showDiagram) {
      setShowDiagram(false);
    } else if (formType === ProductRenderType.Product) {
      router.push('/dashboard/setup/product');
    }
  };

  const handleCloseAGModal = () => {
    setOpenAGModal(false);
  };

  // AG Grid expects a function, not a React component, for detailCellRenderer
  const detailCellRenderer = (params: any) => {
    return (
      <div className="px-3 h-full">
        <Table
          table={{
            rowData: params.data?.priceRecipeRangeTier || [],
            columnDefs: mapTableColumns({
              fields: [
                {
                  type: FieldDataTypes.inputNumber,
                  name: 'startTier',
                  label: 'Start',
                  isEditable: true,
                  isViewable: true,
                  span: 8,
                  rules: [{ required: true }]
                },
                {
                  type: FieldDataTypes.inputNumber,
                  name: 'endTier',
                  label: 'End',
                  isEditable: true,
                  isViewable: true,
                  span: 8,
                  rules: [{ required: true }]
                },
                {
                  type: FieldDataTypes.inputNumber,
                  name: 'applicationValue',
                  label: 'Price',
                  isEditable: true,
                  isViewable: true,
                  span: 7,
                  rules: [{ required: true }]
                }
              ]
            })
          }}
        />
      </div>
    );
  };

  return (
    <ProductLayout
      breadcrumb={[
        { title: 'Products', href: '/dashboard/setup/product' },
        { title: product?.name, href: showDiagram ? `/dashboard/setup/product/${productId}` : undefined },
        ...(showDiagram ? [{ title: 'Diagram' }] : [])
      ]}
      detailName={product?.name ?? ''}
      editedData={editedData}
      mode={mode}
      onBack={handleBack}
      openedFormType={formType}
      matrix={matrix}
      optionGrpTemplate={optionGrpTemplate}
      pli={pli}
      product={productByIdQuery?.data}
      onClickEdit={handleEditProduct}
      onClickDelete={handleDeleteProduct}
      onCloseModal={() => {
        if (matrix) setMatrix(undefined);
        setFormType(ProductRenderType.Product);
        setMode(undefined);
      }}
      onClickDiagram={pli?.productType === ProductType.Bundle.toLowerCase() ? () => setShowDiagram(true) : undefined}
      onRefetchData={handleRefetch}
      isOpenAGModal={isOpenAGModal}
      onCloseAGModal={handleCloseAGModal}
    >
      {productByIdQuery?.isError && (
        <ErrorResult error={productByIdQuery?.error} errorMessage="Error while fetching Product data!" />
      )}
      <Flex vertical gap={themeToken.padding} className="h-full">
        {showDiagram ? (
          <ProductBundleDiagram optionGrpTemplate={optionGrpTemplate} />
        ) : (
          <ScrollSpy initialSection={searchParams?.get('tab')} sections={sections} titles={titles}>
            {sections.map((eachSect: any) => (
              <>
                {eachSect === ProductRenderType.Product && (
                  <>
                    {productByIdQuery?.isError && (
                      <ErrorResult error={productByIdQuery?.error} errorMessage="Error while fetching Product data!" />
                    )}
                    {productByIdQuery?.isSuccess && (
                      <DetailRenderer
                        items={allFields}
                        numCols={3}
                        objectDetail={product}
                        selectionMap={selectOptionsQuery?.data}
                        objectSettings={
                          find(
                            objectSettingsQuery.data,
                            (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'product'
                          )?.detailFields
                        }
                      />
                    )}
                  </>
                )}
                {eachSect === ProductRenderType.Advanced && (
                  <>
                    {productByIdQuery?.isError && (
                      <ErrorResult error={productByIdQuery?.error} errorMessage="Error while fetching Product data!" />
                    )}
                    {productByIdQuery?.isSuccess && (
                      <DetailRenderer
                        items={advancedFields}
                        numCols={3}
                        objectDetail={product}
                        selectionMap={selectOptionsQuery?.data}
                      />
                    )}
                  </>
                )}
                {eachSect == 'Version History' && (
                  <>
                    {isError ? (
                      <ErrorResult error={error} errorMessage="Error while fetching Version History data!" />
                    ) : (
                      <CommonProductTable
                        hideFilter
                        loading={isLoading}
                        products={versionHistory?.content}
                        tableActionsProps={{
                          onReload: () => setTriggerRefetchHistory((prev) => prev + 1),
                          hiddenDropdown: true
                        }}
                        paginationProps={{
                          total: versionHistory?.totalElements,
                          current: historyPagination.page + 1,
                          pageSize: historyPagination.size,
                          onChange: (page: number, size: number) => {
                            setHistoryPagination({ page: page - 1, size });
                          }
                        }}
                      />
                    )}
                  </>
                )}

                {eachSect === ProductRenderType.Cost && (
                  <>
                    {/* Render costComponent data in custom Table */}
                    <Table
                      table={{
                        columnDefs: mapTableColumns({
                          fields: getCostComponentMetadata({}) as IMetadata[]
                        }),
                        rowData: costComponent || [],
                        masterDetail: true,
                        detailCellRenderer: detailCellRenderer,
                        groupDefaultExpanded: 1,
                        isRowMaster: (data) => !isEmpty(data?.priceRecipeRangeTier),
                        detailCellRendererParams: (params: any) => ({ rowData: params.data }),
                        detailRowHeight: 130
                      }}
                    />
                  </>
                )}

                {!includes(
                  [ProductRenderType.Product, ProductRenderType.Advanced, ProductRenderType.Cost, 'Version History'],
                  eachSect
                ) &&
                  product && (
                    <>
                      <ProductRelationTable
                        haveExport={false}
                        key={eachSect}
                        product={product}
                        {...{ featureXTemplate, optionGrpTemplate, featureOfferingTemplate }}
                        onView={handleViewRow}
                        onEdit={
                          ![ProductRenderType.Options, ProductRenderType.FeatureOffering].includes(eachSect)
                            ? handleEditRow
                            : undefined
                        }
                        onDelete={handleDeleteRow}
                        relatedEntityType={eachSect}
                        onAddRelatedEntity={
                          eachSect == ProductRenderType.FeatureOffering ? undefined : () => handleAdd(eachSect, null)
                        }
                        rowDetailRenderer={associatedMatrices}
                        triggerRefetch={triggerRefetchRelated}
                        rowDetailParams={(params: any) => ({
                          // product: editedData,
                          pli: params.data,
                          tableHeight: '300px',
                          triggerRefetch: triggerRefetchRelated,
                          relatedEntityType: ProductRenderType.AssociatedMatrices,
                          onView: (matrixId: string, tab: any) => handleViewRow(matrixId, tab, params.data?.id),
                          onEdit: (matrixId: string, tab: any, mode: Mode) =>
                            handleEditRow(matrixId, tab, mode, params.data),
                          onDelete: handleDeleteRow,
                          onAddRelatedEntity: () => handleAdd(ProductRenderType.AssociatedMatrices, params.data)
                        })}
                      />

                      {eachSect === ProductRenderType.Pricing && <CostProfile product={productByIdQuery.data} />}
                    </>
                  )}
              </>
            ))}
          </ScrollSpy>
        )}
      </Flex>
    </ProductLayout>
  );
};

export default ProductDetail;
