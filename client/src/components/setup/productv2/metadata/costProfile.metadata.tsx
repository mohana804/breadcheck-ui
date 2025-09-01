import { ICellRendererParams } from 'ag-grid-community';
import { Tag } from 'antd';

import { inputCellRenderer } from '@/components/common/table/inputCellRenderer';
import { selectCellRenderer } from '@/components/common/table/selectCellRenderer';
import { FormItemType } from '@/components/common2/form/type/form.type';
import { ICurrency } from '@/types/metabench/currency';
import { IMetadataV2 } from '@/types/metadata';
import { IProduct } from '@/types/setup';
import { IUnitOfMeasure } from '@/types/setup/uom';
import { formatCurrency } from '@/utils/currency';

export const getCostComponentMetadata = (params: {
  fullEdit?: boolean;
  uoms: IUnitOfMeasure[];
  products: IProduct[];
  priceType?: string;
  currencies: ICurrency[];
}) => {
  const { currencies, uoms, products, priceType, fullEdit } = params;
  const priceTypeOptions = [
    { value: 'discrete', label: 'Discrete' },
    { value: 'range', label: 'Range' }
  ];

  const metadata: IMetadataV2[] = [
    {
      name: 'name',
      type: FormItemType.TEXT,
      formItemProps: { span: 8, rules: [{ required: true }] },
      tableColDef: { pinned: 'left' }
    },
    {
      name: 'productId',
      label: 'Product',
      type: FormItemType.PICK_LIST,
      formItemProps: { span: 8, options: products, optionsKeyField: 'id', optionsNameField: 'name' }
    },
    {
      name: 'uomId',
      label: 'Price UOM',
      type: FormItemType.PICK_LIST,
      formItemProps: {
        span: 8,
        rules: [{ required: true }],
        options: uoms,
        optionsKeyField: 'id',
        optionsNameField: 'name'
      },
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) =>
          params.data && fullEdit ? selectCellRenderer({ params, field: 'uomId', options: uoms }) : undefined
      }
    },
    {
      name: 'usage',
      type: FormItemType.NUMBER,
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) =>
          params.data ? inputCellRenderer({ params, field: 'usage' }) : undefined
      },
      formItemProps: { span: 8, rules: [{ required: true }] }
    },
    {
      name: 'price',
      type: FormItemType.NUMBER,
      tableColDef: {
        cellRenderer: (params: any) => {
          if (!params.data) return undefined;
          if (fullEdit) return inputCellRenderer({ params, field: 'price' });

          return (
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
              {formatCurrency(params.value, params.data?.currencyIsoCode)}
            </Tag>
          );
        }
      },
      formItemProps: { span: 8, rules: [{ required: true }] }
    },
    {
      name: 'currencyId',
      label: 'Currency',
      type: FormItemType.PICK_LIST,
      formItemProps: {
        span: 8,
        rules: [{ required: true }],
        options: currencies,
        optionsKeyField: 'id',
        optionsNameField: 'currencyIsoCode'
      },
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) =>
          params.data && fullEdit
            ? selectCellRenderer({
                params,
                field: 'currencyId',
                options: currencies,
                optionsNameField: 'currencyIsoCode'
              })
            : undefined
      }
    },
    {
      name: 'factor',
      type: FormItemType.NUMBER,
      formItemProps: { span: 8 },
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) =>
          params.data && fullEdit ? inputCellRenderer({ params, field: 'factor' }) : undefined
      }
    },
    {
      name: 'priceType',
      type: FormItemType.PICK_LIST,
      formItemProps: { span: 8, options: priceTypeOptions },
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) =>
          params.data && fullEdit
            ? selectCellRenderer({
                params,
                field: 'priceType',
                options: priceTypeOptions,
                optionsKeyField: 'value',
                optionsNameField: 'label'
              })
            : undefined
      }
    }
  ];

  if (priceType === 'discrete') {
    metadata.push({
      name: 'price',
      type: FormItemType.NUMBER,
      formItemProps: { span: 8 },
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) =>
          params.data && fullEdit
            ? selectCellRenderer({ params, field: 'price', options: uoms, optionsNameField: 'currencyIsoCode' })
            : '--'
      }
    });
  } else if (priceType === 'range') {
    const rangeTypeOptions = [
      { value: 'Tier', label: 'Tier' },
      { value: 'Slab', label: 'Slab' }
    ];
    metadata.push({
      name: 'rangeType',
      type: FormItemType.PICK_LIST,
      formItemProps: {
        span: 8,
        options: rangeTypeOptions
      },
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) =>
          params.data && fullEdit
            ? selectCellRenderer({
                params,
                field: 'rangeType',
                options: rangeTypeOptions,
                optionsKeyField: 'value',
                optionsNameField: 'label'
              })
            : '--'
      }
    });
  }

  return metadata;
};
