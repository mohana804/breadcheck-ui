import {
  CalculatorOutlined,
  FileProtectOutlined,
  FileZipOutlined,
  ProjectOutlined,
  ReconciliationOutlined,
  TruckOutlined
} from '@ant-design/icons';
import { MenuProps } from 'antd';
import Link from 'next/link';

// import { ReactComponent as ShoppingIcon } from "/logos/shopping.svg";

import { RouteNames } from '@/constants/route';
import { ISidebarItem } from '@/types/sidebar';

export type MenuItem = Required<MenuProps>['items'][number];

const workshopHeaderItem: MenuItem = {
  key: '/dashboard/workshop',
  label: <Link href="/dashboard/workshop">Workshop</Link>
};

const importHeaderItem: MenuItem = {
  key: '/dashboard/import',
  label: <Link href="/dashboard/import">Import</Link>
};

const billingHeaderItem: MenuItem = {
  key: '/dashboard/billing',
  label: <Link href="/dashboard/billing">Billing Dashboard</Link>
};

const qPilotHeaderItem: MenuItem = {
  key: '/dashboard/qPilot',
  label: <Link href="/dashboard/qPilot">qPilot</Link>
};

const dashboardHeaderItem: MenuItem = {
  key: '/dashboard',
  label: <Link href="/dashboard">Dashboard</Link>
};

const dashboardHeaderItem2: MenuItem = {
  key: '/dashboard-new',
  label: <Link href="/dashboard/new-dashboard">Dashboard-New</Link>
};

const quoteWorkSpaceItem: MenuItem = {
  key: '/dashboard/quote-workspace',
  label: <Link href="/dashboard/quote-workspace">Quote Workspace</Link>
};

const priceBookHeaderItem: MenuItem = {
  key: '/dashboard/catalog',
  label: <Link href="/dashboard/catalog">Price Book</Link>
};

const catalogHeaderItem: MenuItem = {
  key: '/dashboard/catalogv2',
  label: <Link href="/dashboard/catalogv2">Catalog</Link>
};

const setupHeaderItem: MenuItem = {
  key: '/dashboard/setup',
  label: 'Setup',
  children: [
    {
      type: 'group',
      label: 'Product',
      children: [
        { key: '/dashboard/setup/attribute', label: <Link href={RouteNames.Setup.attribute}>Attribute</Link> },
        {
          key: '/dashboard/setup/attributeGroup',
          label: <Link href={RouteNames.Setup.attributeGroup}>Attribute Group</Link>
        },
        { key: '/dashboard/setup/product', label: <Link href={RouteNames.Setup.product}>Product</Link> },
        { key: '/dashboard/setup/optionGroup', label: <Link href={RouteNames.Setup.optionGroup}>Option Group</Link> },
        { key: '/dashboard/setup/productRule', label: <Link href={RouteNames.Setup.productRule}>Product Rule</Link> }
      ]
    },
    {
      type: 'group',
      label: 'Pricing',
      children: [
        {
          key: '/dashboard/setup/priceProfile',
          label: <Link href={RouteNames.Setup.priceProfile}>Price Profile</Link>
        },
        {
          key: '/dashboard/setup/priceRecipe',
          label: <Link href={RouteNames.Setup.priceRecipe}>Price Recipe</Link>
        }
      ]
    },
    {
      type: 'group',
      label: 'Others',
      children: [
        { key: '/dashboard/setup/category', label: <Link href={RouteNames.Setup.category}>Category</Link> },
        {
          key: '/dashboard/setup/approval',
          label: <Link href={RouteNames.Setup.approval}>Approval</Link>
        },
        { key: '/dashboard/setup/uom', label: <Link href={RouteNames.Setup.uom}>Unit of Measure</Link> },
        {
          key: '/dashboard/setup/uomc',
          label: <Link href={RouteNames.Setup.uomc}>Unit of Measure Conversion</Link>
        },
        {
          key: '/dashboard/setup/wallet',
          label: <Link href={RouteNames.Setup.wallet}>Wallet</Link>
        }
      ]
    },
    {
      type: 'group',
      label: 'Record type',
      children: [
        {
          key: '/dashboard/setup/recordtype',
          label: <Link href={RouteNames.Setup.recordtype}>Record Type</Link>
        }
      ]
    }
  ]
};

const adminHeaderItem: MenuItem = {
  key: '/dashboard/permissions',
  label: 'Permissions',
  children: [
    {
      key: '/dashboard/admin/user',
      label: <Link href="/dashboard/admin/user">User</Link>
    },
    {
      key: '/dashboard/admin/group',
      label: <Link href="/dashboard/admin/group">Group</Link>
    },
    {
      key: '/dashboard/admin/policy',
      label: <Link href="/dashboard/admin/policy">Permission Policy</Link>
    },
    {
      key: '/dashboard/admin/role',
      label: <Link href="/dashboard/admin/role">Role</Link>
    },
    {
      key: '/dashboard/admin/manage-ct',
      label: <Link href="/dashboard/admin/manage-ct">Manage CT</Link>
    },
    {
      key: '/dashboard/admin/acl',
      label: <Link href="/dashboard/admin/acl">Access Control List</Link>
    }
    // {
    //   key: '/dashboard/admin/territory',
    //   label: <Link href="/dashboard/admin/territory">Territory</Link>
    // }
  ]
};

