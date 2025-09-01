export const ApiPathNames = {
  ApprovalWorkflow: {
    approvals_by_target_object: 'approval-request/target-object'
  },
  Bag: {
    configure_quote_dimes: 'configure-quote-dimensions',
    line_items_by_kvTags: 'line-items-kv-tags'
  },
  Catalog: {
    convert_to_customer_bundle: 'convertToCustomeBundle',
    convert_to_sis: 'createSIs',
    create_one_to_one_CFE: 'createOnetoOneCFE',
    catalog: 'catalogs',
    catalog_org: 'catalogs/org',
    catalog_filter: 'catalogs/filter',
    catalog_products: 'catalog-products',
    catalog_products_by_pliId: 'catalog-products/priceListItem',
    catalog_products_lines: 'catalog-products/product-lines',
    catalog_products_filter: 'catalog-products/filter',
    catalog_products_org: 'catalog-products/org',
    categories_by_accountId: 'categories/account',
    delete_catalog_products_by_ids: 'catalog-products/by-catalog-ids'
  },
  ClauseGeneration: {
    clauses: 'clauses',
    clauses_revisions: 'clauses_revisions'
  },
  Clm: {
    clauses: 'clauses',
    clauses_filter: 'clauses/filter',
    clause_association: 'entities/clauses',
    clauses_by_entityId: 'entities/clauses/by-entity-id?entityId=',
    clauses_by_templateId: 'entities/clauses/by-entity-id?templateId=',
    contract: 'contracts',
    contract_line_items: 'contract-lineitems',
    contract_line_items_by_contractId: 'contract-lineitems/contract/',
    contract_qna: 'contracts/qa',
    contract_send_for_review: 'contracts/send-for-review',
    contract_summary: 'contracts/summary',
    create_nda: 'contract-agent/generate-contract',
    contracts_count_byContractType: 'contracts/count/by-type',
    contracts_expiring: 'contracts/expire',
    contracts_hierarchy_byId: 'contracts/hierarchy',
    contract_agreements: 'contract-agreements',
    clause_classification: 'contracts/clause-classification',
    contract_obligations: 'contract_obligations',
    Contract: {
      agreements: 'contract-agreements',
      amendment: 'contracts/amendment',
      send_for_approval: 'contracts/send-for-approval'
    },
    ESign: {
      e_sign_logs: 'e-sign-logs/document'
    }
  },
  Cpq: {
    agreement_by_quote: 'quotes/agreement/quote',
    asset_line_items: 'asset-line-items',
    clone_quote_with_relations: 'quotes/clone-quote-with-relations',
    dimension_location: 'location-dimensions',
    dimension_time_period: 'time-period-dimensions',
    execute_quote_cost: 'execute-quote-cost',
    execute_quote_price: 'execute-quote',
    quote: 'quotes',
    quote_line_items: 'quote-line-items',
    time_location_association: 'time-location-associations',
    time_location_quote_association: 'time-location-quote-associations',
    time_location_recipe_association: 'time-location-recipe-associations',
    disabled_quote_recipes: 'disabled-quote-recipes'
  },
  Crm: {
    account_360: 'accounts/account360',
    account_hierarchy: 'accountHierarchies',
    account_hierarchy_by_accountId: 'accountHierarchies/byAccountId',
    account_hierarchy_by_RefId: 'accountHierarchies/byReferenceId',
    account_hierarchy_by_parentId: 'accountHierarchies/allParentIds',
    billing_preferences: 'billing-preferences',
    opportunities: 'opportunities',
    wallets: 'wallets',
    wallets_by_accountId: 'wallets/account',
    wallet_transactions: 'wallet-transactions',
    wallet_transactions_by_walletId: 'wallet-transactions/wallet',
    consumption_rules: 'consumption-rules'
  },
  Common: {
    Notifications: {
      clause_associations_by_template: 'template-clause-associations/template',
      accept_template_clause_association: 'template-clause-associations/accept',
      templates: 'templates'
    }
  },
  DocGen: {
    agreement_by_contract: 'agreement/by-contract',
    latest_agreement_by_contract: 'latest-agreement/by-contract-type',
    update_agreement: 'update-agreement',
    pdf: 'generate',
    word: 'contractdoc/generate',
    agreement_comments: 'agreement-comments',
    download_bom_excel: 'download-bom-excel',
    download_catalog_excel: 'download-catalog-excel'
  },
  Idm: {
    object_settings: 'object-settings',
    object_settings_by_role_entity: 'object-settings/by-role-entity',
    object_settings_by_role_entity_type: 'object-settings/by-role-entity-type',
    password_forgot: 'auth/users/forgot-password-request',
    password_reset: 'auth/users/reset-password',
    user: 'users',
    user_login: 'users/login',
    user_logout: 'auth/logout',
    user_register: 'auth/users/register',
    token_refresh: 'auth/token/validate',
    token_validate: 'auth/access-token/refresh'
  },
  Metabench: {
    Chevron: {
      bulk_delete: 'chevron/bulk-delete'
    },
    chevron: 'chevron',
    chevron_by_name: 'chevron/by-name',
    chevron_entity_association: 'chevronEntityAssociation',
    chevron_entity_association_all: 'chevronEntityAssociation/all',
    chevron_entity_association_by_entity_name: 'chevronEntityAssociationByEntityName',
    currency: 'currency',
    currency_all: 'currency/all',
    currency_by_iso_code: 'currencyByCurrencyIsoCode',
    currency_exchange_rate: 'currencyExchangeRate',
    currency_exchange_rate_all: 'currencyExchangeRates/all',
    custom_object: 'customobjects',
    custom_object_all: 'customobjects/all',
    datasets: 'datasets',
    datasets_all: 'datasets/all',
    entity_definition: 'entityDefinition',
    entity_definition_all: 'entityDefinition/all',
    jobs_all: 'jobs/all',
    jobs_bom: 'jobs/bom',
    jobs_bom_detail: 'standard/bomupload',
    ontologies: 'ontologies',
    ontologies_all: 'ontologies/all',
    selections: 'selections',
    template_matching_rules: 'template-matching/rules',
    template_matching_rules_all: 'template-matching/rules/all',
    trigger: 'trigger',
    trigger_all: 'trigger/all',
    trigger_transaction_all: 'triggerTransaction/all',
    connectors: 'connectors',
    mappers: 'mappers',
    fieldsets: 'field-sets'
  },
  Pricing: {
    recipes_applied: `discounts/applied-recipes?productConfigurationId=`,
    cost_adjs: 'cost/discount-details',
    price_adjs: 'discounts/discount-details',
    ramp_lines: 'ramp-lines/price-list-item-and-product-config-id',
    ramp_lines_auto: 'ramp-lines/rampLine',
    ramp_lines_manual: 'ramp-lines/upsert-manual-ramp-line',
    export_catalog_waterfall: 'export-catalog-waterfall'
  },
  QSmart: {
    entitlement_pref: 'entitlement-preferences',
    revenue_entitlement: 'revenue-entitlements',
    revenue_entitlement_quote: 'revenue-entitlements/quote',
    plan: 'plans',
    plan_attr: 'plan-attributes',
    plan_feature: 'plan-features',
    plan_px: 'plan-pricing',
    plan_px_adj: 'plan-adjustments',
    plan_px_attr: 'plan-attributes',
    plan_px_mx: 'plan-matrices',
    plan_tx: 'plan-transactions',
    byPricing: 'byPricing'
  },
  Rating: {
    usageaAggregators: `usageaggregators`,
    usageCollectors: 'usagecollectors'
  },
  Rbac: {
    customerTeam: 'customerteams',
    contractTeam: 'contractteams',
    group: 'groups',
    policy: 'policies',
    resource: 'resources',
    role: 'roles',
    user: 'users',
    clmuser: 'users/clmusers'
  },
  Setup: {
    Cost: {
      components: 'cost-components',
      components_by_productId: 'cost-components/by-product',
      components_by_product_and_range: 'cost-components/by-product-and-range',
      agent_components: 'agent-cost-components',
      agent_components_by_agentId: 'agent-cost-components/by-agent',
      agent_components_by_productId: 'agent-cost-components/by-product',
      agent_components_by_agent_and_range: 'agent-cost-components/by-agent-and-range',
      agent_components_by_product_and_range: 'agent-cost-components/by-product-and-range',
      lineItem_components: 'line-item-cost-component',
      components_by_lineItemId: 'line-item-cost-components/by-line-item'
    },
    unitOfMeasure: 'uoms',
    unitOfMeasureConversion: 'uom-conversions',
    approvalProcess: 'approval-process',
    approvalSteps: 'approval-steps',
    approvalStepsByIds: 'approvalStepsByIds',
    attribute: 'attributes',
    attributeGroup: 'attribute-groups',
    attributeGroup_groupTemplate: 'attribute-groups/group-template',
    attributeValue: 'attribute-values',
    attributeValues_by_attributeId: 'attribute-values/attribute',
    category: 'categories',
    createCustomerBundle: 'createCustomerBundle',
    dimension: 'dimensions',
    dimensions_by_pli: 'dimensions/priceListItem',
    dimensions_by_ids: 'dimensions/batch',
    featureGroup: 'feature-groups',
    featureGroup_groupTemplate: 'feature-groups/group-template',
    featureOffering: 'feature-offerings',
    featureOffering_associations: 'feature-offerings/associations',
    featureOffering_groupTemplate: 'feature-offerings/group-template',
    featureOfferingByFeatureXTemplateId: 'feature-offerings/featurex',
    featureOffering_by_featureXId: 'feature-offerings/product',
    agentOffering: 'agent-offerings',
    agentOffering_groupTemplate: 'agent-offerings/group-templates',
    productFeatureGroupAssociationByFeatureGroupId: '/productFeatureGroupAssociationByFeatureGroupId?featureGroupId=',
    groupAssociation: 'group-associations',
    groupAssociation_associations_by_parent_and_child_template_id: 'group-associations/associations/by-parent-id',
    groupAssociations_by_associationIds: 'group-associations/by-association-ids',
    groupAssociation_by_childId: 'group-associations/by-child-id',
    groupAssociation_by_parentId: 'group-associations/by-parent-id',
    groupAssociation_by_parentIds: 'group-associations/by-parent-ids',
    groupAssociation_by_type_bundle: 'group-associations/type?groupTemplateType=Bundle',
    groupAssociation_by_type_featureGrp: 'group-associations/type?groupTemplateType=FeatureGroup',
    groupAssociation_by_type_fx: 'group-associations/type?groupTemplateType=FeatureX',
    groupProperties: 'group-properties',
    groupProperties_by_groupTemplate: 'group-properties/group-template',
    groupTemplate: 'group-templates',
    groupTemplate_by_productId: 'group-templates/product',
    groupTemplate_by_type: 'group-templates/type',
    groupTemplate_by_type_ag: 'group-templates/type/AttributeGroup',
    groupTemplate_by_type_bundle: 'group-templates/type/Bundle',
    groupTemplate_by_type_fg: 'group-templates/type/FeatureGroup',
    groupTemplate_by_type_fo: 'group-templates/type/FeatureOffering',
    groupTemplate_by_type_og: 'group-templates/type/OptionGroup',
    groupTemplate_by_type_fx: 'group-templates/type/FeatureX',
    groupTemplate_by_type_agentX: 'group-templates/type/AgentX',
    rateMatrix: 'rate-matrices',
    rateMatrix_by_PLI: 'rate-matrices/price-list-item',
    rateMatrixEntries_by_matrixId: 'rate-matrix-entries/rate-matrix',
    rateMatrixEntry: 'rate-matrix-entries',
    optionGroup: 'option-groups',
    optionGroup_groupTemplate: 'option-groups/group-template',
    priceBook: 'priceBook',
    priceBookItem: 'price-book-items',
    priceListItem: 'price-list-items',
    priceListItem_by_currencyId: 'price-list-item/currency',
    priceListItem_by_productIds: 'price-list-items/by-products',
    priceListItem_filter_by_product_types: 'price-list-items/filter-by-product-types',
    priceListItemByIds: 'price-list-items/by-ids',
    priceListItem_batch_delete: 'price-list-items/batch',
    priceProfile: 'price-profiles',
    priceProfiles_by_type: 'price-profiles/priceProfile-type',
    priceProfiles_by_type_subtype: 'price-profiles/priceProfile-type-subtype',
    priceRecipe: 'price-recipes',
    priceRecipe_clone: 'price-recipes/clone',
    priceRecipe_transaction: 'price-recipes/transaction-recipes?quoteId=',
    priceRecipe_by_scope_and_value: 'price-recipes/by-scope-and-value',
    products: 'products',
    products_by_currencyId: 'products/currency',
    products_featureX_by_currencyId: 'featurez/currency',
    products_clone: 'products/cfe/clone',
    productCode: 'products/product-codes',
    productFamily: 'product-families',
    products_by_familyId: 'products/by-product-family',
    tag: 'tags',
    agentProperties: 'agent-properties',
    agentProperties_by_pliId: 'agent-properties/price-list-items',
    productRule: 'product-rules/rules',
    recordType: 'recordtypes'
  },
  Billing: {
    entitlements: 'entitlements'
  }
} as const;

