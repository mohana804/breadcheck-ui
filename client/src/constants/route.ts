export const RouteNames = {
  Auth: {
    reset_password: 'reset-password',
    sign_in: 'sign-in',
    sign_up: 'sign-up'
  },
  Dataset: {
    datasets: '/dashboard/datasets',
    jobResult: '/dashboard/dataset/job-result',
    jobs: '/dashboard/dataset/jobs',
    quoteDetail: '/dashboard/dataset/quote-detail',
    quotes: '/dashboard/dataset/quotes',
    quotesDashboard: '/dashboard/dataset/quote/dashboard',
    ontology: '/dashboard/dataset/ontology',
    bom: '/dashboard/dataset/bom',
    dataset: '/dashboard/dataset/dataset'
  },
  Clm: {
    clause: '/dashboard/clm/clause',
    contract: '/dashboard/clm/contract'
  },
  Cpq: {
    quote: '/dashboard/cpq/quote'
  },
  Crm: {
    account: '/dashboard/crm/account',
    account_dashboard: '/dashboard/account/dashboard',
    contact: '/dashboard/crm/contact',
    campaign: '/dashboard/crm/campaign',
    lead: '/dashboard/crm/lead',
    opportunity: '/dashboard/crm/opportunity',
    opportunity_dashboard: '/dashboard/crm/opportunity/dashboard'
  },
  Rbac: {
    acl: '/dashboard/admin/acess-control-list',
    manage_ct: '/dashboard/admin/manage-ct',
    group: '/dashboard/admin/group',
    group_detail: '/dashboard/admin/group-detail',
    permission: '/dashboard/admin/permission',
    policy: '/dashboard/admin/policy',
    resource: '/dashboard/admin/resource',
    role: '/dashboard/admin/role',
    role_detail: '/dashboard/admin/role-detail',
    setup_route: '/dashboard/admin/rbac',
    territory: '/dashboard/admin/territory',
    user: '/dashboard/admin/user',
    user_detail: '/dashboard/admin/user-detail'
  },
  Setup: {
    approval: '/dashboard/setup/approval',
    attribute: '/dashboard/setup/attribute',
    attributeGroup: '/dashboard/setup/attributeGroup',
    category: '/dashboard/setup/category',
    configRule: '/dashboard/setup/configRule',
    dimension: '/dashboard/setup/priceDimension',
    featureGroup: '/dashboard/setup/featureGroup',
    featureOffering: '/dashboard/setup/featureOffering',
    optionGroup: '/dashboard/setup/optionGroup',
    priceBook: '/dashboard/setup/priceBook',
    priceProfile: '/dashboard/setup/priceProfile',
    priceRecipe: '/dashboard/setup/priceRecipe',
    productRule: '/dashboard/setup/productRule',
    priceGroup: '/dashboard/setup/priceGroup',
    product: '/dashboard/setup/product',
    uom: '/dashboard/setup/uom',
    uomc: '/dashboard/setup/uomc',
    recordtype: '/dashboard/setup/recordtype',
    wallet: '/dashboard/setup/wallet'
  },
  RevenueEntitlement: {
    plan_detail: '/revenueEntitlement/plan/detail',
    plan_feature_detail: '/revenueEntitlement/plan/ftr/detail',
    plan_pricing_detail: '/revenueEntitlement/plan/px/detail',
    plan_tx_detail: '/revenueEntitlement/plan/tx/detail',
    subs: '/revenueEntitlement',
    subs_detail: '/revenueEntitlement/detail'
  },
  Metabench: {
    currency: '/dashboard/metabench/currency',
    standard: '/dashboard/metabench/standard',
    currency_exchange_rate: '/dashboard/metabench/currencyExchangeRate',
    selection_metadata: '/dashboard/metabench/selectionMetadata'
  },
  Reports: '/dashboard/reports',
  Template: '/dashboard/template',
  Workshop: '/dashboard/workshop'
} as const;
