import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getRevEntitlementPlanMetadata = ({ entityDef, ownerOptions = [], selectionMap, tagOptions = [] }: any) => {
  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];
  const statusOptions = selectionMap?.[SelectionNames.Qsmart.plan_status];
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      isMasterDetail: true,
      name: 'productName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('productName'),
      minWidth: 200,
      pinned: 'left',
      span: 12
    },
    {
      name: 'productType',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('productType'),
      span: 12
    },
    {
      name: 'planNumber',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('planNumber'),
      span: 12
    },
    {
      name: 'hasPricing',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('hasPricing'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      name: 'revenueEntitlementId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('revenueEntitlementId'),
      span: 12
    },
    {
      name: 'revenueEntitlementName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('revenueEntitlementName'),
      span: 12
    },
    {
      name: 'productId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('productId'),
      span: 12
    },
    // {
    //   cellClass: "cell",
    //   name: "currencyId",
    //   type: FieldDataTypes.input,
    //   hide: true,
    //   isEditable: true,
    //   isRequired: false,
    //   isViewable: true,
    //   label: nameLabelMap?.get("subscriberId"),
    // span: 12
    // },
    {
      cellClass: 'cell',
      name: 'currencyIsoCode',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: 'Currency',
      options: currencyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.currency,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('isLatest'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'actionDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('actionDate'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('startDate'),
      minWidth: 100,
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('endDate'),
      minWidth: 120,
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'trialPeriod',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('trialPeriod'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'trailFrequency',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('trailFrequency'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'freeMonths',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('freeMonths'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'netUnitPrice',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      isCurrencyFormat: true,
      label: nameLabelMap?.get('netUnitPrice'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sellingTerm',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('sellingTerm'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sellingFrequency',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('sellingFrequency'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billingFrequency',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('billingFrequency'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quantity',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('quantity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalSubscriptionValue',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      isCurrencyFormat: true,
      label: nameLabelMap?.get('totalSubscriptionValue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: '',
      span: 12,
      tagColor: 'gold'
    },
    {
      cellClass: 'cell',
      name: 'ownerId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('ownerId'),
      options: ownerOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ownerName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: nameLabelMap?.get('ownerName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('description'),
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'notes',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('notes'),
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};

export const getRevEntitlementPlanFtrMetadata = ({
  entityDef,
  ownerOptions = [],
  selectionMap,
  tagOptions = []
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const statusOptions = selectionMap?.[SelectionNames.Qsmart.transaction_status];

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('name'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'featureName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('featureName'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      name: 'planFeatureNumber',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      // label: 'Number' || nameLabelMap?.get('planFeatureNumber'),
      label: 'Number',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      name: 'subscriptionId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionId'),
      span: 12
    },
    {
      name: 'subscriptionName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionName'),
      span: 12
    },
    {
      name: 'subscriptionPlanId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionPlanId'),
      span: 12
    },
    {
      name: 'subscriptionPlanName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionPlanName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'featureXId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('featureXId'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'featurexName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('featurexName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'featureXPlanName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('featureXPlanName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'featureAttribute',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('featureAttribute'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'netUnitPrice',
      type: FieldDataTypes.number,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('netUnitPrice'),
      isCurrencyFormat: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalSubscriptionValue',
      type: FieldDataTypes.number,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('totalSubscriptionValue'),
      isCurrencyFormat: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('isLatest'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: '',
      span: 12,
      tagColor: 'gold'
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('startDate'),
      minWidth: 100,
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('endDate'),
      minWidth: 100,
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'ownerId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('ownerId'),
      options: ownerOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ownerName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: nameLabelMap?.get('ownerName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};

export const getRevEntitlementPlanTxMetadata = ({
  entityDef,
  ownerOptions = [],
  selectionMap,
  tagOptions = []
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const statusOptions = selectionMap?.[SelectionNames.Qsmart.transaction_status];

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      name: 'subscriptionId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionId'),
      span: 12
    },
    {
      name: 'subscriptionName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionName'),
      span: 12
    },
    {
      name: 'subscriptionPlanId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionPlanId'),
      span: 12
    },
    {
      name: 'subscriptionPlanName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionPlanName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'remarks',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('remarks'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('isLatest'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: '',
      span: 12,
      tagColor: 'gold'
    },
    {
      cellClass: 'cell',
      name: 'quantity',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('quantity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'action',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('action'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'actionDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('actionDate'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('startDate'),
      minWidth: 100,
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('endDate'),
      minWidth: 100,
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'ownerId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('ownerId'),
      options: ownerOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ownerName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: nameLabelMap?.get('ownerName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};
