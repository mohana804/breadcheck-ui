import React from 'react';

import { AgGridReact } from 'ag-grid-react';
import { find, flatten, isEmpty, map, uniqBy } from 'lodash';

import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useGetMetabenchApiQuery, useGetSetupObjectQuery } from '@/redux/actions';
import setupAPI, { useUpsertSetupObjectMutation } from '@/redux/actions/setupAPI';
import { ICostComponent, IPriceListItem } from '@/types/setup';

import { Table } from '../common2';
import { getCostComponentMetadata } from '../setup/productv2/metadata/costProfile.metadata';
import { Product } from '../setup/productv2/type/product.type';

const emptyArr: any[] = [];

export type CostComponentTableRef = {
  save: () => Promise<(ICostComponent & { productFamily: string })[]>;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
};
export type CostComponentTableProps = {
  product: Product;
  priceListItem: IPriceListItem;
};

const CostComponentTable = React.forwardRef<CostComponentTableRef, CostComponentTableProps>(
  ({ product, priceListItem }, ref) => {
    const dispatch = useAppDispatch();
    const costCompsTableRef = React.useRef<AgGridReact>(null);

    // STATES
    const [loading, setLoading] = React.useState(false);
    const [products, setProducts] = React.useState<Product[]>([]);

    // QUERIES
    const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
    const productsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.products });
    const currenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
    const [saveSetupObject] = useUpsertSetupObjectMutation();

    const fetchCostComponents = React.useCallback(async (products: Product[]) => {
      if (isEmpty(products)) {
        return;
      }
      const promises = products.map(async (product) => {
        const res = await dispatch(
          setupAPI.endpoints.getSetupObject.initiate({
            pathName: `${ApiPathNames.Setup.Cost.components_by_productId}/${product.id}`
          })
        );

        return res.data.map((cc: ICostComponent) => ({ ...cc, productFamily: product.productFamilyName }));
      });

      setLoading(true);
      const costComps = uniqBy(flatten(await Promise.all(promises)), 'id');
      setLoading(false);

      costCompsTableRef.current?.api?.setRowData(
        costComps.map((cc) => {
          return { ...cc, usage: 0 };
        })
      );

      // dispatch
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // EFFECTS
    React.useEffect(() => {
      fetchCostComponents(products);
    }, [products, fetchCostComponents]);

    // METHODS
    const save = async () => {
      if (!costCompsTableRef.current) return [];
      const tableCostComps: (ICostComponent & { productFamily: string })[] = [];
      costCompsTableRef.current.api.forEachNode((node) => tableCostComps.push(node.data));
      const payload = tableCostComps.map((cost) => ({
        ...cost,
        agentId: product.id,
        costComponentId: cost.id,
        priceListItemId: priceListItem.id
      }));
      const response: any = await saveSetupObject({
        payload,
        pathName: ApiPathNames.Setup.Cost.agent_components
      });
      dispatchResponseMessage({ response, entity: 'Agent Cost-Components' });
      return map(response.data.data, (cc: ICostComponent) => {
        const orgCc = find(tableCostComps, { id: cc.id });
        return { ...orgCc, ...cc };
      }) as (ICostComponent & { productFamily: string })[];
    };

    // REF
    React.useImperativeHandle(ref, () => ({ save, setProducts }));

    return (
      <Table
        ref={costCompsTableRef}
        loading={loading}
        rowData={emptyArr}
        metadata={{
          metadata: getCostComponentMetadata({
            uoms: uomsQuery.data,
            products: productsQuery.data,
            currencies: currenciesQuery.data
          })
        }}
        noRowsOverlayComponent={undefined}
      />
    );
  }
);

CostComponentTable.displayName = 'CostComponentTable';

export default CostComponentTable;
