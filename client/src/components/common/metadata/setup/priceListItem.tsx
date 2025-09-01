import { Tag } from 'antd';
import { filter, map } from 'lodash';

import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { ProductModelType, ProductType } from '@/types/setup';
import { formatCurrency } from '@/utils/currency';

export const getPriceListItemSubsMetadata = ({
  allProducts,
  productType,
  entityDef,
  currencyOptions,
  currentModel,
  currentHasPricing,
  currentPriceMethod,
  // currentProductType,
  ftrXOptions,
  onPriceMethodChange,
  priceUoMOptions,
  selectionMap,
  agentXOptions,
  // priceUoMOptions,
  tagOptions,
  kvKeyOptions,
  kvValuesOptions,
  categoryOptions,
  accountOptions,
  catalogOptions,
  costProfileOptions
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const modelOptions = selectionMap?.[SelectionNames.Setup.Product.model];
  const typeOptions = selectionMap?.[SelectionNames.Setup.Product.type];
  const priceMethodOptions = selectionMap?.[SelectionNames.Setup.Pli.Subs.price_method];
  const priceTypeOptions = selectionMap?.[SelectionNames.Setup.Pli.Subs.price_type].filter((item: any) =>
    currentPriceMethod === 'oneTime'
      ? item.selectValue === currentPriceMethod
      : currentPriceMethod === 'recurring'
        ? item.selectValue !== 'oneTime'
        : true
  );
  const sellingFrequencyOptions = selectionMap?.[SelectionNames.Setup.Pli.Subs.selling_frequency].filter((item: any) =>
    currentPriceMethod === 'oneTime'
      ? item.selectValue === currentPriceMethod
      : currentPriceMethod === 'recurring'
        ? item.selectValue !== 'oneTime'
        : true
  );
  const adjustmentTypeOptions = selectionMap?.[SelectionNames.Setup.Pli.Subs.adjustment_type];
  const ramTypeOptions = map(selectionMap?.[SelectionNames.Setup.Pli.Subs.ramp_type], (e) => {
    return { value: e?.selectValue, label: e?.displayName };
  });
  const costOptions =
    currentModel === ProductModelType.Consumption.toLowerCase()
      ? filter(costProfileOptions, (e: any) => e?.subType === 'variable/Usage')
      : currentModel === ProductModelType.Subscription.toLowerCase()
        ? filter(costProfileOptions, (e: any) => e?.subType === 'fixed')
        : [];

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isMasterDetail: true,
      rules: [{ required: true }],
      label: nameLabelMap?.get('name'),
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name',
      name: 'productName',
      type: FieldDataTypes.input,
      hide: true,
      isDisabled: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('productName'),
      span: 12,
      size: 'large'
    },
    {
      cellClass: 'name',
      name: 'productName',
      type: FieldDataTypes.input,
      hide: true,
      isDisabled: true,
      isEditable: false,
      isViewable: true,
      span: 12,
      size: 'large'
    },
    {
      name: 'estimatedCost',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: true,
      span: 12,
      size: 'large'
    },
    {
      cellClass: 'cell',
      name: 'model',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('model'),
      rules: [{ required: true }],
      // isDisabled: true,
      options: modelOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.model,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('productType'),
      rules: [{ required: true }],
      // isDisabled: true,
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.type,
      span: 12
    },
    {
      name: 'featureXId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('featureX'),
      rules: [{ required: true }],
      options: ftrXOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'agentXId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('agentX'),
      rules: [{ required: true }],
      options: agentXOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'currencyId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      label: 'Currency',
      rules: [{ required: true }],
      options: currencyOptions,
      optionsKeyField: 'id',
      optionsNameField: 'currencyIsoCode',
      selectionObjectName: SelectionNames.Crm.currency,
      span: 12
    },
    {
      name: 'accountId',
      type: FieldDataTypes.picklist,
      label: 'Account',
      hide: true,
      isEditable: true,
      isViewable: false,
      // isDisabled: true,
      // rules: [{ required: true, message: 'Please Select an Account' }],
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'priceBookId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      label: 'Price Book',
      // rules: [{ required: true }],
      options: catalogOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'costProfileId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      label: 'Cost Profile',
      // rules: [{ required: true }],
      options: costOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'costProfileName',
      type: FieldDataTypes.picklist,
      isEditable: false,
      isViewable: true,
      label: 'Cost Profile',
      span: 12
    },
    {
      name: 'categoryId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      label: 'Category',
      // rules: [{ required: true }],
      options: categoryOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      // isDisabled:
      //   currentProductType?.toLowerCase() === ProductType.FeatureX.toLowerCase() ||
      //   currentProductType?.toLowerCase() === ProductType.AgentX.toLowerCase(),
      name: 'hasPricing',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      // rules: [{ required: true }],
      label: nameLabelMap?.get('hasPricing'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'rateMatrixEnabled',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('isMatrixEnabled') || 'Matrix Based Pricing',
      span: 6
    },
    {
      cellClass: 'cell',
      cellRenderer: (params: any) => {
        const value = params.data?.listPrice || 0;
        return value != null ? (
          <Tag
            style={{
              color: '#FFFFFF',
              backgroundColor: '#389e0d',
              border: '1px solid #389e0d',
              fontWeight: 'bold',
              padding: '2px 8px',
              borderRadius: '4px'
            }}
          >
            {formatCurrency(value, params.data?.currencyIsoCode || 'USD')}
          </Tag>
        ) : (
          <span>--</span>
        );
      },
      render: (value: number | null, record: any) => {
        return value != null ? (
          <Tag
            style={{
              color: '#FFFFFF',
              backgroundColor: '#389e0d',
              border: '1px solid #389e0d',
              fontWeight: 'bold',
              padding: '2px 8px',
              borderRadius: '4px'
            }}
          >
            {formatCurrency(value || 0, record?.currencyIsoCode || 'USD')}
          </Tag>
        ) : (
          <span>--</span>
        );
      },
      name: 'listPrice',
      isDisabled: !currentHasPricing,
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('listPrice'),
      // rules: [{ required: true }], // for some types we won't require user to enter -- enhance to make it required based on type later
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'priceMethod',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('priceMethod'),
      options: priceMethodOptions,
      onChange: onPriceMethodChange,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      selectionObjectName: SelectionNames.Setup.Pli.Subs.price_method,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priceType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      isDisabled: currentPriceMethod === 'oneTime',
      label: nameLabelMap?.get('priceType'),
      options: priceTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Pli.Subs.price_type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sellingFrequency',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      isDisabled: currentPriceMethod === 'oneTime',
      label: nameLabelMap?.get('sellingFrequency'),
      options: sellingFrequencyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      selectionObjectName: SelectionNames.Setup.Pli.Subs.selling_frequency,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priceUOMId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('priceUOM'),
      options: priceUoMOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'name',
      name: 'priceUOMName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('priceUOM'),
      span: 12,
      size: 'large',
      minWidth: 150
    },
    {
      cellClass: 'cell',
      cellRenderer: (params: any) => {
        return <Text level={2}>{formatCurrency(params.data?.clp || 0, params.data.currencyIsoCode)}</Text>;
      },
      name: 'clp',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: 'CLP',
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'referencePrice',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('referencePrice'),
      // rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'name',
      name: 'parentProductId',
      rules: [{ required: true }],
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: 'Parent Product',
      span: 12,
      size: 'large'
    },
    {
      cellClass: 'name',
      cellRenderer: (params: any) => {
        return <>{filter(allProducts, (e) => e?.id === params?.data?.parentProductId)?.[0]?.name}</>;
      },
      name: 'parentProductName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Parent Product',
      span: 12,
      size: 'large',
      minWidth: 150
    },
    {
      cellClass: 'cell',
      name: 'productType',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('productType'),
      span: 12,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'cost',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('Cost'),
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'productCosts',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('productCosts'),
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'serviceCosts',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('serviceCosts'),
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'reserveForSale',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('reserveForSale'),
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'reserveForCosts',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('reserveForCosts'),
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'tradeAndFinanceCosts',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tradeAndFinanceCosts'),
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'customDutiesAndTax',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('customDutiesAndTax'),
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell',
      name: 'metric',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('metric'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'metricFactor',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      span: 12,
      cellRenderer: (params: any) => <Tag color="success">{params.value}</Tag>
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('startDate'),
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('endDate'),
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'minQuantity',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('minQuantity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'defaultQuantity',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('defaultQuantity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'maxQuantity',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('maxQuantity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'adjustmentType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('adjustmentType'),
      options: adjustmentTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Pli.Subs.adjustment_type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'adjustmentValue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('adjustmentValue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name:
        productType?.toLowerCase() == ProductType.Bundle.toLowerCase() ? 'bundleRollUp' : 'priceIncludedInTheBundle',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get(
        productType?.toLowerCase() == ProductType.Bundle.toLowerCase() ? 'bundleRollUp' : 'priceIncludedInTheBundle'
      ),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      // rules: [{ required: true }],
      label: nameLabelMap?.get('isActive'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'allowManualAdjustments',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('allowManualAdjustments'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'rampType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('rampType'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'pricingMode',
      type: FieldDataTypes.cascader,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: 'Pricing Mode',
      options: [
        { value: 'rateMatrixEnabled', label: 'Matrix Based' },
        // { value: 'ramp', label: 'Ramp Based', children: [{ value: 'auto', label: 'Auto' }, { value: 'manual', label: 'Manual' }] }
        { value: 'ramp', label: 'Ramp Based', children: ramTypeOptions }
      ],
      optionsKeyField: 'id',
      optionsNameField: 'name',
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
    },
    {
      cellClass: 'cell',
      name: 'kvTags',
      type: FieldDataTypes.picklistKey,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Key and Value',
      options: kvValuesOptions,
      keyOptions: kvKeyOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  // console.log({ cols });

  return [...cols, ...commonColumns];
};

export const getPriceListItemConsMetadata = ({
  entityDef,
  tagOptions,
  selectionMap,
  billingPreferenceOptions,
  currentPM,
  kvKeyOptions,
  kvValuesOptions
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const priceMethodOptions = selectionMap?.[SelectionNames.Setup.Pli.Cons.price_method];
  const priceUomOptions = selectionMap?.[SelectionNames.Setup.Pli.Cons.price_uom];
  const sellingFrequencyOptions = selectionMap?.[SelectionNames.Setup.Pli.Cons.selling_frequency].filter((item: any) =>
    currentPM === 'oneTime'
      ? item.selectValue === currentPM
      : currentPM === 'recurring'
        ? item.selectValue !== 'oneTime'
        : true
  );
  const billingRuleOptions = selectionMap?.[SelectionNames.Billing.ppt];
  const billingFreOptions = selectionMap?.[SelectionNames.Billing.interval];

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      isMasterDetail: true,
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      rules: [{ required: true }],
      label: nameLabelMap?.get('name'),
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      // rules: [{ required: true }],
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'currencyIsoCode',
      type: FieldDataTypes.input,
      hide: true,
      isDisabled: true,
      isEditable: true,
      isViewable: true,
      label: 'Currency',
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'listPrice',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('listPrice'),
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priceMethod',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('priceMethod'),
      options: priceMethodOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Pli.Cons.price_method,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priceUom',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('priceUom'),
      options: priceUomOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Pli.Cons.price_uom,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sellingFrequency',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('sellingFrequency'),
      options: sellingFrequencyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Pli.Subs.selling_frequency,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billingRule',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('billingRule'),
      options: billingRuleOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Billing.ppt,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billingFrequency',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('billingFrequency'),
      options: billingFreOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Billing.interval,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billingPreference',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('billingPreference'),
      options: billingPreferenceOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'kvTags',
      type: FieldDataTypes.picklistKey,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Key and Value',
      options: kvValuesOptions,
      keyOptions: kvKeyOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
};
