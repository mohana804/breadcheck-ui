import { FormItemType } from '@/components/common2/form/type/form.type';
import { ICurrency } from '@/types/metabench/currency';
import { IMetadataV2 } from '@/types/metadata';
import { IUnitOfMeasure } from '@/types/setup/uom';

export const getConsumptionRuleMetadata = ({
  uoms,
  currencies
}: {
  uoms: IUnitOfMeasure[];
  currencies: ICurrency[];
}) => {
  const metadata: IMetadataV2[] = [
    { name: 'model', type: FormItemType.TEXT },
    {
      name: 'uomId',
      type: FormItemType.PICK_LIST,
      label: 'UOM',
      tableColDef: { flex: 1 },
      formItemProps: { options: uoms, optionsKeyField: 'id', optionsNameField: 'name' }
    },
    {
      name: 'currencyId',
      type: FormItemType.PICK_LIST,
      label: 'Currency',
      formItemProps: {
        options: currencies,
        optionsKeyField: 'id',
        optionsNameField: 'currencyIsoCode'
      }
    },
    { name: 'price', type: FormItemType.NUMBER },
    { name: 'totalCredit', type: FormItemType.NUMBER },
    { name: 'validFrom', type: FormItemType.DATE },
    { name: 'validTo', type: FormItemType.DATE }
  ];
  return metadata;
};
