import React, { useEffect, useRef, useState } from 'react';

import { GoldOutlined } from '@ant-design/icons';
import { GridApi, RowGroupOpenedEvent } from 'ag-grid-community';
import { Button, Tabs, Tooltip } from 'antd';
import { find, isEmpty, map, omit } from 'lodash';

import { formatQuoteAddProductsStepRowData } from '@/components/cpq/quote/modal/helper';
import { QuoteAddProductsStepRowData } from '@/components/cpq/quote/modal/QuoteFormModal';
import CommonProductTable from '@/components/setup/product/CommonProductTable';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useGetCatalogObjectApiQuery,
  useGetPriceListItemsByProductIdsQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import setupAPI from '@/redux/actions/setupAPI';
import { ICatalog } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { IQuote } from '@/types/cpq/quote';
import { ProductModelType } from '@/types/setup';

type Props = {
  accountId?: string;
  quote?: IQuote;
  rowData: QuoteAddProductsStepRowData[];
  catalogMetadata: IMetadata[];
  // eslint-disable-next-line no-unused-vars
  setOpenModal: (modal: 'customer-bundle' | 'bom') => void;
};

const CatalogCFETable: React.FC<Props> = ({ accountId, catalogMetadata, quote, rowData, setOpenModal }) => {
  const dispatch = useAppDispatch();

  const gridApiRef = useRef<GridApi | null>(null);

  const [catalogId, setCatalogId] = useState<string>('');
  const [filterOptions, setFilterOptions] = useState<any>({ page: 0, size: 20 });
  const [totalElements, setTotalElements] = useState(0);
  const [productLines, setProductLines] = useState<any[]>([]);
  const [masterPriceBookDetail, setMasterPriceBookDetail] = useState<ICatalog>();

  const allPLIsQuery = useGetPriceListItemsByProductIdsQuery(
    { model: ProductModelType.Subscription, productIds: productLines.map((p) => p.productId) },
    { skip: isEmpty(productLines) }
  );
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    {
      pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${accountId}`
    },
    { skip: accountId === 'organization' }
  );

  const [filterCatalog, { isLoading: loadingCatalogFilters }] = usePostSetupObjectMutation();

  useEffect(() => {
    (async () => {
      if (allKvTagsQuery.data) {
        const accountMasterPBResp: any = await filterCatalog({
          pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=1`,
          payload: { accountId, masterPriceBook: true }
        });
        setMasterPriceBookDetail(accountMasterPBResp.data?.content?.[0]);

        const orgPriceBookResponse: any = await filterCatalog({
          pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=1`,
          payload: { name: 'Organization' }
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

  return (
    <div style={{ height: 'calc(100% - 28px)' }}>
      <div className="h-full [&_.ag-cell-wrapper]:pl-0 [&_.ag-cell-wrapper]:ml-0">
        <CommonProductTable
          key={catalogId}
          products={formatQuoteAddProductsStepRowData(rowData, catalogId == 'organization' ? 'table' : 'list')}
          metadata={catalogMetadata}
          loading={allPLIsQuery.isFetching || loadingCatalogFilters}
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
                      const isMasterPriceBook = masterPriceBookDetail?.id === e.key;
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
    </div>
  );
};

export default CatalogCFETable;
