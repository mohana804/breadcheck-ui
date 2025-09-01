import { ITag } from '../common';

export type IUser = {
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
  associatedCustomerTeams?: string[];
  associatedCustomerTeamDetails?: any[];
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
  roles: string[];
  groups: string[];
  policies: string[];
  territories: string[];
};

/* eslint-disable */
export enum UserLayoutType {
  General = 'General',
  AssociatedGroups = 'AssociatedGroups',
  AssociatedRoles = 'AssociatedRoles',
  AssociatedPolicies = 'AssociatedPolicies',
  AssociatedCustomerTeams = 'AssociatedCustomerTeams'
  // AssociatedTerritories = 'AssociatedTerritories'
}
/* eslint-enable */
