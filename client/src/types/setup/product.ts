import { IGroupTemplate } from './group';
import { IOptionGroup } from './optionGroup';
import { ISubscriptionPLI } from './priceListItem';
import { ITag } from '../common';

export type IProduct = {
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
  customFields: any;
  priceGroup: string[];
  productFamilyId: string;
  productFamilyName: string;
  productFamily: string;
  productGroupId: string;
  type: string;
  productCode: string;
  minQuantity: number;
  maxQuantity: number;
  defaultQuantity: number;
  autoUpdateQuantity: 'true' | 'false';
  inclusionCriteria: string;
  productGroupName: string;
  image: string;
  isSearchable: boolean;
  isDefaultOption: boolean;
  isRequired: boolean;
  isHasAttributes: boolean;
  attributeGroupCount: number;
  model: ProductModelType;
  isHasFeatureAttributeGroup: boolean;
  addOn: boolean;
  productTypeId: string;
  required: boolean;
  searchable: boolean;
  defaultOption: boolean;
  hasattributes: boolean;
  hasFeatureAttributeGroup: boolean;
  data?: IProduct;
  mainParentId?: string;
  parentFeatureGroupId?: string;
  productGroup?: string;
  parentProductId?: string;
  productOptionGroupId?: string;
  attributes: any;
  quantity?: number;
  child?: any[];
  priceListItems?: any[];
  priceListItem?: any;
  productId: string;
  productName?: string;
  kvTags: any[];
  templates?: IGroupTemplate[];
  validityDate: number | Date;
};

export type IBundleProduct = {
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
  customFieldsJson: string;
  customFields: any;
  optionGroupCount: number;
  optionCount: number;
  standaloneCount: number;
  bundleCount: number;
  isSearchable: boolean;
  optionGroups: IOptionGroup[];
  type: string;
  productInfo: any;
  hasattributes: boolean;
  searchable: boolean;
  defaultQuantity?: number;
  priceListItems?: ISubscriptionPLI[];
};

/* eslint-disable*/
export enum ProductDetailTab {
  Product = 'Product',
  Attributes = 'Attributes',
  Pricing = 'Pricing',
  Matrix = 'Matrix'
}

export enum ProductType {
  Bundle = 'Bundle',
  CustomerBundle = 'CustomerBundle',
  CustomerBundleOption = 'CustomerBundleOption',
  Feature = 'Feature',
  FeatureGroup = 'FeatureGroup',
  AddOnFeatureGroup = 'AddOnFeatureGroup',
  FeatureOffering = 'FeatureOffering',
  FeatureX = 'FeatureX',
  FeatureZ = 'FeatureZ',
  Kit = 'Kit',
  Option = 'Option',
  CustomerOption = 'CustomerOption',
  SalesItem = 'SalesItem',
  Standalone = 'Standalone',
  CustomerStandalone = 'CustomerStandalone',
  Cost = 'Cost',
  AgentX = 'AgentX',
  AgentOffering = 'AgentOffering',
  AgentAction = 'AgentAction'
}

export enum ProductModelType {
  Consumption = 'consumption',
  Subscription = 'subscription'
}

export enum StepType {
  Information = 'Information',
  Attributes = 'Attributes',
  Pricing = 'Pricing',
  Cost = 'Cost',
  Options = 'Options',
  Matrix = 'Matrix',
  Features = 'Features',
  Advanced = 'Advanced',
  FeatureOffering = 'FeatureOffering',
  FeatureGroup = 'FeatureGroup',
  CostAnalysis = 'Cost Analysis'
}

export interface IProductBundleItem {
  'Bundle Name': string;
  'External Reference': string;
  Options: IOption[];
}

export interface IOption {
  'Option Name': string;
  'Option External Reference': string;
}

/* eslint-enable*/
