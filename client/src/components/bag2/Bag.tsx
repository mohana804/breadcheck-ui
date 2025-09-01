'use client';
import React from 'react';

import { BarChartOutlined, PercentageOutlined, RightOutlined } from '@ant-design/icons';
import { AgGridReact } from 'ag-grid-react';
import { Modal as AntModal, MenuProps } from 'antd';
import { isEmpty, map, startCase } from 'lodash';
import { TbLetterC, TbLetterM } from 'react-icons/tb';

import { ApiPathNames } from '@/constants/entity';
import useBag from '@/contexts/bag/BagContext';
import { LineItem } from '@/contexts/bag/type';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useGetAllSetupObjectsQuery, useGetPriceListItemsByIdsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import priceListItemAPI from '@/redux/actions/setup/priceListItemAPI';
import { IMetadataV2 } from '@/types/metadata';
import { formatCurrency } from '@/utils/currency';

import SimpleRecipeModal, { SimpleRecipeProps } from '../bag/modal/SimpleRecipeModal';
import { Button, CustomBar, Modal, Table } from '../common2';
import { Text } from '../custom/Typography';
import { getProductBagMetadata } from './metadata/productBag.metadata';
import { PriceWaterfallModal, PriceWaterfallModalProps } from './modal/PriceWaterfallModal';
import {
  LineItemCostComponentModal,
  LineItemCostComponentModalProps
} from '../setup/productv2/costProfile/LineItemCostComponentModal';
import MatrixCollapse, { MatrixCollapseProps } from '../setup/productv2/matrix/MatrixCollapse';

type RowDataItem = LineItem & { tree: string[] };

export type BagProps = {
  type?: 'dimension' | 'product';
  // eslint-disable-next-line no-unused-vars
  actions?: { onClick: (key: string) => void; items: { key: string; label?: string }[] };
  lineItems?: RowDataItem[];
};
export type BagRef = {
  table: AgGridReact | null;
};