const metabenchHeaderItem: MenuItem = {
  key: '/dashboard/metabench',
  label: 'MetaBench',
  children: [
    {
      key: '/dashboard/metabench/standard',
      label: <Link href="/dashboard/metabench/standard">Standard</Link>
    },
    {
      key: '/dashboard/metabench/custom',
      label: <Link href="/dashboard/metabench/custom">Custom</Link>
    },
    {
      key: '/dashboard/metabench/trigger',
      label: <Link href="/dashboard/metabench/trigger">Trigger</Link>
    },
    {
      key: '/dashboard/metabench/webhook',
      label: <Link href="/dashboard/metabench/webhook">Webhook</Link>
    },
    {
      key: '/dashboard/metabench/currency',
      label: <Link href="/dashboard/metabench/currency">Currency</Link>
    },
    {
      key: '/dashboard/metabench/currencyExchangeRate',
      label: <Link href="/dashboard/metabench/currencyExchangeRate">Currency Exchange Rate</Link>
    },
    {
      key: '/dashboard/metabench/selectionMetadata',
      label: <Link href="/dashboard/metabench/selectionMetadata">Selection Metadata</Link>
    },
    {
      key: '/dashboard/metabench/fieldsets',
      label: <Link href="/dashboard/metabench/fieldsets">FieldSets</Link>
    }
  ]
};

const datasetHeaderItem: MenuItem = {
  key: '/dashboard/dataset',
  label: 'Dataset',
  children: [
    {
      key: '/dashboard/dataset/ontology',
      label: <Link href="/dashboard/dataset/ontology">Ontology</Link>
    },
    {
      key: '/dashboard/dataset/dataset',
      label: <Link href="/dashboard/dataset/dataset">Dataset</Link>
    },
    {
      key: '/dashboard/dataset/bom',
      label: <Link href="/dashboard/dataset/bom">BoM</Link>
    }
  ]
};

const workflowHeaderItem: MenuItem = {
  key: '/dashboard/workflow',
  label: <Link href="/dashboard/workflow">Workflow</Link>
};

const approvalWorkflowHeaderItem: MenuItem = {
  key: '/dashboard/approval-workflow',
  label: <Link href="/dashboard/approval-workflow">Approval Workflow</Link>
};

const dashboardSidebarItem: ISidebarItem = {
  href: '/dashboard',
  id: 'dashboard',
  labelName: 'Dashboard'
};

const accountSidebarItem: ISidebarItem = {
  href: '/dashboard/crm/account',
  id: 'account',
  labelName: 'Account'
};

const opportunitySidebarItem: ISidebarItem = {
  href: '/dashboard/crm/opportunity',
  id: 'opportunity',
  labelName: 'Opportunities'
};

const campaignSidebarItem: ISidebarItem = {
  href: '/dashboard/crm/campaign',
  id: 'campaign',
  labelName: 'Campaigns'
};

const contactSidebarItem: ISidebarItem = {
  href: '/dashboard/crm/contact',
  id: 'contact',
  labelName: 'Contact'
};

const leadSidebarItem: ISidebarItem = {
  href: '/dashboard/crm/lead',
  id: 'lead',
  labelName: 'Leads'
};

// eslint-disable-next-line no-unused-vars
const crmSidebarItem: ISidebarItem = {
  id: 'crm',
  href: '/dashboard/crm/account',
  labelName: 'CRM',
  children: [accountSidebarItem, opportunitySidebarItem, campaignSidebarItem, contactSidebarItem, leadSidebarItem]
};

const QuoteSidebarItem: ISidebarItem = {
  href: '/dashboard/cpq/quote',
  id: 'quote',
  labelName: 'Quote'
};

// eslint-disable-next-line no-unused-vars
const cpqSidebarItem: ISidebarItem = {
  href: '/dashboard/cpq/quote',
  id: 'cpq',
  labelName: 'CPQ',
  children: [QuoteSidebarItem]
};

const contractSidebarItem: ISidebarItem = {
  href: '/dashboard/clm/contract',
  id: 'contract',
  labelName: 'Contracts'
};

const clauseLibrarySidebarItem: ISidebarItem = {
  href: '/dashboard/clm/clause',
  id: 'clauseLibrary',
  labelName: 'Clause Library'
};

const contractRepositorySidebarItem: ISidebarItem = {
  href: '/dashboard/clm/repository',
  id: 'contractRepository',
  labelName: 'Contract Repository'
};

const boMSidebarItem: ISidebarItem = {
  href: '/dashboard/clm/bom',
  id: 'clm/bom',
  labelName: 'BoM'
};

// eslint-disable-next-line no-unused-vars
const clmSidebarItem: ISidebarItem = {
  id: 'clm',
  href: '/dashboard/clm/contract',
  labelName: 'CLM',
  children: [contractSidebarItem, clauseLibrarySidebarItem]
};

