import { ITag } from '../common';

export type IEntityDefinition = {
  apiName: string;
  createdBy: string;
  createdDate: number;
  fieldDefinitions: IFieldDefinition[];
  hasMapper: boolean;
  id: string;
  isActive: boolean;
  isLatest: boolean;
  label: string;
  lastModifiedBy: string;
  lastModifiedDate: number;
  name: string;
  objectType: string;
  rowNumber: number;
};

export type ITrigger = {
  createdBy: string;
  createdDate: number;
  customLogic: string;
  event: string;
  id: string;
  isActive: boolean;
  isCustom: boolean;
  isLatest: boolean;
  lastModifiedBy: string;
  lastModifiedDate: number;
  name: string;
  object: string;
  strategy: number;
};

export type IFieldDefinition = {
  apiName: string;
  defaultValue: number;
  description: string | null;
  editable: false;
  fieldDataType: string;
  fieldLength: number;
  fieldType: string;
  label: string;
  name: string | null;
  options: [];
  required: null;
  sequenceNumber: number;
  validations: IValidation[];
  visible: false;
};

export type IValidation = {
  type: string;
  operator: string | null;
  value: string | null;
  summarizeObject: object;
  masterObject: boolean;
};

/* eslint-disable */
export enum MetabenchLayoutType {
  Standard = 'Standard',
  Custom = 'Custom',
  Trigger = 'Trigger',
  Webhook = 'Webhook'
  // TriggerDashboard = 'Trigger Dashboard'
}

export type ISelectionMetadata = {
  createdBy: string;
  createdDate: number | Date;
  customFields: any;
  customFieldsJson: string;
  description: string;
  displayName: string;
  id: string;
  isActive: boolean;
  isLatest: boolean;
  kvTags: any[];
  lastModifiedBy: string;
  lastModifiedDate: number | Date;
  name: string;
  objectName: string;
  ownerId: string | null;
  ownerName: string | null;
  qwExtId: string | null;
  selectId: string;
  selectValue: string;
  tag: ITag[];
  tags: ITag[];
  tenantId: string | null;
};

export type ISelectionOptions = Record<string, ISelectionMetadata[]>;

export type IObjectSettings = {
  id: string;
  roleId: string;
  entity: string;
  type: string;
  createFields: IFieldDefinition[];
  listFields: IFieldDefinition[];
  detailFields: IFieldDefinition[];
  customFields: {
    hasCostProfile: boolean;
    hasPriceGroup: boolean;
    hasQuoteWaterfall: boolean;
    hasSummaryGroups: boolean;
    hasL1L2Groups: boolean;
    allowCurrencyChange: boolean;
    scrollSpy: string[];
  };
};
