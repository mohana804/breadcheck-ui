import { DownloadOutlined } from '@ant-design/icons';
import { ICellRendererParams } from 'ag-grid-community';
import { Button } from 'antd';
import { map, startCase } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getSOWMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Name',
      minWidth: 210,
      span: 12
    },
    {
      cellClass: 'pr-7',
      name: 'quantity',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      span: 12,
      cellRenderer: (params: ICellRendererParams) => {
        return (
          <input
            type="number"
            className="quantity-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            value={params.value}
            onInput={(e) =>
              params.node.setData({ ...params.node.data, quantity: Number((e.target as HTMLInputElement).value) })
            }
          />
        );
      }
    },
    {
      cellClass: 'pr-7',
      name: 'listPrice',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'List Price',
      span: 12,
      cellRenderer: (params: ICellRendererParams) => {
        return (
          <input
            type="number"
            className="quantity-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            value={params.value}
            onInput={(e) =>
              params.node.setData({ ...params.node.data, listPrice: Number((e.target as HTMLInputElement).value) })
            }
          />
        );
      }
    },
    {
      name: 'netPrice',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Net Price',
      span: 12,
      cellRenderer: (params: ICellRendererParams) => {
        return `${Number(params.data?.listPrice) * Number(params.data?.quantity)}`;
      }
    }
  ];
  return cols;
};

export const getLineItemMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'productName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('productName'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 210,
      span: 12
    },
    {
      name: 'productType',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('productType'),
      span: 12
    },
    {
      name: 'sellingFrequency',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('sellingFrequency'),
      span: 12
    },
    {
      name: 'priceType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('priceType'),
      span: 12
    },
    {
      name: 'model',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('model'),
      span: 12
    },
    {
      name: 'quantity',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('quantity'),
      span: 12
    },
    {
      name: 'priceMethod',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('priceMethod'),
      span: 12
    },
    {
      name: 'listPrice',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('listPrice'),
      span: 12
    },
    {
      name: 'basePrice',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('basePrice'),
      span: 12
    },
    {
      name: 'extendedPrice',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('extendedPrice'),
      span: 12
    },
    {
      name: 'netPrice',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('netPrice'),
      span: 12,
      isCurrencyFormat: true
    },
    {
      name: 'netUnitPrice',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('netUnitPrice'),
      span: 12,
      isCurrencyFormat: true
    },
    {
      name: 'currencyIsoCode',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Currency',
      span: 12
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
      name: 'quoteId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('quoteId'),
      span: 12
    },
    {
      name: 'quoteName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('quoteName'),
      span: 12
    },
    {
      name: 'configurationId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('configurationId'),
      span: 12
    },
    {
      name: 'parentConfigurationId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('parentConfigurationId'),
      span: 12
    },
    {
      name: 'sheetId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('sheetId'),
      span: 12
    },
    {
      name: 'sheetName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('sheetName'),
      span: 12
    },
    {
      name: 'sellingTerm',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('sellingTerm'),
      span: 12
    },
    {
      name: 'priceUOM',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('priceUOM'),
      span: 12
    },
    {
      name: 'baseExtendedPrice',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('baseExtendedPrice'),
      span: 12
    },
    {
      name: 'isoptionPriceIncluded',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('isoptionPriceIncluded'),
      span: 12
    },
    {
      name: 'estimatedTaxes',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('estimatedTaxes'),
      span: 12
    },
    {
      name: 'shippingFee',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('shippingFee'),
      span: 12
    },
    {
      name: 'currencyId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('currencyId'),
      span: 12
    },
    {
      name: 'currencyName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('currencyName'),
      span: 12
    },
    {
      name: 'productId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('productId'),
      span: 12
    },
    {
      name: 'priceListItemId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('priceListItemId'),
      span: 12
    },
    {
      name: 'priceListItemName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('priceListItemName'),
      span: 12
    },
    {
      name: 'adjustedNetPrice',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('adjustedNetPrice'),
      span: 12
    },
    {
      name: 'adjustmentType',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('adjustmentType'),
      span: 12
    },
    {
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
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('createdDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalPrice',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('totalPrice'),
      span: 12
    },
    {
      name: 'newNetPrice',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('newNetPrice'),
      span: 12
    },
    {
      name: 'deltaPrice',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('deltaPrice'),
      span: 12
    },
    {
      name: 'optionPrice',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('optionPrice'),
      span: 12
    },
    {
      name: 'oldNetPrice',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('oldNetPrice'),
      span: 12
    },
    {
      name: 'contractId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('contractId'),
      span: 12
    },
    {
      name: 'contractName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('contractName'),
      span: 12
    },
    {
      name: 'contractLineitem',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('contractLineitem'),
      span: 12
    }
  ];
  return cols;
};
export const getDocumentsMetadata = (handleDownload: any, onStatusChnage?: any, statusOptions?: any[]) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      cellRenderer: (params: any) => {
        return (
          <div>
            <Button
              icon={<DownloadOutlined style={{ fontSize: '15px' }} />}
              onClick={() => handleDownload(params?.data)}
            >
              {params?.data?.displayName || params?.data?.templateName}
            </Button>
          </div>
        );
      },
      name: 'templateName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Document',
      pinned: 'left',
      minWidth: 150,
      span: 12
    },
    {
      name: 'fileType',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'File Type',
      span: 12,
      minWidth: 10,
      tagColor: 'purple'
    },
    {
      name: 'documentType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Document Type',
      span: 12
    },
    {
      name: 'version',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Version',
      span: 12,
      minWidth: 30,
      tagColor: 'purple'
    },
    {
      cellRenderer: (params: ICellRendererParams) => {
        const status = params.data?.status;
        const found = statusOptions?.find((op) => op.selectValue === status);
        return (
          <select
            onChange={(e) => onStatusChnage(e?.target?.value, params?.data)}
            className="quantity-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            value={status}
          >
            <option value="--Empty--">{found ? '--Empty--' : startCase(status)}</option>
            {map(statusOptions, (op) => (
              <option key={op.selectValue} value={op.selectValue}>
                {op.displayName}
              </option>
            ))}
          </select>
        );
      },
      name: 'status',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Status',
      span: 12,
      tagColor: 'purple'
    },
    {
      name: 'createdBy',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Created By',
      span: 12
    },
    {
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Created On',
      span: 12
    }
  ];
  return cols;
};
