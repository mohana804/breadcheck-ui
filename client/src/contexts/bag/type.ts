/* eslint-disable no-unused-vars */
import { Product } from '@/components/setup/productv2/type/product.type';
import { IKvTag, ITag } from '@/types/common';
import { IAttribute, IPriceListItem } from '@/types/setup';

export type LineItem = {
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
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  tags: ITag[];
  tenantId: string;
  kvTags: IKvTag[];
  customFields: Record<string, any>;
  manualAdjustments: {
    adjustmentType: string;
    adjustmentValue: number;
    source: string;
    name: string;
    displayName: string;
    sequence: number;
  }[];
  baseExtendedPrice: number;
  basePrice: number;
  configurationName: string;
  currencyIsoCode: string;
  currencyId: string;
  estimatedTaxes: number;
  extendedPrice: number;
  floorPrice: number;
  isOptionPriceIncluded: boolean;
  listBaseDiscountedPrice: number;
  listPrice: number;
  netPrice: number;
  netUnitPrice: number;
  totalNetPrice: number;
  quantity: number;
  sellingFrequency: string;
  sellingTerm: number;
  priceUOMId: string;
  priceUOMName: string;
  shippingFee: number;
  priceListItemId: string;
  productId: string;
  configurationId: string;
  chargeType: string;
  adjustmentType: string;
  adjustmentValue: number;
  adjustmentAmount: number;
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
  attributeGroupMaps: {
    attributeGroupId: string;
    attributeGroupName: string;
    attributes: IAttribute[];
  }[];
  hasAttributes: boolean;
  productOptionGroupId: string;
  parentProductId: string;
  parentFeatureGroupId: string;
  primaryLine: boolean;
  optionLine: boolean;
  model: string;
  featureGroupId: string;
  featureGroupName: string;
  featureId: string;
  addOn: boolean;
  rateMatrixEntryId: string;
  priceMethodId: string;
  lineTypeId: string;
  sellingFrequencyId: string;
  rateMatrixEnabled: boolean;
  allowManualAdjustments: boolean;
  priceIncludedInBundle: boolean;
  bundleRollUp: boolean;
  bundleRollDown: boolean;
  formItemMap: string;
  optionLevel: number; // integer($int32)
  mainParentId: string;
  productOptionGroupName: string;
  rateCardId: string;
  ratingMethod: string;
  ratingType: string;
  timeDimensionName: string;
  tlDimensionId: string;
  locationDimensionName: string;
  rateCardMapping: string;
  committedUsageTenure: string;
  hasPricing: boolean;
  productCode: string;
  priceGroup: string[];
  clonedFrom: string;
  catalogId: string;
  optionPriceIncluded: boolean;
};

export type ProductAddToBag = {
  product: Product;
  itemData?: { quantity: number; addOn: boolean };
  priceListItem: IPriceListItem;
  attributeGroupMaps?: any[];
};

export type RepriceLineItemsParams = {
  lineItems: LineItem[];
  currencyIsoCode?: string;
  includeNonPriced?: boolean;
};

export type BagContextType = {
  bagData: BagData | null;
  configuredItem: LineItem | Product | null;
  productConfiguration: ProductConfiguration | null;
  resetBag: () => void;
  initialBag: (payload: InitialBagPayload) => void;
  fetchBagData: (productConfigurationId: string) => void;
  refetchBagData: () => void;
  deleteLineItems: (lineItems?: LineItem[]) => Promise<void>;
  repriceLineItems: (params: RepriceLineItemsParams) => Promise<LineItem[]>;
  addProductsToBag: (products: ProductAddToBag[]) => Promise<LineItem[] | undefined>;
  configureLineItem: (item: LineItem) => void;
  refetchInitialBag: () => void;
};

export type BagData = {
  lineItems: LineItem[];
  tlLineItems: Record<string, Record<string, LineItem[]>>;
  totalNetPrice: number;
  flattedLineItems: LineItem[];
  isMultiDimensionBag: boolean;
  relationPricedLineItems: {
    lineItem: LineItem;
    children?: { lineItem: LineItem; children?: { lineItem: LineItem }[] }[];
  }[];
  totalNetAmount: number;
};

export type ProductConfiguration = {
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
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  tenantId: string;
  pricingDate: number;
  configurationEffectiveDate: number;
  accountId: string;
  userId: string;
  quoteId: string;
  soldToId: string;
  configStatus: string;
  shippedTo: string;
  billedTo: string;
  collaboratorId: string;
  sheetCount: number; // integer($int32)
  startDate: number;
  endDate: number;
  quoteNumber: string;
  contractId: string;
  contractNumber: string;
  finalizeDate: number;
  currencyIsoCode: string;
  revenueEntitlementId: string;
};

export type InitialBagPayload = { quoteId: string } | { contractId: string } | { revenueEntitlementId: string };
