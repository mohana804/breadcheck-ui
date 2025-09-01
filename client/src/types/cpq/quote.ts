import { ITag } from '../common';

export type IQuote = {
  id: string;
  name: string;
  clonedFrom: string;
  description: string;
  ownerId: string;
  ownerName: string;
  status: string;
  qwExtId: string;
  isActive: boolean;
  isLatest: boolean;
  isMultiDimension: boolean;
  createdBy: string;
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  tags: ITag[];
  tenantId: string;
  opportunityId: string;
  opportunityName: string;
  accountId: string;
  accountName: string;
  collaboratorId: string;
  totalContractValue: number;
  billToId: string;
  soldToId: string;
  shipToId: string;
  billingFrequency: string;
  startDate: number;
  endDate: number;
  quoteNumber: number;
  monthlyRecurringRevenue: number;
  quoteVersion: string;
  annualContractValue: number;
  paymentTerm: string;
  productConfigurationId: string;
  quoteSerialNumber: string;
  expirationDays: string;
  expirationDate: string | number;
  documentUrl: string;
  contractId: string;
  contractName: string;
  currencyIsoCode: string;
  currencyId: string;
  oneTimeValue: number;
};

/* eslint-disable */
export enum QuoteStep {
  INFORMATION = 'Information',
  MDQ = 'Configure Multi Dimension',
  CATALOG = 'Add Products',
  BAG = 'Bag'
}
/* eslint-enable */

/* eslint-disable no-unused-vars */
export enum MDQStep {
  Dimension = 'Define Dimension',
  PriceRecipe = 'Price Recipe'
}
/* eslint-enable no-unused-vars */
