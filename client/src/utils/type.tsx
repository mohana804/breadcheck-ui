import { EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { crm_types, admin_types } from '@/types/api';

export const getCrmTypeByRenderType = (tab: CrmRenderType) => {
  switch (tab) {
    case CrmRenderType.Account:
    case CrmRenderType.LegalEntity:
      return crm_types.accounts;
    case CrmRenderType.Activity:
      return crm_types.activities;
    case CrmRenderType.Address:
      return crm_types.address;
    case CrmRenderType.Contact:
      return crm_types.contacts;
    case CrmRenderType.Lead:
      return crm_types.leads;
    case CrmRenderType.Note:
      return crm_types.notes;
    case CrmRenderType.Opportunity:
      return crm_types.opportunities;
    case CrmRenderType.OpportunityProduct:
      return crm_types.opp_products;
    case CrmRenderType.OpportunityTeam:
      return crm_types.opp_teams;
    case CrmRenderType.BillingPreferences:
      return 'billing-preferences';
    default:
      return crm_types.address;
  }
};

export const getCrmTypeByEntityName = (name: string) => {
  switch (name) {
    case EntityNames.Crm.account:
      return crm_types.accounts;
    case EntityNames.Crm.activity:
      return crm_types.activities;
    case EntityNames.Crm.address:
      return crm_types.address;
    case EntityNames.Crm.contact:
      return crm_types.contacts;
    case EntityNames.Crm.lead:
      return crm_types.leads;
    case EntityNames.Crm.note:
      return crm_types.notes;
    case EntityNames.Crm.opportunity:
      return crm_types.opportunities;
    case EntityNames.Crm.opportunity_prod:
      return crm_types.opp_products;
    case EntityNames.Crm.opportunity_team:
      return crm_types.opp_teams;
    default:
      return crm_types.address;
  }
};

export const getCrmRelatedEntityByTab = (tab: CrmRenderType) => {
  switch (tab) {
    case CrmRenderType.Activity:
      return crm_types.related_entity_activity;
    case CrmRenderType.Address:
      return crm_types.related_entity_address;
    case CrmRenderType.Contact:
      return crm_types.related_entity_contact;
    case CrmRenderType.Lead:
      return crm_types.related_entity_lead;
    case CrmRenderType.Note:
      return crm_types.related_entity_note;
    case CrmRenderType.Opportunity:
      return crm_types.related_entity_opportunity;
    case CrmRenderType.OpportunityProduct:
      return crm_types.related_entity_opp_product;
    case CrmRenderType.OpportunityTeam:
      return crm_types.related_entity_opp_team;
    case CrmRenderType.LegalEntity:
      return crm_types.related_entity_legalentity;
    case CrmRenderType.BillingPreferences:
      return crm_types.related_entity_billingPreferences;
    default:
      return crm_types.related_entity_account;
  }
};

export const getAdminType = (string: string) => {
  switch (string) {
    case 'User':
      return admin_types.users;
    case 'Group':
      return admin_types.groups;
    case 'Policy':
      return admin_types.policies;
    case 'Role':
      return admin_types.roles;
    default:
      return 'Not found';
  }
};