const revenueEntitlementSidebarItem: ISidebarItem = {
  href: '/dashboard/revenueEntitlement',
  id: 'revenueEntitlement',
  labelName: 'Revenue Entitlement'
};

const templatesSidebarItem: ISidebarItem = {
  href: '/dashboard/template',
  id: 'template',
  labelName: 'Templates'
};

const approvalsSidebarItem: ISidebarItem = {
  href: '/dashboard/approval',
  id: 'approvals',
  labelName: 'Approval'
};

const datasetProductSidebarItem: ISidebarItem = {
  href: '/dashboard/dataset/pds',
  id: 'pds',
  labelName: 'Product DS'
};

const datasetCatalogSidebarItem: ISidebarItem = {
  href: '/dashboard/dataset/cds',
  id: 'cds',
  labelName: 'Catalog DS'
};

const datasetNSCSidebarItem: ISidebarItem = {
  href: '/dashboard/dataset/nsc',
  id: 'nsc',
  labelName: 'NSC DS'
};

// eslint-disable-next-line no-unused-vars
const datasetSidebarItem: ISidebarItem = {
  id: 'dataset',
  href: '/dashboard/dataset/contract',
  labelName: 'Dataset',
  children: [datasetProductSidebarItem, datasetCatalogSidebarItem, datasetNSCSidebarItem]
};

const reportsSidebarItem: ISidebarItem = {
  href: '/dashboard/reports',
  id: 'reports',
  labelName: 'Reports'
};

export const allLeftMenuItems: ISidebarItem[] = [
  dashboardSidebarItem,
  // crmSidebarItem,
  // cpqSidebarItem,
  // clmSidebarItem,
  boMSidebarItem,
  clauseLibrarySidebarItem,
  contractSidebarItem,
  contractRepositorySidebarItem,
  accountSidebarItem,
  opportunitySidebarItem,
  campaignSidebarItem,
  contactSidebarItem,
  leadSidebarItem,
  QuoteSidebarItem,
  revenueEntitlementSidebarItem,
  templatesSidebarItem,
  approvalsSidebarItem,
  // datasetSidebarItem,
  datasetProductSidebarItem,
  datasetCatalogSidebarItem,
  datasetNSCSidebarItem,
  reportsSidebarItem
];

export const opseraLeftMenuItems: ISidebarItem[] = [
  dashboardSidebarItem,
  // crmSidebarItem,
  // cpqSidebarItem,
  // clmSidebarItem,
  QuoteSidebarItem,
  contractSidebarItem,
  contractRepositorySidebarItem,
  accountSidebarItem,
  opportunitySidebarItem,
  revenueEntitlementSidebarItem,
  clauseLibrarySidebarItem,
  contactSidebarItem,
  campaignSidebarItem,
  leadSidebarItem,
  templatesSidebarItem,
  reportsSidebarItem
];

export const allTopMenuItems: MenuItem[] = [
  workshopHeaderItem,
  importHeaderItem,
  billingHeaderItem,
  qPilotHeaderItem,
  dashboardHeaderItem,
  dashboardHeaderItem2,
  quoteWorkSpaceItem,
  priceBookHeaderItem,
  catalogHeaderItem,
  setupHeaderItem,
  adminHeaderItem,
  metabenchHeaderItem,
  datasetHeaderItem,
  workflowHeaderItem,
  approvalWorkflowHeaderItem
];

export const opseraTopMenuItems: MenuItem[] = [
  dashboardHeaderItem,
  dashboardHeaderItem2,
  workshopHeaderItem,
  billingHeaderItem,
  priceBookHeaderItem,
  catalogHeaderItem,
  setupHeaderItem,
  adminHeaderItem,
  metabenchHeaderItem,
  datasetHeaderItem,
  qPilotHeaderItem,
  approvalWorkflowHeaderItem
];

export const iconMap = new Map();
iconMap.set('approval', '/icons/menu/approval.svg');
iconMap.set('quote', '/icons/menu/quote.svg');
iconMap.set('account', '/icons/menu/account.svg');
iconMap.set('clauseLibrary', '/icons/menu/clause.svg');
iconMap.set('contract', '/icons/menu/contracts.svg');
iconMap.set('contractRepository', FileProtectOutlined);
iconMap.set('template', '/icons/menu/contract-template.svg');
iconMap.set('lead', '/icons/menu/leads.svg');
iconMap.set('campaign', '/icons/menu/campaign.svg');
iconMap.set('contact', '/icons/menu/contact.svg');
iconMap.set('dashboard', '/icons/menu/dashboard.svg');
iconMap.set('opportunity', '/icons/menu/opportunity.svg');
iconMap.set('dataset', ReconciliationOutlined);
iconMap.set('shipment-tracker', TruckOutlined);
iconMap.set('pos', CalculatorOutlined);
iconMap.set('cds', CalculatorOutlined);
iconMap.set('nsc', CalculatorOutlined);
iconMap.set('revenueEntitlement', '/icons/menu/subscriptions.svg');
iconMap.set('CRM', ProjectOutlined);
iconMap.set('reports', FileZipOutlined);
