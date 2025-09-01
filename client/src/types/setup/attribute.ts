import { ITag } from '../common';

export type IAttribute = {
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
  attributeName: string;
  attributeId: string;
  isDefault: boolean;
  default: boolean;
  attributeType: string;
  attributeValueType: string;
  attributeValues?: IAttributeValue[];
};

export type IAttributeGroup = {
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
  attributes: IAttribute[];
};

export type IAttributeValue = {
  id: string;
  attribute: IAttribute;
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
  customFields: {};
  attributeName: string;
  attributeId: string;
  isDefault: boolean;
  default: boolean;
};

/* eslint-disable */
export enum IAttributeType {
  text = 'text',
  number = 'number',
  datetime = 'datetime'
}
