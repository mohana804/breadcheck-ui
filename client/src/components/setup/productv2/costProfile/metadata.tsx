import { ICellRendererParams } from 'ag-grid-community';
import { Select as AntSelect } from 'antd';

import { FormItemType } from '@/components/common2/form/type/form.type';
import Select from '@/components/custom/Select';
import { IMetadataV2 } from '@/types/metadata';
import { IProduct } from '@/types/setup';

export const getCostProfilePricePointTableMetadata = (
  familiesMapProducts?: Record<string, IProduct[]>
): IMetadataV2[] => {
  const metadata: IMetadataV2[] = [
    { name: 'pricePoint', type: FormItemType.TEXT },
    { name: 'productFamily', type: FormItemType.TEXT },
    {
      name: 'products',
      type: FormItemType.PICK_LIST,
      tableColDef: {
        flex: 1,
        cellRenderer: (params: ICellRendererParams) => {
          const { scopeValue, products, productOptions } = params.data;
          return (
            <Select
              size="small"
              mode="multiple"
              value={products}
              onChange={(value) => {
                params.node.setDataValue('products', value);
              }}
            >
              {(familiesMapProducts?.[scopeValue] ?? productOptions)?.map(({ id, name }: IProduct) => (
                <AntSelect.Option key={id} value={id}>
                  {name}
                </AntSelect.Option>
              ))}
            </Select>
          );
        }
      }
    }
  ];

  return metadata;
};
