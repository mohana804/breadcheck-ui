import { includes, map } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

export const getCurrencyMetadata = ({
  entityDef,
  countryOptions,
  tagOptions,
  allCurrencies,
  selectionMap,
  currentCIC,
  mode
}: any) => {
  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];

  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('name'),
      minWidth: 300,
      // pinned: "left",
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'currencyIsoCode',
      type: mode === Mode.Edit || mode === Mode.Create ? FieldDataTypes.picklist : FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [
        { required: true },
        {
          validator: (rule, value) => {
            const allCodes = map(allCurrencies, (op) => op.currencyIsoCode.toLowerCase());
            const isCodeExists = includes(allCodes, value.toLowerCase());
            const isEditingDifferentCode = mode === Mode.Edit && currentCIC.toLowerCase() !== value.toLowerCase();

            if ((mode === Mode.Create && isCodeExists) || (isEditingDifferentCode && isCodeExists)) {
              return Promise.reject(new Error('This currency ISO code already exists.'));
            }

            return Promise.resolve();
          }
        }
      ],
      isViewable: true,
      label: 'Currency',
      minWidth: 300,
      // pinned: "left",
      span: 12,
      isPrimary: true,
      options: currencyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.currency
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'currencyDisplayName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('currencyDisplayName'),
      minWidth: 300,
      // pinned: "left",
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'countryName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('countryName'),
      options: countryOptions,
      optionsKeyField: 'code',
      optionsNameField: 'name',
      // rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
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
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
};

export const getExchangeRateMetadata = ({ entityDef, isoCodeOptions, tagOptions }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('name'),
      minWidth: 300,
      // pinned: "left",
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'baseCurrencyIsoCode',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('baseCurrencyIsoCode'),
      minWidth: 300,
      options: isoCodeOptions,
      optionsKeyField: 'currencyIsoCode',
      optionsNameField: 'currencyIsoCode',
      // pinned: "left",
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'targetCurrencyIsoCode',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('targetCurrencyIsoCode'),
      minWidth: 300,
      options: isoCodeOptions,
      optionsKeyField: 'currencyIsoCode',
      optionsNameField: 'currencyIsoCode',
      // pinned: "left",
      span: 12,
      tagColor: 'purple'
    },
    {
      cellClass: 'cell',
      name: 'exchangeRate',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('exchangeRate'),
      rules: [{ required: true }],
      span: 12,
      isPrimary: true
    },
    {
      cellClass: 'cell',
      name: 'effectiveDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('effectiveDate'),
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'source',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('source'),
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
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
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
