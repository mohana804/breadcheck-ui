import React from 'react';

import { AgGridReact } from 'ag-grid-react';
import { filter, find, isEmpty, map, uniq } from 'lodash';

import { Table } from '@/components/common2';
import { ApiPathNames } from '@/constants/entity';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useGetSetupObjectQuery } from '@/redux/actions';
import setupAPI from '@/redux/actions/setupAPI';
import { IPriceProfile, IPriceProfileStep, IProduct } from '@/types/setup';

import { getCostProfilePricePointTableMetadata } from './metadata';
import { Product } from '../type/product.type';

export type PricingCostProfileRef = {
  getSelectedProfile: () => IPriceProfile;
  getSelectedProductsId: () => string[];
};
export type PricingCostProfileProps = {
  product: Product;
};

const PricingCostProfile = React.forwardRef<PricingCostProfileRef, PricingCostProfileProps>(({ product }, ref) => {
  const dispatch = useAppDispatch();

  const tableRef = React.useRef<AgGridReact>(null);

  // STATES
  const [rowData, setRowData] = React.useState<(IPriceProfileStep & { products: string[] })[]>([]);
  const [selectedProfile, setSelectedProfile] = React.useState<IPriceProfile>();
  const costCompsByAgentQuery = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.Cost.agent_components_by_agentId}/${product.id}`
  });
  const [familiesMapProducts, setFamiliesMapProducts] = React.useState<Record<string, IProduct[]>>({});

  // QUERIES
  const costProfilesQuery = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.priceProfiles_by_type}?type=cost&isActive=true`
  });

  const getProdutsByFamilies = async (families: string[]) => {
    const promises = families.map(async (productFamilyId) => {
      const res: any = await dispatch(
        setupAPI.endpoints.getSetupObject.initiate({
          pathName: `${ApiPathNames.Setup.products_by_familyId}/${productFamilyId}`
        })
      );
      return { [productFamilyId]: res.data };
    });
    const response = await Promise.all(promises);
    return response;
  };

  // METHODS
  const setFamilies = React.useCallback(
    async (selectedProfile: IPriceProfile) => {
      const productFamiliesId: string[] = map(selectedProfile?.steps, (step) => step.scopeValue);
      const response = await getProdutsByFamilies(productFamiliesId);
      setFamiliesMapProducts(response.reduce((acc, item) => ({ ...acc, ...item }), {}));
    },

    // getProdutsByFamilies
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [costProfilesQuery]
  );

  // EFFECTS
  React.useEffect(() => {
    if (!costProfilesQuery.data) return;
    const standardProfile = find(costProfilesQuery.data, (profile: IPriceProfile) => profile.isStandard);
    if (standardProfile) {
      setSelectedProfile(standardProfile);
      setFamilies(standardProfile);
    }
  }, [costProfilesQuery, setFamilies]);

  React.useEffect(() => {
    if (!costCompsByAgentQuery.data || !selectedProfile || isEmpty(familiesMapProducts)) return;
    const _rowData: typeof rowData = selectedProfile.steps.map((step) => {
      const stepProducts = familiesMapProducts[step.scopeValue] || [];
      const costComponents = filter(costCompsByAgentQuery.data, (costComp) => {
        return stepProducts.some((product) => product.id === costComp.productId);
      });

      return { ...step, products: uniq(map(costComponents, (cc) => cc.productId)) };
    });

    setRowData(_rowData);
  }, [selectedProfile, familiesMapProducts, costCompsByAgentQuery]);

  // HANDLERS
  const getSelectedProductsId = () => {
    const productsId: string[] = [];
    tableRef.current!.api.forEachNode((node) => productsId.push(...node.data.products));
    return productsId;
  };

  // REF
  React.useImperativeHandle(ref, () => ({
    getSelectedProfile: () => {
      const selectedProfile: IPriceProfile = costProfilesQuery.data?.find(
        (profile: IPriceProfile) => profile.isStandard
      );
      return selectedProfile;
    },
    getSelectedProductsId
  }));

  return (
    <div className="h-[250px]">
      <Table
        ref={tableRef}
        rowData={rowData}
        metadata={{ metadata: getCostProfilePricePointTableMetadata(familiesMapProducts) }}
        suppressAutoSizeOnFirstRender
      />
    </div>
  );
});

PricingCostProfile.displayName = 'PricingCostProfile';

export default PricingCostProfile;
