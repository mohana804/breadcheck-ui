import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getRevEntitlementPlanPxMetadata = ({ entityDef, ownerOptions = [], tagOptions = [] }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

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
      name: 'planId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('planId'),
      span: 12
    },
    {
      name: 'planName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('planName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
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
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: [],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: '',
      span: 12,
      tagColor: 'gold'
    },
    {
      cellClass: 'cell',
      name: 'pricingType',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('pricingType'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'basePrice',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('basePrice'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'frequency',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      isCurrencyFormat: true,
      label: nameLabelMap?.get('frequency'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'netUnitPrice',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      isCurrencyFormat: true,
      label: nameLabelMap?.get('netUnitPrice'),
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
      name: 'condition',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('condition'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'adjustmentType',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('adjustmentType'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'adjustmentValue',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('adjustmentValue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priceListItemId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('priceListItemId'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priceListItemName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('priceListItemName'),
      span: 12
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
      isViewable: true,
      label: nameLabelMap?.get('ownerName'),
      span: 12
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

export const getRevEntitlementPlanPxAdjMetadata = ({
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
      isViewable: true,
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
      isViewable: true,
      label: nameLabelMap?.get('subscriptionPlanName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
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
      name: 'featureXName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('featureXName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'featureAttribute',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('featureAttribute'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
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

export const getRevEntitlementPlanPxMxMetadata = ({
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
      isViewable: true,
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
      isViewable: true,
      label: nameLabelMap?.get('subscriptionPlanName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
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
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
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
