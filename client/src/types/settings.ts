import { ITag } from './common';

export type IChevron = {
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
  tags: any[];
  tenantId: string;
  customFieldsJson: string;
  customFields: any;
  lableName: string;
  entityName: string;
  userId: string;
};

export type IPreferences = {
  createdBy: null | string;
  createdDate: number;
  customFields: any;
  customFieldsJson: string;
  description: string;
  id: string;
  isActive: boolean;
  isLatest: boolean;
  lastModifiedBy: string;
  lastModifiedDate: number;
  settings: {
    themeName: 'light' | 'dark';
    themeType: 'light' | 'dark';
    quoteSerialNumber: string;
    latestQuoteSerialNumber: string;
    displayQuoteStatusBar: boolean;
    enableInstalledBaseCallback: boolean;
  };
  status: null;
  tags: ITag[];
  tenantId: string;
  userId: string;
};

export type SettingsViewProps = { selectedTab?: string; preferences: IPreferences; type?: string };

/* eslint-disable */
export enum DynamicLayoutType {
  General = 'General',
  Advanced = 'Advanced',
  ElementManager = 'ElementManager',
  TemplateManager = 'TemplateManager',
  PageManager = 'PageManager'
}

export enum QuoteSettingsLayoutType {
  Header = 'Header',
  Catalog = 'Catalog',
  Bag = 'Bag',
  Others = 'Others'
}
/* eslint-enable */
