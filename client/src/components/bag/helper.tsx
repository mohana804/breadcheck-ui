import { FieldTimeOutlined, RiseOutlined, ToolTwoTone } from '@ant-design/icons';
import { Button } from 'antd';
import { each, find } from 'lodash';
import map from 'lodash-es/map';

import { ILineItem } from '@/types/catalog';
import { ProductModelType } from '@/types/setup';
import {
  hasAttrs,
  isAgentAction,
  isAgentOffering,
  isAgentX,
  isBundle,
  isCustomerBundle,
  isDynamicBundle,
  isFeature,
  isFeatureOffering,
  isFeatureX
} from '@/utils/bagUtils';

export const getRampIcon = ({ lineItem, setOpenRampModal }: { lineItem: any; setOpenRampModal: any }) => {
  const rampType = lineItem?.rampType;

  return (
    <>
      {rampType ? (
        <Button
          type="text"
          shape="circle"
          icon={<RiseOutlined />}
          onClick={() =>
            setOpenRampModal({
              lineItem: lineItem,
              priceListItemId: lineItem?.priceListItemId,
              productConfigId: lineItem?.parentConfigurationId,
              rampType,
              status: true
            })
          }
        ></Button>
      ) : null}
    </>
  );
};

export const getFGIcon = ({
  configureFeaturePackClickHandler,
  openCommittedUsageModal,
  params
}: {
  configureFeaturePackClickHandler: any;
  openCommittedUsageModal: any;
  params: any;
}) => {
  const parentLineItem = params.data;
  const childLineItems = map(params?.node?.childrenAfterGroup, (leaf) => leaf.data);
  return (
    <span className="committed-usage">
      &nbsp;
      <Button size="small" onClick={() => configureFeaturePackClickHandler(params)}>
        <ToolTwoTone type="link" />
      </Button>
      &nbsp;
      <Button
        size="small"
        onClick={() =>
          openCommittedUsageModal(
            { childLineItems, parentLineItem },
            parentLineItem.productId,
            parentLineItem?.committedUsageTenure
          )
        }
      >
        <FieldTimeOutlined />
      </Button>
    </span>
  );
};

export const productNameCellRenderer = ({
  params,
  configureBundleClickHandler,
  setOpenRampModal,
  configureFeaturePackClickHandler,
  openCommittedUsageModal,
  configureCustomerBundleClickHandler
}: {
  params: any;
  configureBundleClickHandler: any;
  setOpenRampModal: any;
  configureFeaturePackClickHandler: any;
  openCommittedUsageModal: any;
  configureCustomerBundleClickHandler: any;
}) => {
  const lineItem: ILineItem = params.data;
  // console.log(lineItem);
  return (
    <>
      {isBundle(lineItem) || hasAttrs(lineItem) ? (
        <div className="name-cell">
          <span style={{ display: 'inline-block', maxWidth: '7rem', marginRight: '4px' }}>{params.value} </span>
          <span className="icon">
            <Button size="small" onClick={() => configureBundleClickHandler(params)}>
              <ToolTwoTone type="link" />
            </Button>
          </span>
          {getRampIcon({ lineItem, setOpenRampModal })}
        </div>
      ) : isFeatureX(lineItem) ? (
        <div className="name-cell">
          <span style={{ display: 'inline-block', maxWidth: '7rem', marginRight: '4px' }}>{params.value} </span>
          {getFGIcon({ configureFeaturePackClickHandler, openCommittedUsageModal, params })}
        </div>
      ) : isDynamicBundle(lineItem) ? (
        <div className="name-cell">
          <span style={{ display: 'inline-block', maxWidth: '7rem', marginRight: '4px' }}>{params.value} </span>
          <span className="icon">
            <Button size="small" onClick={() => configureCustomerBundleClickHandler(params)}>
              <ToolTwoTone type="link" />
            </Button>
          </span>
          {getRampIcon({ lineItem, setOpenRampModal })}
        </div>
      ) : (
        <div className="name-cell">
          <span style={{ display: 'inline-block', maxWidth: '7rem', marginRight: '4px' }}>{params.value} </span>
          {getRampIcon({ lineItem, setOpenRampModal })}
        </div>
      )}
    </>
  );
};

