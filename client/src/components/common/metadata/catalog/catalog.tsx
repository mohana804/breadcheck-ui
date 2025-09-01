/* eslint-disable no-unused-vars */
import { PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { ICellRendererParams } from 'ag-grid-community';
import { Button, Flex, Tag } from 'antd';
import { startCase } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IContract } from '@/types/clm';
import { IKvTag, IMetadata } from '@/types/common';
import { IAccount } from '@/types/crm/account';
import { IPriceListItem, IProduct, ProductType } from '@/types/setup';
import { formatCurrency } from '@/utils/currency';

import { cfeStatusOptions, classificationL1Options, classificationL2Options, classificationL3Options } from '../setup';

export const getCatalogCategoryMetadata = ({
  currencyOptions,
  accountOptions
}: {
  currencyOptions?: any[];
  accountOptions?: IAccount[];
}) => {
  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Name',
      pinned: 'left',
      minWidth: 180,
      span: 24,
      isMasterDetail: true
    },
    {
      name: 'accountId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: false,
      label: 'Account',
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    },
    {
      name: 'accountName',
      type: FieldDataTypes.input,
      isEditable: false,
      isViewable: true,
      span: 24
    },
    {
      name: 'currencyIsoCode',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      label: 'Currency',
      options: currencyOptions,
      optionsKeyField: 'currencyIsoCode',
      optionsNameField: 'currencyIsoCode',
      selectionObjectName: SelectionNames.Crm.currency,
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'version',
      type: FieldDataTypes.inputNumber,
      isEditable: true,
      isViewable: true,
      span: 24
    }
  ];
  return [...cols];
};

export const getCatalogProductMetadata = ({
  accountOptions,
  categoryOptions,
  entityDef,
  kvTagOptions,
  valuesOptions
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      canFilter: true,
      label: 'Name',
      span: 12
    },
    {
      name: 'productCode',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      canFilter: true,
      label: 'Product Code',
      span: 12
    },
    {
      name: 'clp',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'CLP',
      span: 12
    },
    {
      name: 'type',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Type',
      span: 12
    },
    {
      name: 'status',
      canFilter: true,
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Status',
      options: cfeStatusOptions,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12
    },
    {
      name: 'accountId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: false,
      label: 'Account',
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      canFilter: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'classificationL1',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      canFilter: true,
      label: nameLabelMap?.get('classificationL1'),
      options: classificationL1Options,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12,
      tagColor: 'blue'
    },
    {
      cellClass: 'cell',
      name: 'classificationL2',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      canFilter: true,
      label: nameLabelMap?.get('classificationL2'),
      options: classificationL2Options,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12,
      tagColor: 'orange'
    },
    {
      cellClass: 'cell',
      name: 'classificationL3',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      canFilter: true,
      label: nameLabelMap?.get('classificationL3'),
      options: classificationL3Options,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'categoryName',
      type: FieldDataTypes.picklist,
      hide: true,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      label: 'Category',
      options: categoryOptions,
      optionsKeyField: 'name',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'kvTags',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: true,
      canFilter: true,
      label: 'Key and Value',
      options: kvTagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'kvValue',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: true,
      canFilter: true,
      label: '',
      options: valuesOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];
  return [...cols];
};

export const getCatalogMetadata = ({
  accountOptions,
  contractOptions,
  isMasterPriceBookDisabled,
  kvTagOptions,
  valuesOptions
}: {
  accountOptions?: IAccount[];
  contractOptions?: IContract[];
  isMasterPriceBookDisabled?: boolean;
  kvTagOptions?: IKvTag[];
  valuesOptions?: any[];
}) => {
  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Name',
      // pinned: 'left',
      // minWidth: 180,
      span: 18
    },
    {
      name: 'masterPriceBook',
      type: FieldDataTypes.checkbox,
      isDisabled: isMasterPriceBookDisabled,
      isEditable: true,
      isViewable: true,
      label: 'Is Master',
      span: 6
    },
    {
      name: 'accountId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: false,
      label: 'Account',
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'accountName',
      type: FieldDataTypes.input,
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      name: 'contractId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: false,
      label: 'Contract',
      options: contractOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'contractName',
      type: FieldDataTypes.input,
      isEditable: false,
      isViewable: true,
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
      name: 'status',
      type: FieldDataTypes.input,
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      name: 'fileDate',
      type: FieldDataTypes.date,
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'rank',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Rank',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'version',
      type: FieldDataTypes.inputNumber,
      isEditable: true,
      isViewable: true,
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
      options: valuesOptions,
      keyOptions: kvTagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols];
};

type RowDataFormat = {
  product: IProduct;
  priceListItem: IPriceListItem;
};

export const getCatalogListViewMetadata = (_params: {
  onAddProduct: (data: RowDataFormat) => void;
  onConfigProduct: (data: RowDataFormat) => void;
}) => {
  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      isEditable: false,
      isViewable: true,
      cellRenderer: (params: ICellRendererParams) => params.data.product.name
    },
    {
      name: 'productType',
      type: FieldDataTypes.picklist,
      isEditable: false,
      isViewable: true,
      cellRenderer: (params: ICellRendererParams) => <Tag>{startCase(params.data.priceListItem.productType)}</Tag>
    },
    {
      name: 'quantity',
      type: FieldDataTypes.inputNumber,
      isEditable: false,
      isViewable: true,
      cellRenderer: (params: ICellRendererParams) => params.data.priceListItem.defaultQuantity
    },
    {
      name: 'listPrice',
      type: FieldDataTypes.inputNumber,
      isEditable: false,
      isViewable: true,
      cellRenderer: (params: ICellRendererParams) => (
        <>{formatCurrency(params.data.priceListItem.listPrice, params.data.priceListItem.currencyIsoCode)}</>
      )
    },
    {
      name: 'action',
      type: FieldDataTypes.text,
      isEditable: false,
      isViewable: true,
      cellRenderer: (params: ICellRendererParams) => {
        const hasAttribute = params.data.product.hasattributes;
        const isBundle = params.data.priceListItem.productType.toLowerCase() === ProductType.Bundle.toLowerCase();

        return (
          <Flex>
            <Button
              type="text"
              icon={
                hasAttribute || isBundle ? (
                  <SettingOutlined className="text-[12px]" />
                ) : (
                  <PlusOutlined className="text-[12px]" />
                )
              }
              className="size-[20px] rounded-full p-[2px]"
              style={{ background: '#52C41A', color: 'white' }}
              onClick={() => {
                if (hasAttribute || isBundle) {
                  _params.onConfigProduct(params.data);
                } else {
                  _params.onAddProduct(params.data);
                }
              }}
            />
          </Flex>
        );
      }
    }
  ];

  return cols;
};
