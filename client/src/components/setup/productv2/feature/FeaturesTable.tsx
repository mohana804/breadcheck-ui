import React from 'react';

import { GridApi, GridReadyEvent } from 'ag-grid-community';
import { Flex, Skeleton } from 'antd';
import { map } from 'lodash';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { useGetSetupObjectQuery, usePostSetupObjectMutation } from '@/redux/actions';
import { IPriceListItem, IPriceProduct } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

import { getProductFeatureTableMetadata } from '../metadata/feature';

export type FeaturesTableProps = {
  productTemplate: IGroupTemplate;
  getFeatures?: (features: (IPriceProduct & { isAddon: boolean; isDefaultAddon: boolean })[]) => void; //eslint-disable-line
  onGridReady?: (api: GridReadyEvent) => void; // eslint-disable-line
};

const FeaturesTable: React.FC<FeaturesTableProps> = ({ productTemplate, getFeatures, onGridReady }) => {
  const gridApiRef = React.useRef<GridApi | null>(null);
  const allFeaturesRef = React.useRef<IPriceListItem[] | null>(null);

  // STATES
  const [rowData, setRowData] = React.useState<IPriceListItem[]>([]);
  const [searchText, setSearchText] = React.useState('');

  // QUERIES
  const featureAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureOffering_groupTemplate}/${productTemplate?.id}` },
    { refetchOnMountOrArgChange: true }
  );
  const [postSetupObject, { isLoading }] = usePostSetupObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    if (gridApiRef.current) {
      gridApiRef.current.setQuickFilter(searchText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  React.useEffect(() => {
    if (featureAssocsQuery.data && getFeatures) {
      const { features, addonsFeatures, defaultFeatures } = featureAssocsQuery.data;
      const _features = [
        ...map(features, (f) => ({ ...f, isAddon: false, isDefaultAddon: false })),
        ...map(addonsFeatures, (f) => ({ ...f, isAddon: true, isDefaultAddon: false })),
        ...map(defaultFeatures, (f) => ({ ...f, isAddon: true, isDefaultAddon: true }))
      ];
      console.log({ _features });
      getFeatures(_features);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [featureAssocsQuery]);

  React.useEffect(() => {
    (async () => {
      const response: any = await postSetupObject({
        pathName: ApiPathNames.Setup.priceListItem_filter_by_product_types + `?page=0&size=999`,
        payload: ['feature']
      });
      if (response.data) {
        const mapped = map(response.data?.content, (e) => ({ ...e, type: e.productType }));
        allFeaturesRef.current = mapped;
        setRowData(mapped);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // METHODS
  const handleCheckAssociatedFeatures = (api: GridApi) => {
    if (!api || !api.getRowNode) return;
    api.forEachNode((node) => {
      node.addEventListener('dataChanged', () => {
        if (node.data.isAddon || node.data.isDefaultAddon) node.setSelected(true);
      });
    });
    if (!featureAssocsQuery.data) return;
    const { features, addonsFeatures, defaultFeatures } = featureAssocsQuery.data;
    const featureIds: string[] = map(features, (f) => f.id) || [];
    const addonFeatureIds: string[] = map(addonsFeatures, (f) => f.id) || [];
    const defaultFeatureIds: string[] = map(defaultFeatures, (f) => f.id) || [];

    api.forEachNode((node) => {
      if (featureIds.includes(node.data.productId)) {
        console.log(node.data.productId);
        node.setSelected(true);
      }
      const isAddon = addonFeatureIds.includes(node.data.productId);
      const isDefault = defaultFeatureIds.includes(node.data.productId);
      node.setData({
        ...node.data,
        isAddon: isAddon || isDefault,
        isDefaultAddon: isDefault
      });
    });
  };

  if (featureAssocsQuery.isLoading || isLoading)
    return (
      <Flex gap={8} vertical>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton.Button key={`skeleton-${i}`} active block />
        ))}
      </Flex>
    );

  return (
    <Table
      table={{
        rowData,
        columnDefs: mapTableColumns({
          fields: getProductFeatureTableMetadata()
        }),
        rowSelection: 'multiple',
        rowMultiSelectWithClick: true,
        suppressRowClickSelection: true,
        onFirstDataRendered: (e) => handleCheckAssociatedFeatures(e.api),
        onRowDataUpdated: (e) => handleCheckAssociatedFeatures(e.api),
        onGridReady: (e) => {
          onGridReady?.(e);
          gridApiRef.current = e.api;
        }
      }}
      tableActionsProps={{
        objectName: 'feature',
        hiddenDropdown: true,
        onSearchValueChange: setSearchText
      }}
    />
  );
};

export default FeaturesTable;
