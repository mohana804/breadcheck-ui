import React, { useCallback, useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Tabs } from 'antd';
import { filter, find, isEmpty, map, some } from 'lodash';

import { getCustomerBundleMetadata } from '@/components/common/metadata/cpq/quote/customerBundleMetadata';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import { TableActionButtonStyled } from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllCrmObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetCatalogObjectApiQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { crm_types } from '@/types/api';
import { ICatalog, ILineItem } from '@/types/catalog';
import { IQuote } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';
import { IOptionGroup, IPriceListItem } from '@/types/setup';
import { IGroupAssociations } from '@/types/setup/group';
import { IProduct, ProductType } from '@/types/setup/product';

import StepsContainer from '../steps/customerBundle/StepsContainer';

export type EditedBundle = {
  catalog?: ICatalog;
  lineItems?: ILineItem[];
  optionGroup?: IOptionGroup;
  priceListItem?: IPriceListItem;
  product?: IProduct;
  options?: {
    product: IProduct;
    priceListItem: IPriceListItem;
    options: { product: IProduct; priceListItem: IPriceListItem }[];
  }[];
  accountId?: string;
  accountName?: string;
  optionGroupName?: string;
  categoryId?: string;
  groupAssociations?: IGroupAssociations;
};

type Props = {
  open: boolean;
  editState?: { mode: Mode; data?: any };
  quote?: IQuote;
  accountId?: string;
  catalog?: ICatalog;
  onCancel: () => any;
  onRefetch?: () => any;
};

