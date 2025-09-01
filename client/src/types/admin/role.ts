import { ITag } from '../common';

export type IRole = {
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
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  address: string;
  annualRevenue: string;
  company: string;
  numberOfEmployees: number;
  doNotCall: boolean;
  phone: string;
  mobilePhone: string;
  email: string;
  hasOptedOutOfEmail: boolean;
  fax: string;
  hasOptedOutOfFax: string;
  industry: string;
  currencyIsoCode: string;
  currencyId: string;
  leadSource: string;
  website: string;
  convertedDate: number;
  accountId: string;
  contactId: string;
  opportunityId: string;
  campaignId: string;
  accountName: string;
  contactName: string;
  opportunityName: string;
  campaignName: string;
  converted: boolean;
  policies: string[];
};

/* eslint-disable no-unused-vars */
export enum UserRoles {
  SuperAdmin = 'ROLE_SUPER_ADMIN',
  CreateAll = 'ROLE_CREATE_ROLE'
}
