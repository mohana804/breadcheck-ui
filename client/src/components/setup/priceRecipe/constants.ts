import { Condition, IGroup } from '@/types/setup';

export const emptyCondition = (): Condition => {
  return { type: 'condition', object: undefined, formula: undefined, combination: 'and' };
};

export const emptyGroup = (): IGroup => {
  return { type: 'group', combination: 'and', conditions: [emptyCondition()] };
};

export const defaultRecipeValue = {
  applicationType: 'percentage',
  pricingStrategy: 'discount',
  isActive: true,
  scope: 'quote',
  category: 'simple_pricing',
  profileType: 'price',
  priceType: 'one_off',
  rangeType: 'slab',
  pricingCondition: [emptyCondition()],
  appliesOn: [emptyCondition()],
  calculatedOnCondition: [emptyCondition()],
  kvTags: [{ customKey: [], customValues: [] }],
  buySection: [{ conditions: [] }],
  getSection: [{}],
  voucherApplication: 'auto',
  use: 'account',
  useType: 'single_use'
};
