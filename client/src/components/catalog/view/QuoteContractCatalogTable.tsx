import React, { useEffect, useRef, useState } from 'react';

import { GoldOutlined, PlusOutlined } from '@ant-design/icons';
import { GridApi, RowGroupOpenedEvent } from 'ag-grid-community';
import { Button, Flex, message, Tabs, Tooltip } from 'antd';
import { debounce, filter, find, isEmpty, map, omit } from 'lodash';

import { catalogLayoutIcons } from '@/app/dashboard/catalogv2/helper';
import Loading from '@/components/common/loading/Loading';
import BoMModal from '@/components/cpq/quote/modal/BoMModal';
import { formatQuoteAddProductsStepRowData } from '@/components/cpq/quote/modal/helper';
import { QuoteAddProductsStepRowData } from '@/components/cpq/quote/modal/QuoteFormModal';
import { SearchBox } from '@/components/custom/Input';
import CommonProductTable from '@/components/setup/product/CommonProductTable';
import { AgentXFlowModal } from '@/components/setup/productv2/agentX/AgentXFlowModal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetCatalogObjectApiQuery,
  useGetCrmObjectQuery,
  useGetMetabenchApiQuery,
  useGetPriceListItemsByProductIdsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import setupAPI from '@/redux/actions/setupAPI';
import { CatalogLayoutType } from '@/types/catalog';
import { IContract } from '@/types/clm';
import { IMetadata } from '@/types/common';
import { IQuote } from '@/types/cpq/quote';
import { ProductModelType, ProductType } from '@/types/setup';

import {
  getCatalogListViewTableColumns,
  getCatalogTableColumns,
  processCatalogProductsRowData,
  splitCatalogProducts
} from '../helper';
import CatalogProductsList from './CatalogProductsList';
import Minibag from '../minibag/Minibag';

type Props = {
  quote?: IQuote;
  contract?: IContract;
  onGotoBag: () => any;
};