const CustomerBundleModal: React.FC<Props> = (props) => {
  const { open, quote, editState, accountId, catalog, onCancel, onRefetch } = props;
  const { bagData, deleteBagItems } = useCatalog();

  const [mode, setMode] = useState<Mode>();
  const [titles, setTitles] = useState(['CFE']);

  const [rowData, setRowData] = useState<{ priceListItem: any; product: IProduct }[]>();
  const [filteredProducts, setFilteredProducts] = useState<IProduct[]>([]);
  const [editedBundle, setEditedBundle] = useState<EditedBundle>();
  const [deletedCB, setDeletedCB] = useState<any>();
  const [searchText, setSearchText] = useState('');
  const [catalogId, setCatalogId] = useState<string>();
  const [pagination, setPagination] = useState<{ page: number; size: number }>({ page: 0, size: 20 });
  const [defaultFilterValue, setDefaultFilterValue] = useState({});

  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allPLIsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.priceListItem });
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const allKvTagsQuery = useGetAllKvTagsQuery({});

  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery({
    pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${quote?.accountId || accountId || editedBundle?.accountId}`
  });
  const catalogByIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.catalog}/${catalogId}` },
    { skip: !catalogId }
  );
  const allProductsByCatalogIdQuery = useGetCatalogObjectApiQuery(
    {
      pathName: `${ApiPathNames.Catalog.catalog_products_lines}?catalogId=${catalogId}&page=${pagination.page}&size=${pagination.size}`
    },
    { skip: !catalogId }
  );
  const [deletePLI, { isLoading: deletingPLI }] = useDeleteSetupObjectByIdsMutation();
  const [filterCatalog, { isLoading: loadingCatalogFilters }] = usePostSetupObjectMutation();
  const [deleteProduct, { isLoading: deletingProduct }] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    if (catalog) setCatalogId(catalog.id);
    else if (!isEmpty(allCategoriesByAccountIdQuery.data)) {
      setCatalogId(allCategoriesByAccountIdQuery.data?.[0]?.catalogId);
    }
  }, [allCategoriesByAccountIdQuery, catalog]);

  useEffect(() => {
    if (editState && editState.mode !== Mode.Delete && rowData) {
      setMode(editState.mode);
      setEditedBundle({ catalog });
      if (editState.data) {
        if (editState.mode == Mode.Edit) handleEditCustomerBundle(editState.data.id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editState, rowData, catalog]);

  useEffect(() => {
    const accountName = find(allAccountsQuery.data?.data, (acc) => acc.id === accountId)?.name;
    if (mode && mode !== Mode.Delete)
      setTitles([
        accountName,
        'CFE',
        mode == Mode.Create ? 'Create' : `Edit ${editedBundle?.priceListItem?.productName}`
      ]);
    else setTitles([accountName, 'CFE']);
  }, [accountId, allAccountsQuery, editedBundle, mode]);

  const processRowData = useCallback(
    (customerBundles: any[]) => {
      const formatRowData = map(customerBundles, (cb) => ({
        priceListItem: find(
          allPLIsQuery.data,
          (pli) =>
            pli.productId == cb.productId && pli.productType.toLowerCase() == ProductType.CustomerBundle.toLowerCase()
        ),
        product: { ...find(allProductsQuery.data, (prod) => prod.id == cb.productId) }
      }));
      // console.log({ customerBundles, formatRowData });
      const allProducts = map(formatRowData, (row) => row.product);
      setFilteredProducts(allProducts);
      // const filtered = formatRowData.filter((row) => row.priceListItem?.accountId === accountId);
      // console.log({ filtered });
      setRowData(formatRowData);
    },
    [allPLIsQuery, allProductsQuery]
  );

  useEffect(() => {
    if (allProductsByCatalogIdQuery.data?.content && open) {
      const customerBundles = allProductsByCatalogIdQuery.data?.content;
      processRowData(customerBundles);
    }
  }, [allProductsByCatalogIdQuery, processRowData, open, accountId]);

  const handleEditCustomerBundle = (id: string) => {
    const foundBundle = find(rowData, (item) => item.product.id === id);
    if (foundBundle) {
      setEditedBundle({
        catalog: catalog || catalogByIdQuery.data,
        product: foundBundle?.product,
        accountId: quote?.accountId || accountId,
        priceListItem: foundBundle?.priceListItem,
        lineItems: filter(
          bagData?.lineItems,
          (item) => item.parentProductId === foundBundle?.product.id || item.productId === foundBundle?.product.id
        )
      });
      setMode(Mode.Edit);
    } else {
      dispatchResponseMessage({
        response: '',
        entity: 'CFE',
        messageType: 'warning',
        name: '',
        warningMessage: <>Bundle not found!!!</>
      });
    }
  };

  const handleClickDeleteCustomerBundle = (id: string) => {
    const foundBundle = find(rowData, (prod) => prod.priceListItem?.productId === id);
    setDeletedCB(foundBundle);
    setMode(Mode.Delete);
  };

  const handleConfirmDeleteCustomerBundle = async () => {
    const payload = deletedCB.lineItem ? [deletedCB.lineItem.productId] : [deletedCB.product.id];
    await deleteProduct({
      payload,
      pathName: ApiPathNames.Setup.products,
      getAllPathName: ApiPathNames.Setup.products
    });
    await deleteBagItems([
      deletedCB.lineItem,
      ...filter(
        bagData?.lineItems,
        (item) => item.parentProductId === deletedCB.product.id || item.productId === deletedCB.product.id
      )
    ]);
    const response = await deletePLI({
      payload: [deletedCB?.priceListItem?.id],
      pathName: ApiPathNames.Setup.priceListItemByIds
    });
    dispatchResponseMessage({ response, entity: 'CFE', type: 'delete' });
    setMode(undefined);
    handleRefetch();
  };

  const handleCancel = () => {
    handleRefetch();
    onRefetch?.();
    allPLIsQuery.refetch();
    allProductsQuery.refetch();
    setMode(undefined);
    setEditedBundle(undefined);
    if (editState) onCancel();
  };

  const handleViewProduct = (id: string) => {
    window.open(RouteNames.Setup.product + `/${id}`);
  };

  const handleRefetch = () => {
    allProductsQuery.refetch();
    allProductsByCatalogIdQuery.refetch();
    allCategoriesByAccountIdQuery.refetch();
  };

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handleFilter = async (values: any) => {
    setDefaultFilterValue(values);
    const payload = Object.fromEntries(
      Object.entries({ ...values, catalogId: catalogId == 'organization' ? null : catalogId }).filter(
        // eslint-disable-next-line no-unused-vars
        ([_, value]) => !!value
      )
    );
    if (values.kvTags) {
      const kvTagOptions = allKvTagsQuery.data?.content;
      const customKeyName = kvTagOptions.find((op: any) => op.id === values.kvTags).name;
      payload.kvTags = customKeyName;
    }

    let allBundleProductLines = allProductsByCatalogIdQuery.data?.content;
    if (!isEmpty(payload)) {
      const response: any = await filterCatalog({
        pathName: ApiPathNames.Catalog.catalog_products_filter,
        payload
      });
      allBundleProductLines = response.data?.content;
    }
    processRowData(allBundleProductLines);
  };

  return (
    <Modal
      open={open}
      onCancel={() => {
        onCancel();
        handleCancel();
      }}
      title={generateModalTitle(titles)}
      footer={null}
      width="85%"
    >
      <ModalConfirm
        entity="CFE"
        open={mode == Mode.Delete}
        type="Delete"
        name={deletedCB?.lineItem?.productName}
        onCancel={() => setMode(undefined)}
        onConfirm={handleConfirmDeleteCustomerBundle}
        loading={deletingProduct || deletingPLI}
      />
      <div style={{ height: !mode ? 'calc(100vh - 190px)' : undefined }}>
        {(!mode || mode == Mode.Delete) && (
          <Table
            loading={
              allProductsByCatalogIdQuery.isFetching ||
              allCategoriesByAccountIdQuery.isFetching ||
              allPLIsQuery.isFetching ||
              allProductsQuery.isFetching ||
              loadingCatalogFilters
            }
            table={{
              rowData: (rowData || [])
                .filter(
                  (row) =>
                    some(filteredProducts, (filteredRow) => filteredRow.id == row.product.id) &&
                    row.priceListItem?.productName?.toLowerCase().includes(searchText.toLowerCase())
                )
                .map((prod: any) => ({
                  ...prod.priceListItem,
                  id: prod.product.id
                })),
              columnDefs: mapTableColumns({
                fields: getCustomerBundleMetadata({}),
                onEdit: handleEditCustomerBundle,
                onView: handleViewProduct,
                onDelete: handleClickDeleteCustomerBundle
              })
            }}
            tableActionsProps={{
              objectName: EntityNames.Catalog.catalogProducts,
              onFilter: handleFilter,
              defaultFilterValue: defaultFilterValue,
              onReload: handleRefetch,
              hiddenDropdown: true,
              onSearchValueChange: setSearchText,
              leftActions: (
                <Tabs
                  className="w-[436px] [&_.ant-tabs-nav]:m-0"
                  size="small"
                  activeKey={catalogId}
                  onChange={(key) => setCatalogId(key)}
                  items={[
                    ...map(allCategoriesByAccountIdQuery.data, (e) => ({ key: e.catalogId, label: e.catalogName }))
                  ].map((e) => ({
                    id: e.key,
                    key: e.key,
                    label: e.label
                  }))}
                />
              ),
              rightActions: [
                <TableActionButtonStyled
                  key="add-cfe-button"
                  type="primary"
                  size="small"
                  style={{ width: 'unset !important' }}
                  icon={<PlusOutlined />}
                  onClick={() => setMode(Mode.Create)}
                >
                  Add
                </TableActionButtonStyled>
              ]
            }}
            pagination={{
              size: 'small',
              defaultPageSize: 10,
              current: pagination.page + 1,
              onChange: handlePaginationChange
            }}
          />
        )}

        {mode && [Mode.Create, Mode.Edit].includes(mode) && (
          <StepsContainer
            mode={mode}
            quote={quote}
            accountId={accountId}
            editedBundle={editedBundle}
            setEditedBundle={setEditedBundle}
            onCancel={handleCancel}
          />
        )}
      </div>
    </Modal>
  );
};

export default CustomerBundleModal;
