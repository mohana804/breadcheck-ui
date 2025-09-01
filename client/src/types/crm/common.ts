import { ITag } from '../common';

/* eslint-disable */
export enum AccountType {
  Customer = 'customer',
  Partner = 'partner',
  Vendor = 'vendor',
  Supplier = 'supplier'
}
/* eslint-enable */

export type IAddress = {
  id: string;
  parentName: string;
  name: string;
  description: string;
  isActive: boolean;
  isLatest: boolean;
  contactId: string;
  contactName: string;
  type: string;
  street: string;
  city: string;
  state: string;
  country: string;
  stateCode: string;
  postalCode: string;
  geocodeAccuracy: string;
  lattitude: string;
  longtitude: string;
  tags: ITag[];
};

export type INote = {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  isLatest: boolean;
  accountId: string;
  accountName: string;
  private: boolean;
  title: string;
  leadId: string;
  body: string;
  ownerId: string;
  tags: ITag[];
};

export type ILegalEntity = {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  isLatest: boolean;
  accountNumber: string;
  status: string;
  type: string;
  taxIdRegistrationNumber: string;
  jurisdiction: string;
  industry: string;
  businessActivities: string;
  accountSource: string;
  accountManager: string;
  accountStatus: string;
  annualRevenue: number;
  employeesCount: number;
  creditHold: string;
  shippingHold: string;
  partnerType: string;
  communicationPreferences: string;
  parentAccountId: string;
  parentAccountName: string;
  accountWebsite: string;
  accountLogoUrl: string;
  ownerId: string;
  tags: ITag[];
};
