import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getProductMetadata = ({ productCodes, productCode }: { productCode?: string; productCodes: string[] }) => {
  const codesKeyValue = productCodes.map((code) => ({
    key: code,
    value: code
  }));

  const cols: IMetadata[] = [
    {
      type: FieldDataTypes.input,
      name: 'name',
      label: 'Product Name',
      rules: [{ required: true }],
      isEditable: true,
      isViewable: true,
      span: 12
    },
    {
      name: 'productCode',
      type: FieldDataTypes.picklistTag,
      isViewable: true,
      isEditable: true,
      rules: [
        { required: true },
        {
          validator: (rule, value) => {
            const allCodes = codesKeyValue.map((code) => code.value);
            if (allCodes.includes(value[0]) && value[0] !== productCode) {
              return Promise.reject(new Error('This product code already exists.'));
            }
            return Promise.resolve();
          }
        }
      ],
      options: codesKeyValue,
      optionsKeyField: 'key',
      optionsNameField: 'value',
      maxOptionCount: 1,
      span: 12
    },
    {
      type: FieldDataTypes.textArea,
      name: 'description',
      isViewable: true,
      isEditable: true,
      span: 24
    },
    {
      type: FieldDataTypes.checkbox,
      name: 'hasattributes',
      label: 'Has Attributes',
      isViewable: true,
      isEditable: true,
      span: 24
    }
  ];
  return cols;
};
