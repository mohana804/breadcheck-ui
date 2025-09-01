import { IProduct } from './product';
import { ITag } from '../common';

export type IGroupTemplate = {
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
  createdDate: number | string | Date;
  lastModifiedBy: string;
  lastModifiedDate: number | string | Date;
  tags: ITag[];
  tenantId: string;
  kvTags: any[];
  customFieldsJson: string;
  customFields: any;
  type: string;
  productId: string;
  product: IProduct;
};

export type IGroupAssociation = {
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
  createdDate: number | string | Date;
  lastModifiedBy: string;
  lastModifiedDate: number | string | Date;
  tags: ITag[];
  tenantId: string;
  kvTags: any[];
  customFieldsJson: string;
  customFields: any;
  parentId: string;
  childId: string;
  parentObject: string;
  childObject: string;
  default: boolean;
};

export type IGroupAssociations = {
  parentId: string;
  featureGorups: any[];
  optionsGroups: { groupTemplateId: string; options: any[] }[];
};
