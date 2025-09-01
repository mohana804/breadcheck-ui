import { ICellRendererParams } from 'ag-grid-community';
import { includes, isEmpty } from 'lodash';

import { inputCellRenderer } from '@/components/common/table/inputCellRenderer';
import { selectCellRenderer } from '@/components/common/table/selectCellRenderer';
import { Tag } from '@/components/common2';
import { FormItemType } from '@/components/common2/form/type/form.type';
import { IMetadataV2 } from '@/types/metadata';
import { IPriceListItem, ProductType } from '@/types/setup';
import { IUnitOfMeasure } from '@/types/setup/uom';
import { IUnitOfMeasureConversion } from '@/types/setup/uomc';
import { formatCurrency } from '@/utils/currency';

// const rowActions = [
//   { name: 'Waterfall', icon: <BarChartOutlined />, color: '#2cac2c' },
//   { name: 'Adjustment', icon: <PercentageOutlined />, color: '#ffb93a' },
//   { name: 'Matrix', icon: <EditOutlined />, color: '#4442ffe0' }
// ];
export const getProductBagMetadata = ({
  uoms,
  uomcs,
  priceListItems
}: {
  uoms: IUnitOfMeasure[];
  uomcs: IUnitOfMeasureConversion[];
  priceListItems: IPriceListItem[];
}) => {
  const cols: IMetadataV2[] = [
    {
      name: 'netPrice',
      type: FormItemType.NUMBER,
      priceField: true,
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) => {
          const children = params.node?.childrenAfterGroup;
          let value = params.data?.netPrice || 0;
          if (!isEmpty(children) && !params.data.netPrice) {
            value = children?.reduce((total, child) => total + (child.data.netPrice || 0), 0) || 0;
          }
          return (
            <Tag className="text-[#146D42] bg-[#CAF0DD] font-bold rounded">
              {formatCurrency(value, params.data.currencyIsoCode)}
            </Tag>
          );
        }
      }
    },
    {
      name: 'basePrice',
      type: FormItemType.NUMBER,
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) => (
          <Tag className="text-[#146D42] bg-[#CAF0DD] font-bold rounded">
            {formatCurrency(params.value, params.data.currencyIsoCode)}
          </Tag>
        )
      }
    },
    {
      name: 'quantity',
      type: FormItemType.TEXT,
      tableColDef: {
        width: 120,
        cellRenderer: (params: ICellRendererParams) => {
          const disabled = includes(
            [
              ProductType.Feature.toLowerCase(),
              ProductType.AgentAction.toLowerCase(),
              ProductType.CustomerBundleOption.toLowerCase()
            ],
            params.data?.productType?.toLowerCase()
          );
          return inputCellRenderer({ params, field: 'quantity', type: 'number', disabled });
        }
      }
    },
    {
      name: 'sellingTerm',
      type: FormItemType.NUMBER,
      tableColDef: {
        width: 120,
        cellRenderer: (params: any) => {
          return inputCellRenderer({ params, field: 'sellingTerm', type: 'number' });
        }
      }
    },
    {
      name: 'priceUOMId',
      label: 'UOM',
      type: FormItemType.PICK_LIST,
      tableColDef: {
        width: 150,
        cellRenderer: (params: ICellRendererParams) => {
          const { priceListItemId } = params.data;
          const sourceUoMId = priceListItems.find((pli) => pli.id === priceListItemId)?.priceUOMId ?? '';
          const sourceUoM = uoms.find((e) => e.id === sourceUoMId)?.measureUoM;
          const options = uomcs
            .filter((UoMC: IUnitOfMeasureConversion) => UoMC.sourceUoM === sourceUoM)
            .map((UoMc) => {
              const targetUoM = uoms.find((e) => e.measureUoM === UoMc.targetUoM);
              const middleChar = UoMc.expression.replace('source', '').replace('value', '').trim();

              return {
                value: targetUoM?.id,
                label: `${UoMc.sourceUoM} ${middleChar} ${UoMc.targetUoM} = ${UoMc.value}`
              };
            });
          return selectCellRenderer({
            field: 'priceUOMId',
            params,
            options,
            optionsKeyField: 'value',
            optionsNameField: 'label',
            onChange: (e) => {
              const value = e.target.value;
              const priceUOMName = uoms.find((e) => e.id === value)?.name;
              params.node.setData({ ...params.node.data, priceUOMId: value, priceUOMName });
            }
          });
        }
      }
    },
    { name: 'sellingFrequency', type: FormItemType.TEXT },
    { name: 'startDate', type: FormItemType.DATE },
    { name: 'endDate', type: FormItemType.DATE }
  ];
  return cols;
};
