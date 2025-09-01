import { EditOutlined, PlusCircleFilled } from '@ant-design/icons';
import { Tooltip } from 'antd';
import { includes, map } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
// import { CrmType } from '@/constants/enums';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';

import { cfeStatusOptions } from '../../setup';

export const getCustomerBundleMetadata = ({
  currentPM,
  id,
  productCode,
  codeOptions,
  selectionMap,
  contractOptions,
  accountOptions,
  catalogOptions,
  categoryOptions,
  currencyOptions,
  onClickAddCategory,
  onClickAddCatalog,
  onEditCategory,
  currentCategoryId,
  currentStatus
}: any) => {
  const priceMethodOptions = selectionMap?.[SelectionNames.Setup.Pli.Subs.price_method];
  const sellingFrequencyOptions = selectionMap?.[SelectionNames.Setup.Pli.Subs.selling_frequency].filter((item: any) =>
    currentPM === 'oneTime'
      ? item.selectValue === currentPM
      : currentPM === 'recurring'
        ? item.selectValue !== 'oneTime'
        : true
  );

  const cols: IMetadata[] = [
    {
      name: 'productName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true, message: 'Please Enter a Product Name' }],
      isViewable: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productCode',
      type: FieldDataTypes.picklistTag,
      hide: true,
      isEditable: true,
      rules: [
        { required: true },
        {
          validator: (rule, value) => {
            const allCodes = map(codeOptions, (op) => op.value);
            if (!id && includes(allCodes, value[0]) && value[0] !== productCode) {
              return Promise.reject(new Error('This product code already exists.'));
            }
            return Promise.resolve();
          }
        }
      ],
      isViewable: true,
      options: codeOptions,
      optionsKeyField: 'key',
      optionsNameField: 'value',
      maxOptionCount: 1,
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
      rules: [{ required: true, message: 'Please Select an Account' }],
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Status',
      options: cfeStatusOptions,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      rules: [{ required: true, message: 'Please Select a Status' }],
      span: 12
    },
    // {
    //   cellClass: 'cell',
    //   name: 'accountName',
    //   type: FieldDataTypes.input,
    //   hide: false,
    //   isEditable: false,
    //   isRelatedEntity: true,
    //   isViewable: true,
    //   pathToObject: RouteNames.Crm.account,
    //   relatedEntityId: 'accountId',
    //   relatedEntityType: CrmType.accounts,
    //   span: 12
    // },
    {
      name: 'catalogId',
      type: FieldDataTypes.picklist,
      label: 'Catalog',
      labelRenderer: (
        <>
          Catalog
          {onClickAddCatalog && (
            <Tooltip className="ml-2 cursor-pointer" title="Add Catalog">
              <PlusCircleFilled style={{ color: 'blue', fontSize: 16 }} onClick={onClickAddCatalog} />
            </Tooltip>
          )}
        </>
      ),
      hide: true,
      isEditable: true,
      isViewable: false,
      isDisabled: currentStatus === 'Productized',
      rules: [{ required: true, message: 'Please Select an Catalog' }],
      options: catalogOptions,
      optionsKeyField: 'catalogId',
      optionsNameField: 'catalogName',
      span: 12
    },
    {
      name: 'categoryId',
      label: 'Category',
      labelRenderer: (
        <>
          Category
          <Tooltip className="ml-2 cursor-pointer" title="Add Category">
            <PlusCircleFilled style={{ color: 'blue', fontSize: 16 }} onClick={onClickAddCategory} />
          </Tooltip>
          {currentCategoryId && (
            <Tooltip className="ml-2 cursor-pointer" title="Edit Category">
              <EditOutlined style={{ color: 'blue', fontSize: 16 }} onClick={onEditCategory} />
            </Tooltip>
          )}
        </>
      ),
      type: FieldDataTypes.picklist,
      hide: true,
      rules: [{ required: true, message: 'Please Select a Category' }],
      isEditable: true,
      isViewable: true,
      options: categoryOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      relatedEntityType: 'category',
      isRelatedEntity: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'currencyId',
      type: FieldDataTypes.picklist,
      hide: false,
      // isDisabled: true,
      isEditable: true,
      isViewable: true,
      label: 'Currency',
      tagColor: 'blue',
      options: currencyOptions,
      optionsKeyField: 'id',
      optionsNameField: 'currencyIsoCode',
      rules: [{ required: true, message: 'Please Select a Currency' }],
      selectionObjectName: SelectionNames.Crm.currency,
      span: 12
    },
    {
      name: 'contractId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      label: 'Contract',
      options: contractOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'validityDate',
      type: FieldDataTypes.date,
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'clp',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'CLP',
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true,
      rules: [{ required: true, message: 'Please Enter a CLP value' }]
    },
    {
      name: 'type',
      type: FieldDataTypes.radio,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: 'Price Type',
      options: [
        { value: 'rollUp', label: 'Roll Up' },
        { value: 'rollDown', label: 'Roll Down' }
      ],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priceMethod',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Price Method',
      options: priceMethodOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      selectionObjectName: SelectionNames.Setup.Pli.Subs.price_method,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sellingFrequency',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      isDisabled: currentPM === 'oneTime',
      label: 'Selling Frequency',
      options: sellingFrequencyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      selectionObjectName: SelectionNames.Setup.Pli.Subs.selling_frequency,
      span: 12
    },
    {
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: 'Active',
      span: 12
    }
  ];
  return cols;
};
