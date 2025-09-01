import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';
import { IPriceProfile } from '@/types/setup';

export const getPriceBookCatalogMetadata = ({ priceProfileOptions }: { priceProfileOptions: IPriceProfile[] }) => {
  const cols: IMetadata[] = [
    {
      name: 'priceProfileId',
      type: FieldDataTypes.picklist,
      label: 'Price Profile',
      hide: true,
      isEditable: true,
      isViewable: false,
      rules: [{ required: true, message: 'Please Select a Profile' }],
      options: priceProfileOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];
  return cols;
};
