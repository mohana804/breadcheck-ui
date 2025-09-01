import { FormItemType } from '@/components/common2/form/type/form.type';
import { IMetadataV2 } from '@/types/metadata';

export const getMinimalMatrixMetadata = () => {
  const metadata: IMetadataV2[] = [
    { name: 'name', type: FormItemType.TEXT }
    // { name: 'productName', type: FormItemType.TEXT, formItemProps: { disabled: true } }
  ].map((f) => ({ ...f, formItemProps: { rules: [{ required: true }] } }));
  return metadata;
};
