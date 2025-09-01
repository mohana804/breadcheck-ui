import React, { useEffect, useState } from 'react';

import { filter, find, isEmpty } from 'lodash';

import ErrorResult from '@/components/common/ErrorResult';
import Loading from '@/components/common/loading/Loading';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import { ApiPathNames } from '@/constants/entity';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetAllCrmObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetPriceListItemsByProductIdsQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { ICatalog, ILineItem } from '@/types/catalog';
import { IQuote } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';
import { IOptionGroup } from '@/types/setup';
import { IProduct, ProductModelType } from '@/types/setup/product';

import StepsContainer from '../steps/customerBundle/StepsContainer';

export type EditedBundle = {
  catalog?: ICatalog;
  lineItems?: ILineItem[];
  optionGroup?: IOptionGroup;
  priceListItem?: any;
  product?: IProduct;
  options?: any[];
  accountId?: string;
  accountName?: string;
  categoryId?: string;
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

const CustomerBundleStepsModal: React.FC<Props> = (props) => {
  const { open, quote, editState, accountId, catalog, onCancel, onRefetch } = props;
  const { bagData } = useCatalog();

  const [mode, setMode] = useState<Mode>();
  const [titles, setTitles] = useState(['CFE']);
  const [editedBundle, setEditedBundle] = useState<EditedBundle>();
  const [error, setError] = useState('');
  const [productLines, setProductLines] = useState<any[]>([]);
  const [triggerRefetch, setTriggerRefetch] = useState(0);

  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const allPLIsQuery = useGetPriceListItemsByProductIdsQuery(
    { model: ProductModelType.Subscription, productIds: productLines.map((p) => p.productId) },
    { skip: isEmpty(productLines) }
  );
  const [filterCatalog] = usePostSetupObjectMutation();

  useEffect(() => {
    (async () => {
      if (catalog) {
        const response: any = await filterCatalog({
          pathName: ApiPathNames.Catalog.catalog_products_filter + `?page=0&size=999`,
          payload: { catalogId: catalog.id }
        });
        if (response.data) {
          setProductLines(response.data.content);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog, triggerRefetch]);

  useEffect(() => {
    if (editedBundle) console.log(editedBundle);
  }, [editedBundle]);

  useEffect(() => {
    if (editState && editState.mode !== Mode.Delete) {
      setMode(editState.mode);
      setEditedBundle({ catalog });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editState, catalog]);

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

  useEffect(() => {
    console.log({ editState });
    if (allPLIsQuery.data && allProductsQuery.data && open) {
      const foundProdLine = find(productLines, (e) => e.productId === editState?.data?.id);
      setEditedBundle({
        catalog,
        categoryId: foundProdLine?.categoryId,
        product: { ...find(allProductsQuery.data, (prod) => prod.id == editState?.data?.product.id) },
        accountId: quote?.accountId || accountId,
        priceListItem: find(allPLIsQuery.data, (pli) => pli.id == foundProdLine?.id),
        lineItems: filter(
          bagData?.lineItems,
          (item) => item.parentProductId === foundProdLine?.productId || item.productId === foundProdLine?.productId
        )
      });
      if (!foundProdLine && editState?.mode == Mode.Edit) {
        setError('Product Line Not Found !!!');
      }
    }
  }, [productLines, allPLIsQuery, allProductsQuery, bagData, catalog, open, quote, accountId, editState]);

  const handleCancel = () => {
    handleRefetch();
    onRefetch?.();
    allPLIsQuery.refetch();
    allProductsQuery.refetch();
    setMode(undefined);
    setEditedBundle(undefined);
    onCancel();
  };

  const handleRefetch = () => {
    setTriggerRefetch((prev) => prev + 1);
  };

  return (
    <Modal open={open} onCancel={handleCancel} title={generateModalTitle(titles)} footer={null} width="85%">
      {(allPLIsQuery.isFetching || allProductsQuery.isFetching) && <Loading />}
      {(allAccountsQuery?.isError || error) && (
        <ErrorResult
          error={error || allAccountsQuery?.error}
          errorMessage={error || 'Error while fetching Account data!'}
        />
      )}
      {editState?.mode && !error && (
        <StepsContainer
          mode={editState.mode}
          quote={quote}
          accountId={accountId}
          editedBundle={editedBundle}
          setEditedBundle={setEditedBundle}
          onCancel={handleCancel}
          onRefetch={onRefetch}
        />
      )}
    </Modal>
  );
};

export default CustomerBundleStepsModal;
