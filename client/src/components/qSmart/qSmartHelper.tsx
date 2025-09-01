import { map } from 'lodash';

import { ApiPathNames } from '@/constants/entity';
import { QSmartRenderType } from '@/constants/renderType';
import { IMetadata } from '@/types/common';

export const getPathNameByType = ({ type }: { type: string }) => {
  let pathName = null;
  switch (type) {
    case QSmartRenderType.Feature:
      pathName = ApiPathNames.QSmart.plan_feature;
      break;
    case QSmartRenderType.Plan:
      pathName = ApiPathNames.QSmart.plan;
      break;
    case QSmartRenderType.Preference:
      pathName = ApiPathNames.QSmart.entitlement_pref;
      break;
    case QSmartRenderType.Pricing:
      pathName = ApiPathNames.QSmart.plan_px;
      break;
    case QSmartRenderType.RevenueEntitlement:
    default:
      pathName = ApiPathNames.QSmart.revenue_entitlement;
      break;
    case QSmartRenderType.Transaction:
      pathName = ApiPathNames.QSmart.plan_tx;
      break;
    case QSmartRenderType.Aggregators:
      pathName = ApiPathNames.Rating.usageaAggregators;
      break;
    case QSmartRenderType.UsageCollectors:
      pathName = ApiPathNames.Rating.usageCollectors;
      break;
  }
  // console.log({ pathName });
  return pathName;
};

export const getPathNameByChildType = ({ childType, parentId }: { childType: string; parentId: string }) => {
  let pathName = null;
  switch (childType) {
    case QSmartRenderType.Plan:
    default:
      pathName = `${ApiPathNames.QSmart.plan}/entitlement/${parentId}`;
      break;
    case QSmartRenderType.Adjustment:
      pathName = `${ApiPathNames.QSmart.plan_px_adj}/plan/${parentId}`;
      break;
    case QSmartRenderType.Attribute:
      pathName = `${ApiPathNames.QSmart.plan_px_attr}/plan/${parentId}`;
      break;
    case QSmartRenderType.Matrix:
      pathName = `${ApiPathNames.QSmart.plan_px_mx}/plan/${parentId}`;
      break;
    case QSmartRenderType.Feature:
      pathName = `${ApiPathNames.QSmart.plan_feature}/plan/${parentId}`;
      break;
    case QSmartRenderType.Preference:
      pathName = `${ApiPathNames.QSmart.entitlement_pref}/entitlement/${parentId}`;
      break;
    case QSmartRenderType.BillingSchedules:
      pathName = `billingschedule/entitlement/${parentId}`;
      break;
    case QSmartRenderType.Pricing:
      pathName = `${ApiPathNames.QSmart.plan_px}/plan/${parentId}`;
      break;
    case QSmartRenderType.Transaction:
      pathName = `${ApiPathNames.QSmart.plan_tx}/plan/${parentId}`;
      break;
  }
  return pathName;
};

export const getSectionsByType = ({ type }: { type: string }) => {
  let sections: QSmartRenderType[] = [];
  switch (type) {
    case QSmartRenderType.Feature:
      sections = [type, QSmartRenderType.Aggregators, QSmartRenderType.Matrix];
      break;
    case QSmartRenderType.Plan:
      sections = [
        type,
        QSmartRenderType.Aggregators,
        QSmartRenderType.Matrix,
        QSmartRenderType.Feature,
        QSmartRenderType.Pricing,
        QSmartRenderType.Transaction,
        QSmartRenderType.BillingSchedules
      ];
      break;
    case QSmartRenderType.Preference:
      break;
    case QSmartRenderType.Pricing:
      sections = [type, QSmartRenderType.Adjustment, QSmartRenderType.Matrix];
      break;
    case QSmartRenderType.Transaction:
      sections = [type];
      break;
    case QSmartRenderType.Aggregators:
      sections = [type, QSmartRenderType.UsageCollectors];
      break;
    case QSmartRenderType.UsageCollectors:
      sections = [type];
      break;
    default:
      sections = [];
      break;
  }
  return sections;
};

export const getMatrixColumns = ({
  data,
  targetAGEntriesFieldName
}: {
  data: any;
  targetAGEntriesFieldName: string;
}) => {
  const colNames = map(data?.[targetAGEntriesFieldName], (e) => e.attributeName);
  // console.log('colNames:', colNames);
  const cols: IMetadata[] = map(colNames, (name) => ({
    name,
    type: 'input',
    isEditable: true,
    isViewable: true,
    span: 12
  }));
  cols.push({
    name: 'priceUOM',
    type: 'input',
    isEditable: false,
    isViewable: true,
    span: 12
  });
  cols.push({
    isCurrencyFormat: true,
    name: 'price',
    type: 'input',
    isEditable: false,
    isViewable: true,
    span: 12
  });
  cols.push({
    isCurrencyFormat: true,
    name: 'currencyIsoCode',
    type: 'input',
    isEditable: false,
    isViewable: false,
    span: 12
  });
  return cols;
};
