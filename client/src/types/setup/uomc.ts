import { IKvTag, ITag } from '../common';

export type IUnitOfMeasureConversion = {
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
  kvTags: IKvTag[];
  customFields: {
    additionalProp1: {};
    additionalProp2: {};
    additionalProp3: {};
  };
  usageType: string;
  sourceUoM: string;
  targetUoM: string;
  expression: string;
  value: number;
};
