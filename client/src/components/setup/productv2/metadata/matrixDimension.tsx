import { ICellRendererParams } from 'ag-grid-community';
import { SelectProps } from 'antd';
import { isEmpty } from 'lodash';

import { FormItemType } from '@/components/common2/form/type/form.type';
import { Tag } from '@/components/common2/Tag';
import { EntityNames } from '@/constants/entity';
import { IMetadataV2 } from '@/types/metadata';

type GetMatrixDimensionMetadataParams = {
  dimensionObject: string;
  dimensionFields: { id: string; name: string }[];
  dimensionObjects: { displayName: string; selectValue: string }[];
};
export const getMatrixDimensionMetadata = (params?: GetMatrixDimensionMetadataParams) => {
  const metadata: IMetadataV2[] = [
    { name: 'name', type: FormItemType.TEXT, tableColDef: { checkboxSelection: true, headerCheckboxSelection: true } },
    {
      name: 'dimensionObject',
      type: FormItemType.PICK_LIST,
      formItemProps: {
        options: params?.dimensionObjects,
        optionsKeyField: 'selectValue',
        optionsNameField: 'displayName'
      }
    },
    {
      name: 'dimensionFields',
      type: FormItemType.PICK_LIST,
      hideFromForm: params?.dimensionObject === EntityNames.Setup.attribute,
      formItemProps: {
        span: 24,
        options: params?.dimensionFields,
        componentProps: { mode: 'tags' } as SelectProps,
        optionsKeyField: 'id',
        optionsNameField: 'name'
      },
      tableColDef: {
        cellRenderer: ({ data }: ICellRendererParams) =>
          !isEmpty(data.dimensionFields)
            ? data.dimensionFields.map((f: string) => (
                <Tag key={f} color="processing">
                  {f}
                </Tag>
              ))
            : '-'
      }
    }
  ];

  return metadata;
};
