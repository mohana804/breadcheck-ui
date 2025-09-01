import { FormItemType } from '@/components/common2/form/type/form.type';
import { getProductCodeMetadata } from '@/components/common2/form/util';
import { SelectionNames } from '@/constants/selection';
import { ICurrency } from '@/types/metabench/currency';
import { ISelectionOptions } from '@/types/metabench/metabench';
import { IMetadataV2 } from '@/types/metadata';
import { ProductModelType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IUnitOfMeasure } from '@/types/setup/uom';

type GetSimpleProductMetadataParams = {
  uoms: IUnitOfMeasure[];
  model: string;
  currencies: ICurrency[];
  productCode: string;
  productCodes: string[];
  productTypes?: { displayName: string; selectValue: string }[];
  attributeGroups: IGroupTemplate[];
  selectionOptions: ISelectionOptions;
};

export const getSimpleProductMetadata = ({
  uoms,
  model,
  currencies,
  productCode,
  productCodes,
  productTypes,
  attributeGroups,
  selectionOptions
}: GetSimpleProductMetadataParams) => {
  const _productTypes = productTypes ?? selectionOptions[SelectionNames.Setup.Product.type];
  const sellingFrequencies = selectionOptions[SelectionNames.Setup.Pli.Subs.selling_frequency]?.filter((item: any) =>
    model === ProductModelType.Consumption ? item.selectValue === 'oneTime' : true
  );

  const items: IMetadataV2[] = [
    { name: 'name', type: FormItemType.TEXT },
    { name: 'hasattributes', type: FormItemType.CHECKBOX, formItemProps: { span: 4 } },
    { name: 'hasPricing', type: FormItemType.CHECKBOX, formItemProps: { span: 4 } },
    { name: 'rateMatrixEnabled', type: FormItemType.CHECKBOX, formItemProps: { span: 4 } },
    getProductCodeMetadata(productCodes, productCode),
    {
      name: 'model',
      type: FormItemType.PICK_LIST,
      formItemProps: {
        options: selectionOptions[SelectionNames.Setup.Product.model],
        optionsKeyField: 'selectValue',
        optionsNameField: 'displayName'
      }
    },
    {
      name: 'productType',
      type: FormItemType.PICK_LIST,
      formItemProps: { options: _productTypes, optionsKeyField: 'selectValue', optionsNameField: 'displayName' }
    },
    {
      name: 'sellingFrequency',
      type: FormItemType.PICK_LIST,
      formItemProps: { options: sellingFrequencies, optionsKeyField: 'selectValue', optionsNameField: 'displayName' }
    },
    {
      name: 'currencyId',
      type: FormItemType.PICK_LIST,
      label: 'Currency',
      formItemProps: {
        options: currencies,
        optionsKeyField: 'id',
        optionsNameField: 'currencyIsoCode'
      }
    },
    { name: 'listPrice', type: FormItemType.NUMBER },
    {
      name: 'priceUOMId',
      label: 'Price UoM',
      type: FormItemType.PICK_LIST,
      formItemProps: { options: uoms, optionsKeyField: 'id', optionsNameField: 'name' }
    },
    {
      name: 'attributeGroups',
      type: FormItemType.PICK_LIST,
      formItemProps: {
        options: attributeGroups,
        optionsKeyField: 'id',
        optionsNameField: 'name',
        componentProps: { mode: 'tags' }
      }
    }
  ];
  return items.map((f) => ({
    ...f,
    formItemProps: {
      ...f.formItemProps,
      rules: ['hasPricing', 'hasattributes', 'listPrice', 'rateMatrixEnabled', 'attributeGroups'].includes(
        f.name as string
      )
        ? []
        : [{ required: true }]
    }
  })) as IMetadataV2[];
};

export const getTxAgentXMetadata = ({
  uoms,
  currencies,
  selectionOptions,
  formValues // Add formValues parameter to access current form state
}: {
  uoms: IUnitOfMeasure[];
  currencies: ICurrency[];
  selectionOptions: ISelectionOptions;
  formValues?: Record<string, any>; // Optional parameter for form values
}) => {
  const items: IMetadataV2[] = [
    {
      name: 'name',
      type: FormItemType.TEXT,
      label: 'Agent Name'
    },
    {
      name: 'priceUOMId',
      label: 'Price UoM',
      type: FormItemType.PICK_LIST,
      formItemProps: {
        options: uoms,
        optionsKeyField: 'id',
        optionsNameField: 'name'
      }
    },
    {
      name: 'sellingFrequency',
      type: FormItemType.PICK_LIST,
      formItemProps: {
        options: selectionOptions[SelectionNames.Setup.Pli.Subs.selling_frequency],
        optionsKeyField: 'selectValue',
        optionsNameField: 'displayName'
      }
    },
    {
      name: 'transactionUnit',
      type: FormItemType.PICK_LIST,
      formItemProps: {
        options: selectionOptions[SelectionNames.Setup.Pli.Subs.transaction_unit],
        optionsKeyField: 'selectValue',
        optionsNameField: 'displayName'
      }
    }
  ];

  // Conditionally add currency field only if transactionUnit is 'currency'
  const transactionUnit = formValues?.transactionUnit;
  console.log('Current transactionUnit:', transactionUnit); // Debug log

  const shouldShowCurrency =
    transactionUnit === 'currency' ||
    transactionUnit === 'Currency' ||
    transactionUnit === 'CURRENCY' ||
    (typeof transactionUnit === 'string' && transactionUnit.toLowerCase().includes('currency'));

  console.log('Should show currency:', shouldShowCurrency); // Debug log

  if (shouldShowCurrency) {
    items.push({
      name: 'currencyId',
      type: FormItemType.PICK_LIST,
      label: 'Currency',
      formItemProps: {
        span: 4,
        options: currencies,
        optionsKeyField: 'id',
        optionsNameField: 'currencyIsoCode'
      }
    });
  }

  return items.map((f) => ({
    ...f,
    formItemProps: {
      span: 5, // Back to span 5 for the 4 fields in first row
      ...f.formItemProps,
      rules: ['hasPricing', 'hasattributes', 'listPrice', 'rateMatrixEnabled', 'attributeGroups'].includes(
        f.name as string
      )
        ? []
        : [{ required: true }]
    }
  })) as IMetadataV2[];
};
