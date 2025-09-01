/* eslint-disable */

export enum AdminRenderType {
  Information = 'Information',
  User = 'User',
  Group = 'Group',
  Policy = 'Permission Policy',
  Role = 'Role',
  Resource = 'Resource',
  Territory = 'Territory',
  Details = 'Details',
  History = 'History',
  CustomerTeam = 'Customer Team',
  ContractTeam = 'Contract Team'
}

export enum ClmRenderType {
  Contract = 'Contract',
  Clause = 'Clause',
  Information = 'Information',
  LineItems = 'Line Items',
  MSA_KEY = 'MSA',
  MSA = 'Master Service Agreement',
  TC_KEY = 'TC',
  TC = 'Terms & Conditions',
  Documents = 'Documents',
  Preview = 'Preview',
  InlineEdit = 'Inline Edit',
  BillingPreferences = 'Billing Preferences',
  AuditLogs = 'Audit Logs',
  Obligation = 'Obligations Management',
  ActivityLog = 'Activity Log'
}

export enum QuoteRenderType {
  Quote = 'Quote',
  Information = 'Information',
  LineItems = 'Line Items',
  ContractLineItems = 'Contract Line Items',
  AssetLineItems = 'Asse Line Items',
  BillingPreferences = 'Billing Preferences',
  Preview = 'Preview',
  InlineEdit = 'Inline Edit'
}

export enum CrmRenderType {
  Account = 'Account',
  Activity = 'Activity',
  Address = 'Address',
  Information = 'Information',
  Contact = 'Contact',
  Note = 'Note',
  Opportunity = 'Opportunity',
  LegalEntity = 'LegalEntity',
  Lead = 'Lead',
  Campaign = 'Campaign',
  OpportunityTeam = 'OpportunityTeam',
  OpportunityProduct = 'OpportunityProduct',
  BillingPreferences = 'BillingPreferences'
}

export enum MetabenchRenderType {
  Information = 'Information',
  Standard = 'Standard',
  Custom = 'Custom',
  Trigger = 'Trigger',
  Webhook = 'Webhook',
  Currency = 'Currency',
  CurrencyExchangeRate = 'CurrencyExchangeRate',
  SelectionMetadata = 'SelectionMetadata'
}

export enum ProductRenderType {
  Product = 'Product',
  Attributes = 'Attributes',
  Pricing = 'Pricing',
  AssociatedMatrices = 'AssociatedMatrices',
  Options = 'Options',
  Features = 'Features',
  Advanced = 'Advanced',
  FeatureOffering = 'FeatureOffering',
  Cost = 'Cost'
}

export enum QSmartRenderType {
  RevenueEntitlement = 'Revenue Entitlement',
  PlansJourney = 'Plans Journey',
  Plan = 'Plan',
  Preference = 'Preference',
  Pricing = 'Pricing',
  Transaction = 'Transaction',
  Attribute = 'Attribute',
  Adjustment = 'Adjustment',
  Feature = 'Feature',
  Matrix = 'Matrix',
  BillingPreferences = 'Billing Preferences',
  Invoices = 'Invoices',
  BillingSchedules = 'Billing Schedules',
  UsageCollectors = 'Collectors',
  Aggregators = 'Aggregators'
}

export enum CrmAPICacheTags {
  AccountRelatedEntities = 'AccountRelatedEntities'
}

export enum WorkshopCatalogType {
  NSCDataSet = 'NSC DataSet'
}
