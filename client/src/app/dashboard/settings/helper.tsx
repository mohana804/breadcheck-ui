import {
  DollarOutlined,
  FileTextOutlined,
  LinkOutlined,
  NodeExpandOutlined,
  PartitionOutlined,
  RocketOutlined,
  SettingOutlined,
  UserOutlined
} from '@ant-design/icons';

import { LabelNames } from '@/constants/app';

export const settings = [
  {
    path: 'generalSettings',
    icon: SettingOutlined,
    color: 'colorPrimary',
    title: 'General Settings',
    description: 'Description',
    subDescription: '2 lines'
  },
  {
    path: 'connectors',
    icon: LinkOutlined,
    color: 'blue6',
    title: 'Connectors',
    description: 'Description',
    subDescription: '2 lines'
  },
  {
    path: 'billingSettings',
    icon: DollarOutlined,
    color: 'orange6',
    title: 'Billing Settings',
    description: 'Description',
    subDescription: '2 lines'
  },
  {
    path: 'offerConfiguration',
    icon: NodeExpandOutlined,
    color: 'purple6',
    title: `${LabelNames.offer_quote} Configuration`,
    description: 'Description',
    subDescription: '2 lines'
  },
  {
    path: 'contractConfiguration',
    icon: FileTextOutlined,
    color: 'cyan6',
    title: 'Contract Configuration',
    description: 'Description',
    subDescription: '2 lines'
  },
  {
    path: 'userSettings',
    icon: UserOutlined,
    color: 'blue6',
    title: 'User Settings',
    description: 'Description',
    subDescription: '2 lines'
  },
  {
    path: 'subscriptionConfiguration',
    icon: PartitionOutlined,
    color: 'green6',
    title: 'Subscription Configuration',
    description: 'Description',
    subDescription: '2 lines'
  },
  {
    path: 'workspaceConfiguration',
    icon: RocketOutlined,
    color: 'red6',
    title: 'Workspace Configuration',
    description: 'Description of Setting',
    subDescription: '2 lines'
  }
];

export const generalTabs = [
  { key: 'product', label: 'Product' },
  { key: 'priceListItem', label: 'Price List Item' },
  { key: 'quote', label: 'Quote' },
  { key: 'contract', label: 'Contract' }
];

export const offerTabs = [
  { key: 'header', label: 'Header' },
  { key: 'catalog', label: 'Catalog' },
  { key: 'bag', label: 'Bag' },
  { key: 'others', label: 'Others' }
];

export const contractsTabs = [
  { key: 'header', label: 'Header' },
  { key: 'scrollSpy', label: 'Scroll Spy' },
  { key: 'orgSetting', label: 'Org Setting' }
];

export const connectorsTabs = [
  { key: 'salesforce', label: 'Salesforce' },
  { key: 'docuSign', label: 'E-Sign' },
  { key: 'emailServices', label: 'Email Services' }
];

export const billingTabs = [
  { key: 'billingPreferences', label: 'Billing Preference Config' },
  { key: 'taxInvoices', label: 'Tax & Invoice Config' }
];

/* eslint-disable */
export enum GeneralSettingQuoteTab {
  Header = 'Header',
  Catalog = 'Catalog/Add Products',
  Bag = 'Bag'
}
/* eslint-disable */
