/* eslint-disable */
export enum CrmType {
  accounts = 'accounts',
  activities = 'activities',
  address = 'addresses',
  campaigns = 'campaigns',
  contacts = 'contacts',
  leads = 'leads',
  notes = 'notes',
  opp_products = 'opportunityProducts',
  opp_teams = 'opportunityTeams',
  opportunities = 'opportunities',
  related_entity_account = 'Account',
  related_entity_activity = 'Activity',
  related_entity_address = 'Address',
  related_entity_campaign = 'Campaign',
  related_entity_contact = 'Contact',
  related_entity_lead = 'Lead',
  related_entity_legalentity = 'LegalEntity',
  related_entity_legalentity_type = 'Legal Entity',
  related_entity_note = 'Note',
  related_entity_opp_product = 'OpportunityProduct',
  related_entity_opp_team = 'OpportunityTeam',
  related_entity_opportunity = 'Opportunity'
}

export enum GroupTemplate {
  FeatureGroup = 'FeatureGroup',
  OptionGroup = 'OptionGroup'
}

export enum APIMethod {
  DELETE = 'Delete',
  GET = 'Get',
  POST = 'Post',
  PUT = 'Put'
}

export enum BagStatus {
  Abandon = 'abandon',
  Draft = 'draft',
  Finalized = 'finalized',
  Saved = 'saved'
}

export enum LineItemStatus {
  Finalized = 'finalized'
}

export enum RuleExecutionStatus {
  Completed = 'COMPLETED',
  Failed = 'FAILED',
  InProgress = 'INPROGRESS'
}

export enum PaginationControls {
  Size = 20
}

export enum APIErrors {
  noAccess = 'INSUFFICIENT_ACCESS'
}