export const Bag = React.forwardRef<BagRef, BagProps>(({ type, actions, lineItems }, ref) => {
  const dispatch = useAppDispatch();

  const { bagData, productConfiguration, refetchBagData, repriceLineItems, deleteLineItems } = useBag();

  const tableRef = React.useRef<AgGridReact>(null);
  // STATES
  const [rowData, setRowData] = React.useState<RowDataItem[]>([]);
  const [metadata, setMetadata] = React.useState<IMetadataV2[]>([]);
  const [modalProps, setModalProps] = React.useState<{
    matrix?: MatrixCollapseProps;
    waterfall?: PriceWaterfallModalProps;
    adjustment?: SimpleRecipeProps;
    costComponent?: LineItemCostComponentModalProps;
  }>({});

  // QUERIES:
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const uomcsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.unitOfMeasureConversion });
  const priceListItemsQuery = useGetPriceListItemsByIdsQuery(
    { ids: bagData?.flattedLineItems?.filter((item) => item.priceListItemId) },
    { skip: isEmpty(bagData?.flattedLineItems) }
  );

  // EFFECTS
  React.useEffect(() => {
    if (lineItems) {
      setRowData(lineItems);
      return;
    }
    if (!bagData) return;
    const _rowData = bagData!.flattedLineItems
      .filter((item) => item.hasPricing)
      .map((item) => ({ ...item, tree: [item.id] }));
    setRowData(_rowData);
  }, [bagData, lineItems]);

  React.useEffect(() => {
    const bagType = type ?? (bagData?.isMultiDimensionBag ? 'dimension' : 'product');
    const metadataMap = {
      dimension: [],
      product: getProductBagMetadata({
        uoms: uomsQuery.data ?? [],
        uomcs: uomcsQuery.data ?? [],
        priceListItems: priceListItemsQuery.data ?? []
      })
    };

    setMetadata(metadataMap[bagType]);
  }, [type, bagData, priceListItemsQuery, uomsQuery, uomcsQuery]);

  // METHODS
  const onClickActions: MenuProps['onClick'] = (event) => {
    if (!tableRef.current) return;
    const actionKey = event.key;
    actions?.onClick(actionKey);

    const selectedLineItems: LineItem[] = tableRef.current.api.getSelectedRows();

    if (actionKey === 'recipe') {
      if (isEmpty(selectedLineItems)) {
        dispatchResponseMessage({
          errorMessage: 'No rows modified to reprice.',
          messageType: 'error',
          entity: 'Bag Reprice Error'
        });
      } else {
        repriceLineItems({ lineItems: selectedLineItems, includeNonPriced: true });
      }
    }

    if (actionKey === 'remove') {
      if (isEmpty(selectedLineItems)) {
        AntModal.confirm({
          title: 'Delete Confirmation',
          content: 'Are you sure you want to delete the all bag items?',
          okText: 'Yes',
          cancelText: 'No',
          onOk() {
            deleteLineItems();
          }
        });
      } else {
        deleteLineItems(selectedLineItems);
      }
    }
  };

  const openModal = (prop: typeof modalProps) => {
    setModalProps(prop);
  };
  const closeModal = () => {
    setModalProps({});
  };
  const onClickWaterfall = (lineItem: LineItem) => {
    openModal({ waterfall: { lineItem, onCancel: closeModal } });
  };
  const onClickMatris = async (lineItem: LineItem) => {
    const productPLI = await dispatch(
      priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate({
        productIds: [lineItem.productId]
      })
    );
    openModal({ matrix: { priceListItem: productPLI.data[0] } });
  };
  const onClickCostComponent = (lineItem: LineItem) => {
    openModal({ costComponent: { lineItem, onCancel: closeModal } });
  };

  const onClickAdjustment = (lineItem: LineItem) => {
    openModal({
      adjustment: {
        lineItem,
        onClose: closeModal,
        parentDetail: {
          id: productConfiguration!.revenueEntitlementId,
          name: productConfiguration!.name,
          isMultiDimension: bagData?.isMultiDimensionBag,
          type: productConfiguration!.revenueEntitlementId ? 'entitlement' : 'quote'
        },
        onRefetch: refetchBagData,
        openRecipeModal: true
      }
    });
  };

  // REF
  React.useImperativeHandle(ref, () => ({ table: tableRef.current }));

  return (
    <React.Fragment>
      {modalProps.waterfall && <PriceWaterfallModal {...modalProps.waterfall} />}
      {modalProps.adjustment && <SimpleRecipeModal {...modalProps.adjustment} />}
      {modalProps.costComponent && <LineItemCostComponentModal {...modalProps.costComponent} />}
      {modalProps.matrix && (
        <Modal open onCancel={closeModal} title={['Edit Matrix']} width={1000}>
          <MatrixCollapse {...modalProps.matrix} />
        </Modal>
      )}

      <CustomBar
        right={(common) => [
          common.search({ onChange: (e) => tableRef.current?.api.setQuickFilter(e.target.value ?? '') }),
          common.reload({ onClick: refetchBagData })
        ]}
      />

      {/* TABLE */}
      <div style={{ height: 'calc(100% - 64px' }} className="py-3">
        <Table
          ref={tableRef}
          rowData={rowData}
          metadata={{
            metadata,
            rowActions(common) {
              return [
                common.custom({ icon: <BarChartOutlined />, action: 'Waterfall', cb: onClickWaterfall }),
                common.custom({ icon: <PercentageOutlined />, action: 'Adjustment', cb: onClickAdjustment }),
                common.custom({ icon: <TbLetterM />, action: 'Edit Matrix', cb: onClickMatris }),
                common.custom({ icon: <TbLetterC />, action: 'Cost Components', cb: onClickCostComponent })
              ];
            }
          }}
          rowSelection="multiple"
          treeFieldName="tree"
          autoGroupColumnDef={{
            field: 'productName',
            pinned: 'left',
            minWidth: 250,
            headerName: 'Name',
            checkboxSelection: true,
            headerCheckboxSelection: true
          }}
          groupSelectsChildren
        />
      </div>

      {/* FOOTER */}
      <CustomBar
        gap={[4, 12]}
        left={() => [
          <Text key="QuoteModal-Bag-footer-total-selected">
            Total Selected Products: {tableRef.current?.api?.getSelectedRows().length ?? 0}
          </Text>
        ]}
        right={(common) => [
          <Text key="QuoteModal-Bag-footer-amount">Total Amount: {formatCurrency(bagData?.totalNetAmount ?? 0)}</Text>,
          common.dropDown({
            menu: {
              onClick: onClickActions,
              items: [
                { label: 'Remove', key: 'remove' },
                { label: 'Reprice', key: 'reprice' }
              ]
                .concat(map(actions?.items, (act) => ({ label: act.label ?? startCase(act.key), key: act.key })))
                .reverse()
            },
            placement: 'top',
            children: (
              <Button size="small" icon={<RightOutlined rotate={-90} />}>
                Reprice
              </Button>
            )
          })
        ]}
      />
    </React.Fragment>
  );
});

Bag.displayName = 'Bag';
