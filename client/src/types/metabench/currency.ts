import { ITag } from '../common';

export type ICurrency = {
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
  effectivDate: number;
  currencyIsoCode: string;
  currencyDisplayName: string;
  currencyId: string;
  countryName: string;
};

export type ICurrencyExchangeRate = {
  id: string;
  name: string;
  description?: string;
  ownerId?: string;
  ownerName?: string;
  status?: string;
  qwExtId?: string;
  isActive?: boolean;
  isLatest?: boolean;
  createdBy?: string;
  createdDate?: number;
  lastModifiedBy?: string;
  lastModifiedDate?: number;
  tags?: ITag[];
  tenantId?: string;
  customFields?: object;
  baseCurrencyIsoCode?: string;
  targetCurrencyIsoCode?: string;
  exchangeRate?: number;
  effectiveDate?: number;
  source?: string;
};
