import { ICellRendererParams } from 'ag-grid-community';

import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';
import { IAccount } from '@/types/crm/account';
import { ICurrency } from '@/types/metabench/currency';
import { ISelectionOptions } from '@/types/metabench/metabench';
import { ICategory, ProductType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IUnitOfMeasure } from '@/types/setup/uom';
import { formatCurrency } from '@/utils/currency';

type GetPricingInformationMetadataParams = {
  agentXs?: IGroupTemplate[];
  accounts?: IAccount[];
  featureXs?: IGroupTemplate[];
  catalogs?: { id: string; name: string }[];
  categories?: ICategory[];
  currencies?: ICurrency[];
  productType?: string | null;
  selectionOptions?: ISelectionOptions;
  disableProductType?: boolean;
  disableParentProductTemplateId?: boolean;
};
export const getPricingInformationMetadata = ({
  agentXs,
  accounts,
  featureXs,
  catalogs,
  categories,
  currencies,
  productType,
  selectionOptions,
  disableProductType,
  disableParentProductTemplateId,
  transactionUnit
}: GetPricingInformationMetadataParams & { transactionUnit?: string }) => {
  const modelOptions = selectionOptions?.[SelectionNames.Setup.Product.model];
  const productTypeOptions = selectionOptions?.[SelectionNames.Setup.Product.type];

  const cols: IMetadata[] = [
    // {
    //   cellClass: 'name',
    //   name: 'productName',
    //   type: FieldDataTypes.input,
    //   hide: true,
    //   isDisabled: true,
    //   isEditable: true,
    //   isViewable: false,
    //   span: 12,
    //   size: 'large'
    // },
    {
      cellClass: 'cell',
      name: 'productType',
      type: FieldDataTypes.picklist,
      hide: true,
      isDisabled: disableProductType,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      options: productTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'model',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      options: modelOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.model,
      span: 12
    },
    {
      name: 'transactionUnit',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      options: selectionOptions?.[SelectionNames.Setup.Pli.Subs.transaction_unit],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    }
  ];

  // Conditionally add Currency field only if transactionUnit is 'currency'
  const shouldShowCurrency =
    transactionUnit === 'currency' ||
    transactionUnit === 'Currency' ||
    transactionUnit === 'CURRENCY' ||
    (typeof transactionUnit === 'string' && transactionUnit.toLowerCase().includes('currency'));

  if (shouldShowCurrency) {
    cols.push({
      name: 'currencyId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      label: 'Currency ISO Code',
      rules: [{ required: true }],
      options: currencies,
      optionsKeyField: 'id',
      optionsNameField: 'currencyIsoCode',
      selectionObjectName: SelectionNames.Crm.currency,
      span: 12
    });
  }

  // Add parent product for feature-offering and agent-offering
  if (productType && ([ProductType.FeatureOffering, ProductType.AgentOffering] as string[]).includes(productType)) {
    cols.push({
      name: 'parentProductTemplateId',
      type: FieldDataTypes.picklist,
      label: `Parent Product (${productType === ProductType.FeatureOffering ? 'FeatureX' : 'AgentX'})`,
      isEditable: true,
      isViewable: false,
      isDisabled: disableParentProductTemplateId,
      rules: [{ required: true }],
      options: productType === ProductType.FeatureOffering ? featureXs : agentXs,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    });
  }

  // Add remaining fields
  cols.push(
    {
      name: 'accountId',
      type: FieldDataTypes.picklist,
      label: 'Account',
      hide: true,
      isEditable: true,
      isViewable: false,
      options: accounts,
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
      options: catalogs,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'categoryId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      label: 'Category',
      options: categories,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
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
      span: 12,
      tagColor: 'red'
    }
  );

  return cols;
};