const QuoteContractCatalogTable: React.FC<Props> = ({ quote, contract, onGotoBag }) => {
  const dispatch = useAppDispatch();
  const { bagData, addingToBag, refetchBagData, setConfigedLineItem, setConfigedProduct, addProdsToBag } = useCatalog();

  const gridApiRef = useRef<GridApi | null>(null);
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const [rowData, setRowData] = useState<QuoteAddProductsStepRowData[]>([]);
  const [openModal, setOpenModal] = useState<'customer-bundle' | 'bom' | 'agentX'>();
  const [accountId, setAccountId] = useState<string>('organization');
  const [catalogId, setCatalogId] = useState<string>('');
  // eslint-disable-next-line no-unused-vars
  const [addingBundle, setAddingBundle] = useState(false);
  const [catalogMetadata, setCatalogMetadata] = useState<IMetadata[]>([]);
  const [filterOptions, setFilterOptions] = useState<any>({ page: 0, size: 20 });
  const [totalElements, setTotalElements] = useState(0);
  const [productLines, setProductLines] = useState<any[]>([]);
  const [layoutType, setLayoutType] = useState<CatalogLayoutType>(CatalogLayoutType.Grid);
  const [searchValue, setSearchValue] = useState<string>('');
  const [displayCatalogTabs, setDisplayCatalogTabs] = useState<boolean>(false);
  // eslint-disable-next-line no-unused-vars
  const [allCatalogs, setAllCatalogs] = useState<any[]>([]);

  const debounceSearchText = debounce((value) => setSearchValue(value), 500);

  const allPLIsQuery = useGetPriceListItemsByProductIdsQuery(
    { model: ProductModelType.Subscription, productIds: productLines.map((p) => p.productId) },
    { skip: isEmpty(productLines) }
  );
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allProductsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.products });
  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    {
      pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${accountId}`
    },
    { skip: accountId === 'organization' }
  );
  const orgCatalogsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Catalog.catalog_org });

  const accountsQuery = useGetCrmObjectQuery({
    pathName: `${ApiPathNames.Crm.account_hierarchy_by_parentId}?accountId=${quote?.accountId || contract?.accountId}`
  });
  const [filterCatalog, { isLoading: loadingCatalogFilters }] = usePostSetupObjectMutation();
  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=quote-catalog`
  });

  useEffect(() => {
    if (orgCatalogsQuery.isSuccess && accountsQuery.isSuccess) {
      const catalogList = map(orgCatalogsQuery.data, (catalog) => ({
        id: catalog.id,
        key: catalog.name,
        label: catalog.name
      }));
      const accountCatalogs = map(accountsQuery.data, (e) => ({ id: e.id, key: e.id, label: e.name }));
      setAllCatalogs([...catalogList, ...accountCatalogs]);
    }
  }, [accountsQuery, orgCatalogsQuery]);

  useEffect(() => {
    if (objectSettingsQuery.isSuccess) {
      const display =
        filter(objectSettingsQuery.data?.[0]?.listFields, (f) => f.name === 'allowAccountCatalog')?.length > 0;
      setDisplayCatalogTabs(display);
    }
  }, [objectSettingsQuery]);

  useEffect(() => {
    if (allCategoriesByAccountIdQuery.isSuccess) {
      if (allCategoriesByAccountIdQuery.data?.length > 0) {
        setCatalogId(allCategoriesByAccountIdQuery.data?.[0]?.catalogId);
      } else {
        setCatalogId('');
      }
    }
  }, [allCategoriesByAccountIdQuery]);

  useEffect(() => {
    if (allPLIsQuery.data && bagData) {
      const allProducts = processCatalogProductsRowData(
        productLines,
        allProductsQuery.data || [],
        allPLIsQuery.data || [],
        bagData?.bagItems || []
      );

      // console.log({ allProducts });
      setRowData(allProducts);
    }
  }, [allPLIsQuery, bagData, productLines, allProductsQuery]);

  useEffect(() => {
    (async () => {
      if (allKvTagsQuery.data) {
        const orgPriceBookResponse: any = await filterCatalog({
          pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=1`,
          payload: { name: 'Organization', masterPriceBook: true }
        });
        const orgCatalog = orgPriceBookResponse.data?.content?.[0];
        // console.log({orgCatalog});

        const payload = Object.fromEntries(
          Object.entries({
            ...omit(filterOptions, 'page', 'size'),
            catalogId: catalogId == '' || catalogId == 'organization' ? orgCatalog?.id : catalogId
          }).filter(
            // eslint-disable-next-line no-unused-vars
            ([_, value]) => !!value
          )
        );
        if (filterOptions.kvTags) {
          const kvTagOptions = allKvTagsQuery.data?.content;
          const customKeyName = kvTagOptions.find((op: any) => op.id === filterOptions.kvTags).name;
          payload.kvTags = customKeyName;
        }
        // console.log({payload});

        const response: any = await filterCatalog({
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
  }, [filterOptions, catalogId, allKvTagsQuery]);

  useEffect(() => {
    let metadata: IMetadata[] = [];
    if (catalogId == 'organization' || catalogId == '') {
      metadata = getCatalogTableColumns({
        onAddToBag: handleAddToBag,
        onQuickAddBundle: handleQuickAddBundle,
        noAction: !bagData,
        fromQuote: true
      })
        .filter((f: any) => !['name', 'model', 'category'].includes(f.name))
        .map((f: any) => ({ ...f, checkbox: false }));
    } else {
      metadata = getCatalogListViewTableColumns({
        onAddToBag: handleAddToBag,
        onQuickAddBundle: handleQuickAddBundle,
        noAction: !bagData
      });
    }
    setCatalogMetadata(metadata);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bagData, catalogId]);

  const isValidCFEToAddToBag = ({ type, validityDate }: { type: string; validityDate: number }) => {
    if (ProductType.CustomerBundle === type && Date.now() > validityDate) {
      message.error('CFE validity date expired.');
      return false;
    }
    return true;
  };

  const handleAddToBag = async (row: QuoteAddProductsStepRowData) => {
    console.log(row.priceListItem.productType);
    const productData = { product: row.product, priceListItem: row.priceListItem };
    if (row.priceListItem.productType.toLowerCase() === ProductType.Standalone.toLowerCase()) {
      const lineItems = await addProdsToBag([productData]);
      if (lineItems && row.product.hasattributes) setConfigedLineItem(lineItems[0]);
    } else {
      const isValid = isValidCFEToAddToBag({
        type: row.priceListItem.productType,
        validityDate: row.product.validityDate as number
      });
      if (isValid) {
        if (row.bagLineItem) setConfigedLineItem(row.bagLineItem);
        else if (row.priceListItem.productType === ProductType.Standalone.toLowerCase()) addProdsToBag([productData]);
        else if (
          [ProductType.Bundle.toLowerCase(), ProductType.CustomerBundle.toLowerCase()].includes(
            row.priceListItem.productType.toLowerCase()
          )
        )
          setConfigedProduct(productData);
        else {
          console.log(row);
          dispatchResponseMessage({
            response: '',
            entity: quote ? 'Quote' : 'Contract',
            messageType: 'warning',
            name: '',
            warningMessage: <>Check added product in handleAddToBag</>
          });
        }
      }
    }
  };

  const handleQuickAddBundle = async (row: QuoteAddProductsStepRowData) => {
    console.log({ row });
    const isValid = isValidCFEToAddToBag({
      type: row.priceListItem.productType,
      validityDate: row.product.validityDate as number
    });
    if (isValid) {
      if (row.bagLineItem) setConfigedLineItem(row.bagLineItem);
      else {
        setAddingBundle(true);
        const parentBundle = { product: row.product, priceListItem: row.priceListItem };
        const addedProds: any[] = [{ ...parentBundle }];

        const response = await handleFetchCFEOptions(row.productLine?.productId, () => {
          // message.error(`Fetch ${row.product.name}'s options failed!!!`);
        });

        if (response) {
          const { groupAssociations } = response;
          const optionsIds = map(groupAssociations.optionGroups[0]?.options, (op) => op.id);
          const pathName =
            parentBundle?.priceListItem?.productType?.toLowerCase() === 'bundle'
              ? ApiPathNames.Setup.priceListItem_by_productIds
              : `${ApiPathNames.Setup.priceListItem_by_productIds}?parentId=${parentBundle.product.id}`;
          const pliByProdsRes: any = await dispatch(
            setupAPI.endpoints.postSetupObject.initiate({
              pathName,
              payload: optionsIds
            })
          );
          addedProds.push(
            ...map(groupAssociations.optionGroups[0]?.options, (option) => {
              const productData = find(allProductsQuery.data, (p) => p.id == option.id);
              const priceListItem = find(pliByProdsRes.data, (pli) => pli.productId === option.id);
              const optionData = {
                product: {
                  ...productData,
                  parentProductId: parentBundle.product.id,
                  mainParentId: parentBundle.product.id,
                  quantity: priceListItem?.defaultQuantity
                },
                priceListItem
              };
              return optionData;
            })
          );
        }
        console.log({ addedProds });
        if (!isEmpty(addedProds)) await addProdsToBag(addedProds);
        setAddingBundle(false);
      }
    }
  };

  const handleCloseModal = () => {
    setOpenModal(undefined);
    refetchBagData();
    allPLIsQuery.refetch();
    allProductsQuery.refetch();
    // refetchProducts();
  };

  const handlePaginationChange = (page: number, size: number) => {
    setFilterOptions((prev: any) => ({ ...prev, page: page - 1, size }));
  };

  const handleFetchCFEOptions = async (bundleId: string, onError?: () => any) => {
    const productTemplate: any = await dispatch(
      setupAPI.endpoints.getSetupObject.initiate(
        { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${bundleId}` },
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
        // console.log(OGTemplate.data);
        if (OGTemplate.data) {
          return {
            productTemplate: productTemplate.data,
            optionGroupTemplate: OGTemplate.data,
            groupAssociations: groupAssociations.data
          };
        }
      } else {
        onError?.();
      }
    } else {
      onError?.();
    }
  };

  const handleGroupOpened = async (event: RowGroupOpenedEvent) => {
    // console.log({ event });
    const { node, data, expanded } = event;
    const firstChild = node.childrenAfterGroup?.[0];
    const emptyRowData = {
      name: 'Empty',
      id: `Empty-parent-${data.id}`,
      loadingRow: false,
      tree: [data.id, `Empty-parent-${data.id}`]
    };

    if (expanded && firstChild?.data.loadingRow) {
      const response = await handleFetchCFEOptions(data.product.id, () => {
        firstChild?.setData(emptyRowData);
      });

      if (response) {
        const { optionGroupTemplate, groupAssociations } = response;
        const pliByProdsRes: any = await dispatch(
          setupAPI.endpoints.postSetupObject.initiate({
            pathName: `${ApiPathNames.Setup.priceListItem_by_productIds}?parentId=${data.product.id}`,
            payload: map(groupAssociations.optionGroups[0]?.options, (op) => op.id)
          })
        );
        event.api.applyTransaction({
          remove: [node.childrenAfterGroup?.[0].data],
          add: [
            {
              id: optionGroupTemplate.id,
              name: optionGroupTemplate.name,
              tree: [data.id, optionGroupTemplate.id]
            },
            ...map(groupAssociations.optionGroups[0]?.options, (option) => {
              const priceListItem = find(pliByProdsRes.data, (pli) => pli.productId === option.id);
              return {
                priceListItem,
                tree: [data.id, optionGroupTemplate.id, option.id],
                product: option,
                name: option.name,
                currencyIsoCode: priceListItem?.currencyIsoCode,
                quantity: priceListItem?.defaultQuantity
              };
            })
          ]
        });
      }
    }
  };

  const onAccountChange = (key: string) => {
    setAccountId(key);
    if (key === 'organization') {
      setCatalogId('');
    }
  };

  return (
    <div className={`size-full relative ${isEmpty(bagData?.bagItems) ? '' : 'pb-[52px]'}`}>
      {(addingToBag || addingBundle || loadingCatalogFilters) && <Loading />}
      {openModal == 'bom' && quote && (
        <BoMModal quoteId={quote.id} isMultiDimension={quote.isMultiDimension} onCancel={handleCloseModal} />
      )}

      {openModal == 'agentX' && <AgentXFlowModal onCancel={handleCloseModal} />}

      {displayCatalogTabs && accountsQuery.isSuccess && orgCatalogsQuery.isSuccess && (
        <Tabs
          className="w-[724px] [&_.ant-tabs-nav]:m-0"
          size="small"
          activeKey={accountId}
          onChange={(key) => onAccountChange(key)}
          // items={allCatalogs}
          items={[
            { key: 'organization', label: 'Organization' },
            // { key: quote?.accountId, label: quote?.accountName },
            //...map(allCategoriesByAccountIdQuery.data[0], (e) => ({ key: e.catalogId, label: e.catalogName })),
            ...map(accountsQuery.data, (e) => ({ key: e.id, label: e.name }))
          ].map((e) => ({
            id: e.key,
            key: e.key,
            label: e.label
          }))}
        />
      )}

      <div style={{ height: 'calc(100% - 28px)' }}>
        {catalogId === 'organization' || catalogId == '' ? (
          <>
            <Flex className="justify-between items-center mb-3">
              <Tabs
                className="w-[500px] [&_.ant-tabs-nav]:m-0"
                size="small"
                onChange={(key) => setLayoutType(key as CatalogLayoutType)}
                items={Object.keys(CatalogLayoutType).map((layout) => ({
                  id: layout,
                  key: layout,
                  label: layout,
                  icon: catalogLayoutIcons[layout]
                }))}
              />

              <Flex className="gap-2 items-center">
                {[CatalogLayoutType.AgentX].includes(layoutType) && (
                  <Button key="bom-button" icon={<PlusOutlined />} onClick={() => setOpenModal('agentX')}>
                    Add AgentX
                  </Button>
                )}
                <Button key="bom-button" icon={<GoldOutlined />} onClick={() => setOpenModal('bom')}>
                  BoM
                </Button>
                {[CatalogLayoutType.Grid, CatalogLayoutType.List].includes(layoutType) && (
                  <SearchBox
                    placeholder="Search..."
                    className="w-[200px]"
                    onChange={(e) => debounceSearchText(e.target.value)}
                  />
                )}
              </Flex>
            </Flex>
            <CatalogProductsList
              isModal={true}
              layout={layoutType}
              searchText={searchValue}
              productsByType={splitCatalogProducts(rowData)}
            />
          </>
        ) : (
          <div className="h-full [&_.ag-cell-wrapper]:pl-0 [&_.ag-cell-wrapper]:ml-0">
            <CommonProductTable
              key={catalogId}
              products={formatQuoteAddProductsStepRowData(rowData, catalogId == 'organization' ? 'table' : 'list')}
              metadata={catalogMetadata}
              loading={allPLIsQuery.isFetching || allProductsQuery.isFetching || loadingCatalogFilters}
              hideFilter
              hideDefaultRowActions
              hideDefaultTableActions
              treeDataFieldName="tree"
              getRowId={(params) => params.data.id}
              autoGroupColumnDef={{ headerName: 'Name', field: 'name' }}
              onRowGroupOpened={handleGroupOpened}
              onGridReady={(e) => (gridApiRef.current = e.api)}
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
              tableActionsProps={{
                hiddenDropdown: true,
                objectName: EntityNames.Catalog.catalogProducts,
                onFilter: setFilterOptions,
                onSearchValueChange: (val) => setFilterOptions((prev: any) => ({ ...prev, productName: val || '' })),
                leftActions: (
                  <>
                    {accountId !== 'organization' && (
                      <Tabs
                        className="w-[724px] [&_.ant-tabs-nav]:m-0"
                        size="small"
                        activeKey={catalogId}
                        onChange={(key) => setCatalogId(key)}
                        items={[
                          ...map(allCategoriesByAccountIdQuery.data, (e) => ({
                            key: e.catalogId,
                            label: e.catalogName
                          }))
                        ].map((e) => {
                          // const isMasterPriceBook = masterPriceBookDetail?.id === e.key;
                          const isMasterPriceBook = false;
                          return {
                            id: e.key,
                            key: e.key,
                            label: (
                              <Tooltip title={isMasterPriceBook ? 'Default Price Book' : ''}>
                                {isMasterPriceBook ? (
                                  <Button
                                    type="text"
                                    className="size-[20px] rounded-full p-[1px] bg-primary-light text-white mr-1"
                                  >
                                    D
                                  </Button>
                                ) : null}
                                {e.label}
                              </Tooltip>
                            )
                          };
                        })}
                        style={{ marginTop: 10 }}
                      />
                    )}
                  </>
                ),
                rightActions: !quote
                  ? []
                  : [
                      <Button key="bom-button" icon={<GoldOutlined />} onClick={() => setOpenModal('bom')}>
                        BoM
                      </Button>
                    ]
              }}
              paginationProps={{
                total: totalElements,
                size: 'small',
                current: filterOptions.page + 1,
                defaultPageSize: filterOptions.size,
                onChange: handlePaginationChange
              }}
            />
          </div>
        )}
      </div>
      <div className="absolute right-0 bottom-0">
        <Minibag size="small" onGotoBag={onGotoBag} />
      </div>
    </div>
  );
};

export default QuoteContractCatalogTable;
