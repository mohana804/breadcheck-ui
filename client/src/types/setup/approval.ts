import { ITag } from '../common';

export type IApproval = {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  ownerName: string;
  status: string;
  qwExtId: string;
  isActive: boolean;
  isLatest: boolean;
  createdBy: any;
  createdDate: number;
  lastModifiedBy: any;
  lastModifiedDate: number;
  tags: ITag[];
  tenantId: string;
  customFields: any;
  targetObject: string;
  sequence: number;
  dependentProcess: string;
  approvalType: string;
  entryCriteria: {
    object: string;
    field: string;
    operator: string;
    value: number;
    bitwiseOperator: string;
    entryCriteria: string;
    minValue: number;
    maxValue: number;
  };
  approvalCriteria: string;
};

/* eslint-enable*/