export const EntityNames = {
  Catalog: {
    catalog: 'catalog',
    catalogProducts: 'catalogProducts'
  },
  Clm: {
    clause: 'entityclauseassociation',
    contract: 'contract'
  },
  Common: {
    dataset: 'dataset',
    download_template: 'download template',
    export: 'export',
    import: 'import',
    partnershipmenttracker: 'partnershipmenttracker',
    pos: 'pos',
    pos_ds: 'pos_ds',
    tag: 'Tag',
    trigger: 'Triggers',
    smartquotelineitem: 'smartquotelineitem',
    smartquoteheader: 'smartquoteheader',
    user: 'users'
  },
  Crm: {
    account: 'account',
    account_hierarchy: 'account_hierarchy',
    activity: 'activity',
    address: 'address',
    campaign: 'campaign',
    contact: 'contact',
    lead: 'lead',
    note: 'note',
    opportunity: 'opportunity',
    opportunity_prod: 'opportunityproduct',
    opportunity_team: 'opportunityteam',
    billing_preferences: 'billing-preferences'
  },
  FieldDataType: {
    array: 'ARRAY',
    bigint: 'bigint',
    boolean: 'boolean',
    date: 'date',
    double: 'double precision',
    integer: 'integer',
    number: 'number',
    varchar_1: 'character varying',
    varchar_2: 'string',
    varchar_3: 'varchar'
  },
  Metabench: {
    custom: 'custom',
    currency: 'currency',
    currency_exchange_rate: 'currencyExchangeRate',
    nsc: 'NSC',
    si: 'SIOntology',
    standard: 'standard',
    trigger: 'triggertransaction',
    selectionMetadata: 'selectionMetadata'
  },
  QSmart: {
    entitlement_pref: 'entitlement-preference',
    revenue_entitlement: 'revenue-entitlement',
    plan: 'plan',
    plan_adj: 'plan-adjustment',
    plan_attr: 'plan-attribte',
    plan_ftr: 'plan-feature',
    plan_mx: 'plan-matrix',
    plan_px: 'plan-pricing',
    plan_tx: 'plan-transaction'
  },
  Pricing: {
    assetlineitem: 'assetlineitem',
    billing_preferences: 'billing_preferences',
    lineitem: 'lineitem',
    productconfiguration: 'productconfiguration',
    quote: 'quote',
    rampline: 'rampline',
    summary_group: 'summary_group'
  },
  Rbac: {
    acl: 'acl',
    customerTeam: 'customerTeam',
    group: 'group',
    policy: 'permissionpolicy',
    resources: 'resources',
    role: 'role',
    territory: 'territory',
    user: 'user'
  },
  Setup: {
    approvalProcess: 'ApprovalProcess',
    attribute: 'Attribute',
    attributeGroup: 'AttributeGroup',
    attributeValue: 'AttributeValue',
    category: 'Category',
    configrule: 'ConfigRules',
    cons_pli: 'ConsumptionPriceListItem',
    currency: 'Currency',
    currencyISO: 'CurrencyISO',
    dimension: 'Dimension',
    featureGroup: 'FeatureGroup',
    featureOffering: 'featureOffering',
    featureGroupAttributesAssociation: 'FeatureGroupAttributesAssociation',
    layoutPreferences: 'LayoutPreferences',
    optionGroup: 'OptionGroup',
    priceBook: 'PriceBook',
    priceBookItem: 'PriceBookItem',
    priceListItem: 'PriceListItem',
    priceProfile: 'PriceProfile',
    rateMatrix: 'RateMatrix',
    rateMatrixEntry: 'RateMatrixEntry',
    priceRecipe: 'PriceRecipe',
    product: 'Product',
    productAttributeGroup: 'ProductAttributeGroup',
    productBundle: 'ProductBundle',
    productCategoryAssc: 'ProductCategoryAssc',
    productFamily: 'ProductFamily',
    productFeatureGroupAssociation: 'ProductFeatureGroupAssociation',
    productGroup: 'ProductGroup',
    recordType: 'RecordType',
    userPreference: 'UserPreference',
    priceGroup: 'PriceGroup',
    productRule: 'ProductRule',
    unitOfMeasure: 'UnitOfMeasure',
    unitOfMeasureConversion: 'UnitOfMeasureConversion'
  },
  Template: {
    contract: 'contractTempltes'
  },
  Workshop: {
    overview: 'Overview'
  },
  Dynamic: {
    elementManager: 'ElementManager'
  },
  Billing: {
    entitlements: 'entitlements'
  }
} as const;

export const EntityFieldNames = {
  Setup: {
    Matrix: {
      vol_range_eligible_field: 'vrEligibleField',
      vol_range_eligible_field_type: 'vrEligibleFieldType'
    }
  }
} as const;
