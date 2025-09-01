import { ITag } from './common';

export type ITemplate = {
  id: string;
  name: string;
  templateName: string;
  description?: string;
  entityType?: string;
  ownerId?: string;
  ownerName?: string;
  version?: number;
  effectiveDate?: number;
  expiryDate?: number;
  fileType?: string;
  fileName?: string;
  status?: string;
  qwExtId?: string;
  isActive?: boolean;
  isLatest?: boolean;
  createdBy?: string;
  createdDate?: number;
  lastModifiedBy?: string;
  lastModifiedDate?: number;
  tags?: ITag[];
  category?: string;
  subCategory?: object;
  filePath?: string;
  approvalStatus?: string;
  language?: string;
  templateType?: string;
  containerName?: string;
};

/* eslint-disable */
export enum ContractStep {
  INFORMATION = 'Information',
  CATALOG = 'Catalog',
  BAG = 'Bag'
}
