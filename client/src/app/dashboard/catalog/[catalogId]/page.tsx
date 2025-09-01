'use client';
import React, { useEffect, useRef, useState } from 'react';

import {
  BarChartOutlined,
  BookOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  ExportOutlined,
  ImportOutlined,
  PlusOutlined,
  ReloadOutlined,
  TableOutlined,
  UnorderedListOutlined
} from '@ant-design/icons';
import { GridApi, RowGroupOpenedEvent } from 'ag-grid-community';
import { Button, Flex, Form, Space, Tabs } from 'antd';
import axios from 'axios';
import { filter, find, isEmpty, map, omit, startCase } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import {
  getCatalogListViewTableColumns,
  getCatalogTableColumns,
  processCatalogProductsRowData
} from '@/components/catalog/helper';
import ImportTable from '@/components/catalog/import/ImportTable';
import Minibag from '@/components/catalog/minibag/Minibag';
import PriceBookModal from '@/components/catalog/modal/PriceBookModal';
import { getPriceBookCatalogMetadata } from '@/components/catalog/priceBook.metadata';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getCatalogMetadata } from '@/components/common/metadata/catalog/catalog';
import { getCustomerBundleMetadata } from '@/components/common/metadata/cpq/quote/customerBundleMetadata';
import { getAccountMetadata } from '@/components/common/metadata/crm';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import ModalForm from '@/components/common/modal/ModalForm';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { TableActionButtonStyled } from '@/components/common/page/TableActions';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import CFEWaterfall from '@/components/cpq/quote/modal/CFEWaterfall';
import CustomerBundleStepsModal from '@/components/cpq/quote/modal/CustomerBundleStepsModal';
import { formatQuoteAddProductsStepRowData } from '@/components/cpq/quote/modal/helper';
import { QuoteAddProductsStepRowData } from '@/components/cpq/quote/modal/QuoteFormModal';
import StandaloneWaterfall from '@/components/cpq/quote/modal/StandaloneWaterfall';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import CommonProductTable from '@/components/setup/product/CommonProductTable';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import useCatalog from '@/hooks/useCatalog';
import {
  useDeleteCatalogObjectApiMutation,
  useGetCatalogObjectApiQuery,
  useGetCrmObjectQuery,
  useGetSelectOptionsQuery,
  usePostPricingEngineApiMutation,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import setupAPI, { useGetAllSetupObjectsQuery, useGetSetupObjectQuery } from '@/redux/actions/setupAPI';
import { MainCustomerCatalogLayoutType } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { ProductType } from '@/types/setup';
import { getLocalStorage } from '@/utils/localStorage';

type Props = { params: Params };

const layoutIcons: { [key: string]: React.ReactNode } = {
  [MainCustomerCatalogLayoutType.Table]: <TableOutlined />,
  [MainCustomerCatalogLayoutType.List]: <UnorderedListOutlined />
};

const CustomerCatalog: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { catalogId } = params;
  const { bagData } = useCatalog();
  const [cloneForm] = Form.useForm();
  const [priceCatalogForm] = Form.useForm();
  const currentStatus = Form.useWatch('status', cloneForm);

  const gridApiRef = useRef<GridApi | null>(null);

  const [rowData, setRowData] = useState<QuoteAddProductsStepRowData[]>([]);
  const [productLines, setProductLines] = useState<any[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any; entity: 'catalog' | 'bundle' }>();
  const [bundleLayout, setBundleLayout] = useState<MainCustomerCatalogLayoutType>(MainCustomerCatalogLayoutType.Table);
  const [bundleMetadata, setBundleMetadata] = useState<IMetadata[]>([]);
  const [filterOptions, setFilterOptions] = useState<any>({ page: 0, size: 20 });
  const [totalElements, setTotalElements] = useState(0);
  const [uploadCatalogMode, setUploadCatalogMode] = useState<'Catalog DataSet' | 'NSC DataSet'>();
  const [triggerRefetchProductLines, setTriggerRefetchProductLines] = useState(0);
  const [openWaterfall, setOpenWaterfall] = useState<any>();
  const [catalogOptions, setCatalogOptions] = useState<any[]>([]);
  const [orgCatalogId, setOrgCatalogId] = useState<string>('');
  const [displayPriceCatalogModal, setDisplayPriceCatalogModal] = useState<boolean>(false);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  // const pAGAndValuesByProductIds = useGetPAGAndValuesByProductIdQuery({ productIds });
  const catalogByIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.catalog}/${catalogId}` },
    { skip: !catalogId }
  );
  const allProductsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.products });
  const allOrgProductLinesQuery = useGetCatalogObjectApiQuery(
    {
      pathName: `${ApiPathNames.Catalog.catalog_products_org}?page=${filterOptions.page || 0}&size=${filterOptions.size || 20}`
    },
    { skip: catalogId != 'org' }
  );
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allProductCodesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productCode });
  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${catalogByIdQuery.data?.accountId}` },
    { skip: !catalogByIdQuery.data?.accountId }
  );
  const allAccountsByCatIdQuery = useGetCrmObjectQuery(
    {
      pathName: `${ApiPathNames.Crm.account_hierarchy_by_RefId}/${catalogId}?relationshipType=Catalog`
    },
    { skip: !catalogId }
  );
  const [filterCatalogProds, { isLoading: loadingCatalogFilters }] = usePostSetupObjectMutation();
  const [filterOrgCatalog, { isLoading: loadingOrgCatalog }] = usePostSetupObjectMutation();

  const [cloneCFE, { isLoading: cloningCFE }] = usePostSetupObjectMutation();
  const [deleteCatalogObj, { isLoading: deletingCatalog }] = useDeleteCatalogObjectApiMutation();
  const [exportCatalogWaterfall, { isLoading: exportingCatalogWaterfall }] = usePostPricingEngineApiMutation();
  const allProfilesQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.priceProfile}?isActive=true` },
    { skip: !displayPriceCatalogModal }
  );

  useEffect(() => {
    if (bagData) {
      const allProducts = processCatalogProductsRowData(
        productLines,
        allProductsQuery.data || [],
        productLines,
        bagData?.bagItems || []
      );
      // console.log({ allProducts });
      setRowData(allProducts);
    }
  }, [bagData, productLines, allProductsQuery]);

  useEffect(() => {
    (async () => {
      if (allCategoriesByAccountIdQuery.isSuccess) {
        const catalogOptions_ = map(allCategoriesByAccountIdQuery.data, (each) => ({
          catalogId: each.catalogId,
          catalogName: each.catalogName
        }));

        const orgPriceBookResponse: any = await filterOrgCatalog({
          pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=1`,
          payload: { name: 'Organization' }
        });
        const orgCatalog = orgPriceBookResponse.data?.content?.[0];
        if (orgCatalog) {
          setOrgCatalogId(orgCatalog?.id);
          catalogOptions_.push({ catalogId: orgCatalog.id, catalogName: orgCatalog.name });
        }
        setCatalogOptions(catalogOptions_);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allCategoriesByAccountIdQuery]);

  useEffect(() => {
    cloneForm.setFieldsValue({ catalogId: currentStatus === 'Productized' ? orgCatalogId : null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStatus]);

  useEffect(() => {
    if (allOrgProductLinesQuery.data && catalogId == 'org') {
      setTotalElements(allOrgProductLinesQuery.data.totalElements);
      setProductLines(allOrgProductLinesQuery.data.content);
    }
  }, [allOrgProductLinesQuery, catalogId]);

  useEffect(() => {
    (async () => {
      if ((allKvTagsQuery.data || triggerRefetchProductLines > 0) && catalogId !== 'org') {
        const payload = Object.fromEntries(
          Object.entries({ ...omit(filterOptions, 'page', 'size'), catalogId: catalogId }).filter(
            // eslint-disable-next-line no-unused-vars
            ([_, value]) => !!value
          )
        );
        if (filterOptions.kvTags) {
          const kvTagOptions = allKvTagsQuery.data?.content;
          const customKeyName = kvTagOptions.find((op: any) => op.id === filterOptions.kvTags).name;
          payload.kvTags = customKeyName;
        }

        const response: any = await filterCatalogProds({
          pathName:
            ApiPathNames.Catalog.catalog_products_filter +
            `?page=${filterOptions.page || 0}&size=${filterOptions.size || 20}`,
          payload
        });
        if (response.data) {
          setTotalElements(response.data.totalElements);
          setProductLines(response.data.content);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterOptions, catalogId, allKvTagsQuery, triggerRefetchProductLines]);

  useEffect(() => {
    let metadata: IMetadata[] = [];
    if (bundleLayout === MainCustomerCatalogLayoutType.Table) {
      metadata = getCatalogTableColumns({ noAction: true })
        .filter((f: any) => !['name', 'model', 'category'].includes(f.name))
        .map((f: any) => ({ ...f, checkbox: false }));
    } else if (bundleLayout === MainCustomerCatalogLayoutType.List) {
      metadata = getCatalogListViewTableColumns({ noAction: true });
    }
    setBundleMetadata(metadata);
  }, [bundleLayout]);

  const handleRefetch = () => {
    catalogByIdQuery.refetch();
  };

  const handlePriceCatalogSubmit = async (vals: any) => {
    const response: any = await exportCatalogWaterfall({
      pathName: ApiPathNames.Pricing.export_catalog_waterfall,
      payload: { catalogId: catalogByIdQuery.data?.id || catalogId, priceProfileId: vals.priceProfileId }
    });
    const isSuccess = dispatchResponseMessage({
      response,
      entity: 'Catalog Export',
      name: catalogByIdQuery.data?.name,
      type: 'save'
    });
    if (isSuccess) {
      catalogByIdQuery.refetch();
    }
    setDisplayPriceCatalogModal(false);
  };

  const handleCloneSubmit = async (vals: any) => {
    const data = modalState?.data || {};

    if (vals.productName && vals.productCode) {
      const payload = {
        id: data.id,
        newProductName: vals.productName,
        newProductCode: vals.productCode,
        status: vals.status,
        catalogId: vals.catalogId
      };
      const pathName = ApiPathNames.Setup.products_clone;
      const response: any = await cloneCFE({ pathName, payload });
      // console.log(response);
      const isSuccess = dispatchResponseMessage({
        entity: 'Clone Product',
        response,
        successMessage: (
          <>
            Product <b>{data.name}</b> has been cloned successfully
          </>
        ),
        errorMessage: (
          <>
            Clone Product <b>{data.name}</b> failed
          </>
        )
      });

      if (isSuccess) {
        handleCloseModal();
        handleRefetch();
        router.push(`/dashboard/setup/product/${response?.data?.id}?modal=true`);
      } else handleCloseModal();
    }
  };

  const handleConfirm = async () => {
    if (modalState) {
      const { mode, entity, data } = modalState;
      console.log(data);
      if (mode == Mode.Delete) {
        const mapApiPath = {
          catalog: `${ApiPathNames.Catalog.catalog}/${modalState?.data?.id}`,
          bundle: `${ApiPathNames.Catalog.catalog_products}/cfe/${catalogByIdQuery.data?.accountId}/product/${modalState.data?.product.id}`
        };
        let response = await deleteCatalogObj({
          // payload: entity == 'bundle' ? [modalState.data?.productLine.id] : undefined,
          pathName: mapApiPath[entity]
        });
        dispatchResponseMessage({
          response,
          entity,
          name: entity == 'catalog' ? 'Price Book' : modalState.data?.product.name,
          type: 'delete'
        });
        if (entity == 'catalog') {
          router.push('/dashboard/catalog');
          // handleRefetch();
        } else {
          handleRefetchCustomerBundle();
        }
        handleCloseModal();
      }
    }
  };

  const handleCloseModal = () => setModalState(undefined);

  const onEdit = (data: any) => {
    setModalState({ mode: Mode.Edit, data, entity: 'bundle' });
  };

  const handlePaginationChange = (page: number, size: number) => {
    setFilterOptions((prev: any) => ({ ...prev, page: page - 1, size }));
  };

  const handleRefetchCustomerBundle = () => {
    console.log('refetch', catalogId);
    if (catalogId == 'org') allOrgProductLinesQuery.refetch();
    else setTriggerRefetchProductLines((prev) => prev + 1);
    handleFilter({});
  };

  const handleFilter = async (values: any) => {
    setFilterOptions((prev: any) => ({ ...prev, ...values }));
  };

  const handleGroupOpened = async (event: RowGroupOpenedEvent) => {
    // console.log({ event });
    const { node, data, expanded } = event;
    const firstChild = node.childrenAfterGroup?.[0];

    if (expanded && firstChild?.data.loadingRow) {
      const productTemplate: any = await dispatch(
        setupAPI.endpoints.getSetupObject.initiate(
          { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${data.product.id}` },
          { forceRefetch: true }
        )
      );

      // console.log(productTemplate.data);
      if (productTemplate.data) {
        const groupAssociations: any = await dispatch(
          setupAPI.endpoints.getSetupObject.initiate(
            {
              pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${productTemplate.data[0]?.id}`
            },
            { forceRefetch: true }
          )
        );
        // console.log(groupAssociations.data);
        if (!isEmpty(groupAssociations.data?.optionGroups)) {
          const OGTemplate: any = await dispatch(
            setupAPI.endpoints.getSetupObject.initiate(
              {
                pathName: `${ApiPathNames.Setup.groupTemplate}/${groupAssociations.data.optionGroups[0].groupTemplateId}`
              },
              { forceRefetch: true }
            )
          );
          const pliByProdsRes: any = await dispatch(
            setupAPI.endpoints.postSetupObject.initiate({
              pathName: `${ApiPathNames.Setup.priceListItem_by_productIds}?parentId=${data.product.id}`,
              payload: map(groupAssociations.data.optionGroups?.[0]?.options, (op) => op.id)
            })
          );
          // console.log(OGTemplate.data);
          if (OGTemplate.data) {
            const addedRows = [
              { id: OGTemplate.data.id, name: OGTemplate.data.name, tree: [data.id, OGTemplate.data.id] },
              ...map(groupAssociations.data?.optionGroups[0]?.options, (option) => {
                const priceListItem = find(pliByProdsRes.data, (pli) => pli.productId === option.id);
                return {
                  priceListItem,
                  tree: [data.id, OGTemplate.data.id, option.id],
                  product: option,
                  name: option.name,
                  currencyIsoCode: priceListItem?.currencyIsoCode,
                  quantity: priceListItem?.defaultQuantity
                };
              })
            ];
            // console.log({ addedRows, options: groupAssociations.data?.optionGroups[0]?.options });
            event.api.applyTransaction({
              remove: [firstChild.data],
              add: addedRows
            });
          }
        } else {
          event.api.applyTransaction({ remove: [firstChild.data] });
        }
      } else {
        event.api.applyTransaction({ remove: [firstChild.data] });
      }
    }
  };

  const onExportClick = async (type: string) => {
    try {
      //setIsLoading(true);
      const token = getLocalStorage('accessToken');
      const data =
        type === 'download'
          ? {}
          : {
              catalogId,
              templateType: 'QUOTE',
              ...omit(filterOptions, 'page', 'size')
            };
      const url =
        type === 'download'
          ? `${process.env.NEXT_PUBLIC_DOCGEN_URI}/${ApiPathNames.DocGen.download_catalog_excel}/${catalogId}`
          : `${process.env.NEXT_PUBLIC_DOCGEN_URI}/generate/catalog-excel`;
      axios({
        data: data,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: type === 'download' ? 'GET' : 'POST',
        responseType: 'blob',
        url: url
      }).then((response: any) => {
        //For response content-type: application/vnd.ms-excel (Xlsx)
        const href = window.URL.createObjectURL(response.data);
        const a = document.createElement('a');
        a.href = href;
        a.download = href.slice(href.lastIndexOf('/') + 1);
        a.setAttribute('download', `${catalogId}.xlsx`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        //setIsLoading(false);
      });
    } catch (error: any) {
      dispatchResponseMessage({
        response: '',
        entity: 'Catalog Export',
        messageType: 'error',
        name: '',
        errorMessage: <>{error?.message}</>
      });
      //setIsLoading(false);
    }
  };

  const onCloneClick = (data: any) => {
    cloneForm.setFieldsValue({ productName: data.name, productCode: data.productCode });
    setModalState({ mode: Mode.Clone, data, entity: 'bundle' });
  };

  const onPriceCatalogClick = () => {
    setDisplayPriceCatalogModal(true);
  };

  const onCloseImportModal = () => {
    handleRefetch();
    setUploadCatalogMode(undefined);
  };

  const handleReload = () => {
    catalogByIdQuery.refetch();
  };

  return (
    <CommonPageLayout
      error={catalogByIdQuery.isError ? 'Catalog error' : undefined}
      headingProps={{
        buttons: [
          <>
            <TableActionButtonStyled
              size="small"
              icon={<ReloadOutlined />}
              onClick={handleReload}
              style={{ cursor: 'pointer' }}
              title="Reload data"
            />
            {catalogByIdQuery.data?.status === 'Completed' && (
              <Button
                size="middle"
                type="default"
                icon={<DownloadOutlined />}
                onClick={() => onExportClick('download')}
              >
                Download
              </Button>
            )}
            <Button size="middle" type="default" icon={<BookOutlined />} onClick={() => onPriceCatalogClick()}>
              Price Catalog
            </Button>
            <Button
              size="middle"
              type="primary"
              icon={<ImportOutlined />}
              onClick={() => setUploadCatalogMode('Catalog DataSet')}
            >
              Import
            </Button>
            <Button
              key="addQuoteFromOpportunity"
              size="middle"
              type="default"
              icon={<ExportOutlined />}
              onClick={() => onExportClick('catalog')}
            >
              Export
            </Button>
          </>
        ],
        title: catalogByIdQuery.data?.name,
        onBack: () => router.push('/dashboard/catalog'),
        breadcrumb: [
          { title: 'Price Book', href: '/dashboard/catalog' },
          { title: `${catalogByIdQuery.data?.name ?? 'Organization'}` }
        ]
      }}
      modals={[
        <PriceBookModal
          key="catalog-modal"
          modalState={
            modalState && modalState.entity == 'catalog' && modalState.mode !== Mode.Delete
              ? { mode: modalState.mode, data: modalState.data }
              : undefined
          }
          onClose={handleCloseModal}
          onRefetch={handleRefetch}
        />,
        <>
          {modalState && modalState?.entity == 'bundle' && ![Mode.Delete, Mode.Clone].includes(modalState.mode) && (
            <CustomerBundleStepsModal
              key="customer-bundle-modal"
              catalog={catalogByIdQuery.data}
              open={[Mode.Create, Mode.Edit].includes(modalState.mode)}
              editState={{
                mode: modalState.mode,
                data: modalState.data ? { ...modalState.data, id: modalState.data.product.id } : undefined
              }}
              accountId={catalogByIdQuery.data?.accountId}
              onCancel={handleCloseModal}
              onRefetch={handleRefetchCustomerBundle}
            />
          )}
        </>,
        <>
          {modalState && modalState?.entity == 'bundle' && [Mode.Clone].includes(modalState.mode) && (
            <ModalForm
              form={cloneForm}
              width={500}
              open={true}
              title={`Clone ${modalState.data.name}`}
              fields={getCustomerBundleMetadata({
                codeOptions: map(allProductCodesQuery.data, (each) => ({ key: each, value: each })),
                catalogOptions,
                currentStatus
              })
                .filter((f) => ['productName', 'productCode', 'status', 'catalogId'].includes(f.name as string))
                .map((f) => ({ ...f, span: 24, rules: undefined }))}
              submitting={cloningCFE || loadingOrgCatalog}
              onSubmit={handleCloneSubmit}
              onCancel={handleCloseModal}
            />
          )}
        </>,
        <>
          {displayPriceCatalogModal && (
            <ModalForm
              form={priceCatalogForm}
              width={500}
              open={true}
              title="Price Catalog"
              fields={getPriceBookCatalogMetadata({
                priceProfileOptions: filter(allProfilesQuery.data, (e) => e.type === 'price')
              })}
              submitting={cloningCFE || loadingOrgCatalog}
              onSubmit={handlePriceCatalogSubmit}
              onCancel={() => setDisplayPriceCatalogModal(false)}
            />
          )}
        </>,
        <>
          {modalState && [Mode.Delete].includes(modalState.mode) && (
            <ModalConfirm
              key="catalog-modal-confirm"
              loading={deletingCatalog}
              type={modalState?.mode || 'N/A'}
              open={!!modalState && [Mode.Clone, Mode.Delete].includes(modalState.mode)}
              name={modalState?.data.name}
              entity={startCase(modalState?.entity)}
              onCancel={handleCloseModal}
              onConfirm={handleConfirm}
            />
          )}
        </>,
        <>
          {uploadCatalogMode && (
            <Modal width="90%" open title={' '} onCancel={onCloseImportModal} footer={null}>
              <ImportTable
                accountId={catalogByIdQuery.data?.accountId}
                catalogId={catalogId}
                referenceId={catalogId}
                layoutType={uploadCatalogMode}
                onBack={onCloseImportModal}
                source="catalog-detail"
              />
            </Modal>
          )}
        </>,
        <>
          {openWaterfall &&
            openWaterfall?.priceListItem?.productType?.toLowerCase() === ProductType.Standalone.toLowerCase() &&
            catalogByIdQuery.data && (
              <StandaloneWaterfall
                data={openWaterfall}
                catalog={catalogByIdQuery.data}
                onClose={() => setOpenWaterfall(undefined)}
              />
            )}
          {openWaterfall &&
            openWaterfall?.priceListItem?.productType?.toLowerCase() === ProductType.CustomerBundle.toLowerCase() &&
            catalogByIdQuery.data && (
              <CFEWaterfall
                data={openWaterfall}
                catalog={catalogByIdQuery.data}
                onClose={() => setOpenWaterfall(undefined)}
              />
            )}
        </>
      ]}
    >
      <ScrollSpy
        sections={['Information', 'Account', 'Bundles']}
        titles={[
          <Flex gap={0} key="">
            <Title>Information</Title>
            <Space style={{ gap: '0px' }}>
              <Button
                icon={<EditOutlined className="text-blue-600" />}
                type="text"
                onClick={(e) => {
                  e.stopPropagation();
                  setModalState({ mode: Mode.Edit, data: catalogByIdQuery.data, entity: 'catalog' });
                }}
              />
              <Button
                icon={<DeleteOutlined className="text-red-600" />}
                type="text"
                onClick={(e) => {
                  e.stopPropagation();
                  setModalState({ mode: Mode.Delete, data: catalogByIdQuery.data, entity: 'catalog' });
                }}
              />
            </Space>
          </Flex>,
          'Account',
          'Bundles'
        ]}
      >
        {[
          <DetailRenderer
            key="detail-renderer"
            items={getCatalogMetadata({})}
            numCols={3}
            objectDetail={catalogByIdQuery.data}
            selectionMap={selectOptionsQuery.data}
          />,
          <>
            <div style={{ height: '350px' }} className="pb-3">
              {allAccountsByCatIdQuery.isError && (
                <ErrorResult error={allAccountsByCatIdQuery.error} errorMessage="Error while fetching Accounts data!" />
              )}
              {allAccountsByCatIdQuery.isSuccess && (
                <Table
                  loading={allAccountsByCatIdQuery.isFetching}
                  table={{
                    rowData: allAccountsByCatIdQuery.data || [],
                    columnDefs: mapTableColumns({
                      fields: getAccountMetadata({})
                    })
                  }}
                />
              )}
            </div>
          </>,
          <div key="catalog-products-table" className="h-[500px] [&_.ag-cell-wrapper]:pl-0 [&_.ag-cell-wrapper]:ml-0">
            <CommonProductTable
              key={catalogId}
              hideFilter
              hideDefaultTableActions
              products={formatQuoteAddProductsStepRowData(
                rowData,
                bundleLayout == MainCustomerCatalogLayoutType.Table ? 'table' : 'list'
              )}
              metadata={bundleMetadata}
              loading={catalogByIdQuery.isFetching || loadingCatalogFilters || exportingCatalogWaterfall}
              additionalFilterSections={['category']}
              rowActions={{
                onView: (data) => router.replace(`/dashboard/setup/product/${data?.id}`),
                onEdit: (data) => onEdit(data),
                onDelete: (data) => setModalState({ mode: Mode.Delete, data, entity: 'bundle' }),
                customs: (data: any) => [
                  {
                    hide: params?.data?.tree.length > 1,
                    tooltipProps: { title: 'Clone' },
                    buttonProps: {
                      icon: <CopyOutlined />,
                      onClick: () => onCloneClick(data)
                    }
                  },
                  {
                    tooltipProps: { title: 'Waterfall' },
                    buttonProps: {
                      icon: <BarChartOutlined />,
                      onClick: () => setOpenWaterfall(data)
                    }
                  }
                ]
              }}
              defaultColDef={{
                cellStyle: (params) => {
                  const { level } = params.node;
                  const indent = 24;
                  const groupCol = params.column.getColId() === 'ag-Grid-AutoColumn';
                  if (groupCol) {
                    return {
                      paddingLeft: level * indent + 'px'
                    };
                  }
                }
              }}
              hideActions={(params: any) => (params?.data?.tree?.length > 1 ? ['onEdit', 'onDelete'] : [])}
              tableActionsProps={{
                objectName: EntityNames.Catalog.catalogProducts,
                onFilter: setFilterOptions,
                onReload: handleRefetchCustomerBundle,
                hiddenDropdown: true,
                onSearchValueChange: (val) => setFilterOptions((prev: any) => ({ ...prev, productName: val || '' })),
                leftActions: (
                  <Tabs
                    className="w-[436px] [&_.ant-tabs-nav]:m-0"
                    size="small"
                    onChange={(key) => setBundleLayout(key as MainCustomerCatalogLayoutType)}
                    items={Object.keys(MainCustomerCatalogLayoutType).map((layout) => ({
                      id: layout,
                      key: layout,
                      label: layout,
                      icon: layoutIcons[layout]
                    }))}
                    activeKey={bundleLayout}
                  />
                ),
                rightActions: [
                  <TableActionButtonStyled
                    key="add-catalog-product-button"
                    type="primary"
                    size="small"
                    style={{ width: 'unset !important' }}
                    icon={<PlusOutlined />}
                    onClick={() => setModalState({ mode: Mode.Create, entity: 'bundle' })}
                  >
                    Add
                  </TableActionButtonStyled>
                ]
              }}
              paginationProps={{
                total: totalElements,
                size: 'small',
                current: filterOptions.page + 1,
                defaultPageSize: filterOptions.size,
                onChange: handlePaginationChange
              }}
              onGridReady={(e) => (gridApiRef.current = e.api)}
              treeDataFieldName="tree"
              autoGroupColumnDef={{
                headerName: 'Name',
                field: 'name',
                cellRendererParams: {
                  // suppressCount: true -- this attribute cause disable NameComponent
                }
              }}
              onRowGroupOpened={handleGroupOpened}
            />
          </div>
        ]}
      </ScrollSpy>

      <div className="fixed right-12 bottom-9">
        <Minibag onGotoBag={() => router.push('/dashboard/catalog/bag')} />
      </div>
    </CommonPageLayout>
  );
};

export default CustomerCatalog;