export const mapBagLineItemsTreeData = (lineItems: ILineItem[], includeNonPricing?: boolean) => {
  const featureXItems: ILineItem[] = [];
  const featureOfferingItems: ILineItem[] = [];
  const featureItems: ILineItem[] = [];

  const agentXItems: ILineItem[] = [];
  const agentOfferingItems: ILineItem[] = [];
  const agentActionItems: ILineItem[] = [];

  const bundleItems: ILineItem[] = [];
  const otherItems: ILineItem[] = [];

  lineItems.forEach((item) => {
    const isFeatureXItem = isFeatureX(item);
    const isFeatureOfferingItem = isFeatureOffering(item);
    const isFeatureItem = isFeature(item);
    const isBundleItem = isBundle(item);
    const isAgentXItem = isAgentX(item);
    const isAgentOfferingItem = isAgentOffering(item);
    const isAgentActionItem = isAgentAction(item);
    const isCustomerBundleItem = isCustomerBundle(item);

    const isKnownItem =
      isFeatureXItem ||
      isFeatureOfferingItem ||
      isFeatureItem ||
      isBundleItem ||
      isAgentXItem ||
      isAgentOfferingItem ||
      isAgentActionItem;

    const validItem = includeNonPricing || item.hasPricing;
    if (isFeatureXItem && validItem) {
      featureXItems.push({ ...item });
    } else if (isFeatureOfferingItem && validItem) {
      featureOfferingItems.push({ ...item });
    } else if (isFeatureItem && validItem) {
      featureItems.push({ ...item });
    } else if (isBundleItem || isCustomerBundleItem) {
      bundleItems.push({ ...item });
    } else if (isAgentXItem && validItem) {
      agentXItems.push({ ...item });
    } else if (isAgentOfferingItem && validItem) {
      agentOfferingItems.push({ ...item });
    } else if (isAgentActionItem && validItem) {
      agentActionItems.push({ ...item });
    } else if (!isKnownItem) {
      otherItems.push({ ...item });
    }
  });

  const result: (ILineItem & { tree: string[] })[] = bundleItems.map((item) => ({ ...item, tree: [item.id] }));

  featureXItems.forEach((item) => {
    const children = featureItems.filter((f) => f.parentProductId === item.productId);
    result.push({ ...item, tree: [item.id] }, ...children.map((f) => ({ ...f, tree: [item.id, f.id] })));
  });

  agentXItems.forEach((item) => {
    const children = agentActionItems.filter((f) => f.parentProductId === item.productId);
    result.push({ ...item, tree: [item.id] }, ...children.map((f) => ({ ...f, tree: [item.id, f.id] })));
  });

  each(featureOfferingItems, (item) => {
    const tree: string[] = [];
    // find featureX - parent of feature offering
    const parent = find(result, (r) => r.productId === item.parentProductId);
    if (parent) tree.push(...parent.tree);
    result.push({ ...item, tree: [...tree, item.id] });
    tree.push(item.id);
    // features - children of feature offering
    result.push(
      ...featureItems.filter((f) => f.parentProductId === item.productId).map((f) => ({ ...f, tree: [...tree, f.id] }))
    );
  });

  each(agentOfferingItems, (item) => {
    const tree: string[] = [];
    // find agentX - parent of agent offering
    const parent = find(result, (r) => r.productId === item.parentProductId);
    if (parent) tree.push(...parent.tree);
    result.push({ ...item, tree: [...tree, item.id] });
    tree.push(item.id);
    // features - children of agent offering
    result.push(
      ...agentActionItems
        .filter((f) => f.parentProductId === item.productId)
        .map((f) => ({ ...f, tree: [...tree, f.id] }))
    );
  });

  each(otherItems, (item) => {
    const parent = find(result, (r) => r.productId === item.parentProductId);
    if (parent) {
      result.push({ ...item, tree: [...parent.tree, item.id] });
    } else {
      result.push({ ...item, tree: [item.id] });
    }
  });
  const _result = map(result, (item) => (item.model === ProductModelType.Consumption ? { ...item, matrix: '' } : item));

  return _result;
};

export const getDisplayedColumnIds = (columns: any[]) => {
  const result: string[] = [];
  each(columns, (col) => {
    if (col.displayedChildren) {
      result.push(...getDisplayedColumnIds(col.displayedChildren));
    } else if (
      !col.colId.includes('listPrice') &&
      !col.colId.includes('action') &&
      !col.colId.toLowerCase().includes('autocolumn')
    ) {
      result.push(col.colId);
    }
  });

  return result;
};
