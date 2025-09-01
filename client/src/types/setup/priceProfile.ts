export type IPriceProfile = {
  id: string;
  name: string;
  ownerId: null;
  ownerName: null;
  status: string;
  qwExtId: null;
  isActive: true;
  isLatest: true;
  createdBy: string;
  createdDate: 1752553145230;
  lastModifiedBy: string;
  lastModifiedDate: 1752590141642;
  customFields: {};
  steps: IPriceProfileStep[];
  type: string;
  subType: string;
  scope: string;
  isStandard: boolean;
  pricePoint: null;
};

export type IPriceProfileStep = {
  pricePoint: string;
  sequence: number;
  scopeValue: string;
  pricingMethod: string;
  priceProfileMethods: IPriceProfileStepMethod[];
  priceProfileRecipes: any[];
  productFamily: string;
};

export type IPriceProfileStepMethod = {
  actions: any[];
  pliField: string;
  pricingCondition: number;
  pricingMethod: string;
};

/* eslint-disable */
export enum PriceProfileMode {
  PriceNode = 'price-node',
  Scope = 'scope'
}
