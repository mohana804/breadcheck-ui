import { startCase, map } from 'lodash';

import { SelectionNames } from '@/constants/selection';

export const mapPickListOptions = (options: string[]) => {
  return map(options, (option) => ({ id: option, name: startCase(option) }));
};

export const getStepOptions = (selectionMap: any, field?: string) => {
  const scopeOptions = selectionMap?.[SelectionNames.Setup.Pl.scope];
  const categoryOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.category];
  const pliOptions = selectionMap?.[SelectionNames.Setup.PriceProfile.pli];
  const profileOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.profile_method];
  const costProfileOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.cost_profile_method];

  if (field) {
    switch (field) {
      case 'scope':
        return scopeOptions;
      case 'priceSetting':
        return categoryOptions;
      case 'pliField':
      case 'PLI':
        return pliOptions;
      case 'price':
        return profileOptions;
      case 'cost':
        return costProfileOptions;
      default:
        return [];
    }
  }

  return profileOptions;
};

export const getOperatorByPricingSetting = (pricingSetting: string) => {
  const map: Record<string, { operator: string; value: string }> = {
    PLI: { operator: '>', value: '0' },
    manual: { operator: '!=', value: 'NULL' },
    netPrice: { operator: '!=', value: 'NULL' },
    unitPrice: { operator: '!=', value: 'NULL' },
    price_recipe: { operator: '!=', value: 'NULL' },
    rollup_of_option_prices: { operator: '==', value: '0' }
  };

  return map[pricingSetting] || null;
};
