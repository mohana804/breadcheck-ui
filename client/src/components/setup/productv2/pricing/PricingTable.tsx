import React from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { IDetailCellRendererParams } from 'ag-grid-community';
import { Button, Flex, message } from 'antd';
import { find, isEmpty } from 'lodash';

import { getPriceListItemSubsMetadata } from '@/components/common/metadata/setup';
import SkeletonRows from '@/components/common/SkeletonRows';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetAllSetupObjectsQuery,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetPriceListItemsByProductIdsQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IPriceListItem, IPriceMatrix, ProductType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

import PricingModal from './PricingModal';
import MatrixCollapse from '../matrix/MatrixCollapse';
import { Product } from '../type/product.type';

export type PricingTableProps = {
  height?: number;
  product: Product;
  productType?: ProductType;
  parentProductId?: string;
  getPriceListItem?: (pli: IPriceListItem) => void; // eslint-disable-line no-unused-vars
  onSavePriceListItemSuccess?: (params: { productTemplate?: IGroupTemplate; priceListItem: IPriceListItem }) => void; // eslint-disable-line no-unused-vars
};

const PricingTable: React.FC<PricingTableProps> = ({
  height,
  product,
  productType,
  parentProductId,
  getPriceListItem,
  onSavePriceListItemSuccess
}) => {
  const user = useAppSelector((state) => state.auth.loggedInUser);

  // STATES
  const [modalState, setModalState] = React.useState<{
    mode: Mode;
    entity: 'priceListItem' | 'matrix';
    priceListItem?: IPriceListItem;
    matrix?: IPriceMatrix;
  }>();

  // QUERY - MUTATION
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const priceListItemDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.priceListItem,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=priceListItem`
  });
  const PLIsByProductIdQuery = useGetPriceListItemsByProductIdsQuery({ productIds: [product.id] });

  // EFFECTS
  React.useEffect(() => {
    if (PLIsByProductIdQuery.data && !isEmpty(PLIsByProductIdQuery.data) && getPriceListItem) {
      getPriceListItem(PLIsByProductIdQuery.data[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PLIsByProductIdQuery]);

  // METHODS
  const onCloseModal = () => {
    if (modalState) setModalState(undefined);
  };

  const onAddPriceListItem = () => {
    setModalState({ mode: Mode.Create, entity: 'priceListItem' });
  };

  const onEditPriceListItem = () => {
    if (isEmpty(PLIsByProductIdQuery.data)) return message.error('No price list item found');
    setModalState({
      mode: Mode.Edit,
      entity: 'priceListItem',
      priceListItem: PLIsByProductIdQuery.data?.[0]
    });
  };

  if (
    allProductsQuery.isFetching ||
    selectOptionsQuery.isFetching ||
    objectSettingsQuery.isFetching ||
    PLIsByProductIdQuery.isFetching ||
    priceListItemDefQuery.isFetching
  ) {
    return <SkeletonRows />;
  }

  return (
    <React.Fragment>
      {modalState && modalState.entity === 'priceListItem' && (
        <PricingModal
          product={product}
          onClose={onCloseModal}
          initialValues={modalState.priceListItem}
          fixedProductType={productType}
          fixedParentProductId={parentProductId}
          onSavePriceListItemSuccess={(params) => {
            PLIsByProductIdQuery.refetch();
            onCloseModal();
            onSavePriceListItemSuccess?.(params);
          }}
        />
      )}

      {isEmpty(PLIsByProductIdQuery.data) && (
        <Flex vertical className="items-center gap-4">
          <Text>Product does not have any price list item. Please add a price list item.</Text>
          <Button icon={<PlusCircleOutlined />} type="primary" onClick={onAddPriceListItem}>
            Add
          </Button>
        </Flex>
      )}
      {!isEmpty(PLIsByProductIdQuery.data) && (
        <div
          className="[&_.ag-root-wrapper]:min-h-0 [&_.ag-row-hover]:bg-white"
          style={{ height: (height ?? 100) + (PLIsByProductIdQuery.data?.[0].rateMatrixEnabled ? 374 : 0) }}
        >
          <Table
            table={{
              rowData: PLIsByProductIdQuery.data,
              columnDefs: mapTableColumns({
                fields: getPriceListItemSubsMetadata({
                  allProducts: allProductsQuery.data,
                  entityDef: priceListItemDefQuery.data,
                  selectionMap: selectOptionsQuery.data
                }),
                objectSettings: find(
                  objectSettingsQuery.data,
                  (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'priceListItem'
                )?.listFields,
                onEdit: onEditPriceListItem
              }),
              // Matrix under Pricing List Item
              isRowMaster: (pli) => pli.rateMatrixEnabled,
              masterDetail: true,
              detailRowHeight: 400,
              groupDefaultExpanded: -1,
              detailCellRenderer: ({ priceListItem }: { priceListItem: IPriceListItem }) => (
                <div className="h-[400px] p-3">
                  <MatrixCollapse {...{ priceListItem }} />
                </div>
              ),
              detailCellRendererParams: (params: IDetailCellRendererParams) => ({
                priceListItem: params.data
              })
            }}
          />
        </div>
      )}
    </React.Fragment>
  );
};

export default PricingTable;
