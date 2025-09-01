import { ITag } from '../common';

export type IPriceRecipe = {
  id: string;
  name: string;
  displayName: string;
  description: string;
  ownerId: string;
  ownerName: string;
  status: string;
  qwExtId: string;
  isActive: boolean;
  isLatest: boolean;
  createdBy: string;
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  tags: ITag[];
  tenantId: string;
  priceType: string;
  customFields: any;
  scope: string;
  scopeValue: string;
  category: string;
  appliedTo: string;
  applicationType: string;
  applicationValue: number;
  profileType: string;
  pricingStrategy: string;
  formula: string;
  isSearchable: boolean;
  dimensions: IPriceRecipeDimension[];
  formulaAction: IPriceRecipeFormulaAction;
  formulaExpressions: IIPriceRecipeFormulaExpression[];
  range: IPriceRecipeRange;
  rebate: IPriceRecipeRebate;
  voucher: IPriceRecipeVoucher;
};

export type IPriceRecipeDimension = {
  dimensionId: string;
  dimensionName: string;
  location: string;
  type: string;
};

export type IPriceRecipeFormulaAction = {
  priceListItemId: string;
  calculatedOnCondition: string;
};

export type IIPriceRecipeFormulaExpression = {
  sequence: number;
  componentType: string;
  referenceField: string;
  operator: string;
  numericValue: number;
  parenthesisType: string;
};

export type IPriceRecipeRebate = {
  code: string;
  rebateType: string;
};

export type IPriceRecipeVoucher = {
  code: string;
  stackable: boolean;
  use: string;
  useType: string;
};

export type IPriceRecipeRange = {
  dimensionType: string;
  dimensionObject: string;
  dimensionField: string;
  rangeType: string;
  recipeRangeTierDTOs: IPriceRecipeRangeDTO[];
};

export type IPriceRecipeRangeDTO = {
  startTier: number;
  endTier: number;
  applicationValue: number;
};

export type ICondition = {
  type?: string;
  object?: string;
  formula?: any;
  combination?: 'IF' | 'and' | 'or';
  field?: string;
  operator?: string;
  value?: string | { key: string; value: string };
};

export type IGroup = {
  type?: string;
  conditions: Condition[];
  combination: string;
};

export type Condition = {
  title?: string;
  operation?: string;
  isGroup?: boolean;
  type?: string;
  object?: string;
  formula?: any;
  combination?: string;
  field?: string;
  operator?: string;
  value?: string;
};

export type TreeNode = {
  title: string;
  children: (Condition | Condition[])[];
};
