import { IKvTag, ITag } from '../common';

export type FeatureOffering = {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  ownerName: string;
  status: string;
  qwExtId: string;
  isActive: true;
  isLatest: true;
  createdBy: string;
  createdDate: Date | number;
  lastModifiedBy: string;
  lastModifiedDate: Date | number;
  tags: ITag[];
  tenantId: string;
  kvTags: IKvTag[];
  customFields: Record<string, any>;
  groupTemplateId: string;
  featureId: string[];
};
