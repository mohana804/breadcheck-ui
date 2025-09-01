import { IKvTag, ITag } from './common';

export type IBagConfig = {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  ownerName: string;
  status: string;
  qwExtId: string;
  isActive: boolean;
  isLatest: boolean;
  createdBy: string;
  createdDate: number | string | Date;
  lastModifiedBy: string;
  lastModifiedDate: number | string | Date;
  tags: ITag[];
  tenantId: string;
  customFields: any;
  pricingDate: number;
  configurationEffectiveDate: number;
  accountId: string;
  userId: string;
  productConfigurationId: string;
  soldToId: string;
  configStatus: string;
  shippedTo: string;
  billedTo: string;
  collaboratorId: string;
  sheetCount: 0;
  startDate: 1717768255865;
  endDate: 0;
  quoteId?: string;
  quoteNumber: number;
  contractId?: string;
  contractNumber: number;
  finalizeDate: 0;
  currencyIsoCode?: string;
};

export type ILineItem = {
  priceUOMId: string;
  priceUOMName: string;
  id: string;
  name?: string;
  contractName?: string;
  currencyName?: string;
  priceListItemName?: string;
  description?: string;
  ownerId?: string;
  ownerName?: string;
  status?: string;
  qwExtId?: string;
  isActive: boolean;
  isLatest: boolean;
  createdBy: string;
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  tags: ITag;
  tenantId: string;
  customFields: any;
  baseExtendedPrice: number;
  basePrice: number;
  configurationName: boolean;
  currencyIsoCode: string;
  currencyId: string;
  estimatedTaxes: number;
  extendedPrice: number;
  floorPrice: number;
  isOptionPriceIncluded: boolean;
  listBaseDiscountedPrice: boolean;
  listPrice: number;
  clp: number;
  locationDimensionName: string;
  netPrice: number;
  netUnitPrice: number;
  totalNetPrice: number;
  quantity: number;
  sellingFrequency: string;
  sellingTerm: number;
  shippingFee: number;
  priceListItemId: string;
  productId: string;
  configurationId: string;
  chargeType?: string;
  adjustmentType: string;
  adjustmentValue: number;
  adjustmentAmount?: number;
  actualAdjustedNetPrice: number;
  adjustedNetPrice: number;
  priceType: string;
  priceMethod: string;
  sheetId: string;
  sheetName: string;
  productName: string;
  productType: string;
  startDate: number;
  endDate: number;
  lineType: string;
  parentConfigurationId: string;
  attributeGroupMap?: string;
  hasattributes: boolean;
  productOptionGroupId: string;
  parentProductId: string;
  parentFeatureGroupId: string;
  isPrimaryLine: boolean;
  isOptionLine: boolean;
  model: string;
  featureGroupId: string;
  featureGroupName: string;
  featureId: string;
  isAddOn: boolean;
  rateMatrixEntryId: string;
  priceMethodId: string;
  lineTypeId: string;
  sellingFrequencyId: string;
  rateMatrixEnabled: boolean;
  allowManualAdjustments: boolean;
  isPriceIncludedInBundle: boolean;
  bundleRollUp: boolean;
  bundleRollDown: boolean;
  formItemMap?: string;
  optionLevel?: number;
  mainParentId: string;
  productOptionGroupName?: string;
  rateCardId?: string;
  ratingMethod?: string;
  ratingType?: string;
  rateCardMapping?: string;
  manualAdjustments?: any;
  manualAdjustmentsJson?: string;
  committedUsageTenure?: string;
  primaryLine: boolean;
  optionLine: boolean;
  optionPriceIncluded: boolean;
  priceIncludedInBundle: boolean;
  addOn: boolean;
  lineItemId: string;
  dimensions?: { name: string; tlLineItems: (ILineItem & { locationName: string })[] }[];
  tlDimensionId?: string;
  priceGroup: string[];
  hasPricing: boolean;
  attributeGroupMaps: any[];
  transactionUnit: string;
};

/* eslint-disable */
export enum CatalogLayoutType {
  Grid = 'Grid',
  Chart = 'Chart',
  Category = 'Category',
  FeatureX = 'FeatureX',
  AgentX = 'AgentX',
  List = 'List'
}

export enum MainCustomerCatalogLayoutType {
  Table = 'Table',
  List = 'List'
}

export enum CustomerCatalogLayoutType {
  // Chart = 'Chart',
  List = 'List'
}

export enum SummaryGroupLayoutType {
  Default = 'Default',
  Custom = 'Custom',
  Level1 = 'Level 1',
  Level2 = 'Level 2'
}

export type ICatalog = {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  ownerName: string;
  status: string;
  qwExtId: string;
  isActive: boolean;
  isLatest: boolean;
  createdBy: string;
  createdDate: Date | number;
  lastModifiedBy: string;
  lastModifiedDate: Date | number;
  tags: ITag[];
  tenantId: string;
  kvTags: IKvTag[];
  customFields: Record<string, any>;
  accountId: string;
  accountName: string;
  version: number;
  contractId: string;
  validityDate: number;
  contractName: string;
  isDefault: boolean;
};

export type IProductLine = {
  id: string;
  name: string;
  description: string | null;
  ownerId: string | null;
  ownerName: string | null;
  status: string;
  qwExtId: string | null;
  isActive: boolean;
  isLatest: boolean;
  createdBy: string;
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  tags: ITag[];
  tenantId: string | null;
  customFields: Record<string, any>;
  listPrice: number | null;
  basePrice: number | null;
  currencyIsoCode: string | null;
  accountId: string | null;
  productId: string;
  productName: string;
  productType: string;
  model: string;
  sellingFrequency: string;
  productCode: string;
  parentProductId: string | null;
  clp: number | null;
  defaultQuantity: number;
  categoryName: string | null;
  categoryId: string;
  parentCategoryName: string | null;
  productFamily: string | null;
  type: string | null;
  classificationL1: string | null;
  classificationL2: string | null;
  profitCenterId: string | null;
  productServiceId: string | null;
  productServiceDescription: string | null;
  profitCenterDescription: string | null;
  version: number;
  clonedFrom: string | null;
  l1Code: string | null;
  l1Description: string | null;
  l2BGCode: string | null;
  l2BGDescription: string | null;
  l3BGCode: string | null;
  l3BGDescription: string | null;
  l4BG1Code: string | null;
  l4BG1Description: string | null;
  l5BG2Code: string | null;
  l5BG2Description: string | null;
  l6BG3Code: string | null;
  l6BG3description: string | null;
  gicDescription: string | null;
  rateMatrixEnabled: boolean;
  kvTags: ITag[];
};