type GetPricingPriceMetadataParams = {
  hasPricing?: boolean;
  priceUoMs?: IUnitOfMeasure[];
  priceMethod?: string;
  selectionOptions?: ISelectionOptions;
};
export const getPricingPriceMetadata = ({
  priceUoMs,
  hasPricing,
  priceMethod,
  selectionOptions
}: GetPricingPriceMetadataParams) => {
  const priceMethodOptions = selectionOptions?.[SelectionNames.Setup.Pli.Subs.price_method];
  const priceTypeOptions = selectionOptions?.[SelectionNames.Setup.Pli.Subs.price_type]?.filter((item: any) =>
    priceMethod === 'oneTime'
      ? item.selectValue === priceMethod
      : priceMethod === 'recurring'
        ? item.selectValue !== 'oneTime'
        : true
  );
  const sellingFrequencyOptions = selectionOptions?.[SelectionNames.Setup.Pli.Subs.selling_frequency].filter(
    (item: any) =>
      priceMethod === 'oneTime'
        ? item.selectValue === priceMethod
        : priceMethod === 'recurring'
          ? item.selectValue !== 'oneTime'
          : true
  );

  const cols: IMetadata[] = [
    {
      name: 'rateMatrixEnabled',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Matrix Based Pricing',
      span: 6
    },
    {
      name: 'hasPricing',
      type: FieldDataTypes.checkbox,
      isEditable: true,
      isViewable: true,
      span: 6
    },
    {
      name: 'listPrice',
      type: FieldDataTypes.inputNumber,
      isEditable: true,
      isViewable: true,
      rules: hasPricing ? [{ required: true }] : [], // for some types we won't require user to enter -- enhance to make it required based on type later
      isCurrencyFormat: true,
      isColorErrorText: true,
      cellRenderer: (params: ICellRendererParams) => {
        return <Text level={2}>{formatCurrency(params.value || 0, params.data.currencyIsoCode)}</Text>;
      },
      span: 12
    },
    {
      name: 'priceMethod',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      options: priceMethodOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      selectionObjectName: SelectionNames.Setup.Pli.Subs.price_method,
      span: 12
    },
    {
      name: 'priceType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      isDisabled: priceMethod === 'oneTime',
      options: priceTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Pli.Subs.price_type,
      span: 12
    },
    {
      name: 'sellingFrequency',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      isDisabled: priceMethod === 'oneTime',
      options: sellingFrequencyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      selectionObjectName: SelectionNames.Setup.Pli.Subs.selling_frequency,
      span: 12
    },
    {
      name: 'priceUOMId',
      label: 'Price UOM',
      type: FieldDataTypes.picklist,
      hide: true,
      rules: [{ required: true }],
      isEditable: true,
      isViewable: false,
      options: priceUoMs,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'priceUOMName',
      type: FieldDataTypes.input,
      label: 'Price UOM',
      minWidth: 150,
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      name: 'allowManualAdjustments',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      span: 6
    }
  ];
  return cols;
};

type GetPricingOtherMetadataParams = {
  selectionOptions?: ISelectionOptions;
};
export const getPricingOtherMetadata = ({ selectionOptions }: GetPricingOtherMetadataParams) => {
  const adjustmentTypeOptions = selectionOptions?.[SelectionNames.Setup.Pli.Subs.adjustment_type];

  const cols: IMetadata[] = [
    {
      name: 'cost',
      type: FieldDataTypes.inputNumber,
      isEditable: true,
      isViewable: true,
      isCurrencyFormat: true,
      isColorErrorText: true,
      span: 12
    },

    {
      name: 'defaultQuantity',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      span: 12
    },
    {
      name: 'adjustmentType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      options: adjustmentTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Pli.Subs.adjustment_type,
      span: 12
    },
    {
      name: 'adjustmentValue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      span: 12
    }
  ];
  return cols;
};

export const getPricingMetadata = ({
  currencies,
  hasPricing,
  selectionOptions
}: GetPricingInformationMetadataParams & GetPricingPriceMetadataParams) => {
  return [
    ...getPricingInformationMetadata({ selectionOptions, currencies }),
    ...getPricingPriceMetadata({ hasPricing }),
    ...getPricingOtherMetadata({ selectionOptions })
  ];
};
