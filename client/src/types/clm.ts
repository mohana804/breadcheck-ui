import { IKvTag, ITag } from './common';

export interface MinimalContract {
  id: string;
  contractNumber: string;
  name: string;
  type?: string;
  status?: string;
  subType?: string;
  accountId?: string;
  accountName?: string;
  externalContractNumber?: string;
}

export interface IContract {
  contractType: string;
  subType: any;
  effectiveDate: any;
  type: string;
  // type: unknown;
  id: string;
  name: string;
  description: string | null;
  ownerId: string | null;
  ownerName: string | null;
  status: string | null;
  qwExtId: string | null;
  isActive: boolean;
  isLatest: boolean;
  createdBy: string | null;
  createdDate: number;
  lastModifiedBy: string | null;
  lastModifiedDate: number;
  tags: ITag[];
  tenantId: string | null;
  customFields: any;
  comments: string | null;
  contractNumber: string | null;
  accountId: string;
  accountName: string | null;
  productConfigurationId: string | null;
  opportunityId: string | null;
  opportunityName: string | null;
  quoteId: string | null;
  quoteName: string | null;
  externalContractNumber: string | null;
  contractStartDate: number;
  contractEndDate: number;
  activatedDate: number;
  activatedBy: string | null;
  contractCategory: string | null;
  versionNumber: string | null;
  companySignedById: string | null;
  companySignedByName: string | null;
  companySignedDate: number;
  amendmentEffectiveDate: number;
  ownerExpirationNotice: string | null;
  parentContractId: string | null;
  parentContractName: string | null;
  primaryContractId: string | null;
  primaryContractName: string | null;
  specialTerms: string | null;
  paymentTerm: string | null;
  endCustomerId: string | null;
  endCustomerName: string | null;
  customerSignedById: string | null;
  customerSignedDate: number;
  customerSignedTitle: string | null;
  lastApprovedDate: string | null;
  totalValue: number;
  currencyIsoCode: string | null;
  currencyId: string | null;
  documentUrl: string | null;
  errors: any[];
  locked: boolean;
  counterpartyPaper: boolean;
  documentUploadUrl?: string | null;
  termOfConfidentiality: number | null; // Updated to number | null for NDA contracts
  terminationTerms: string | null; // Kept as string | null, pending confirmation if this should also be number
  startDate: number | Date;
  endDate: number | Date;
  //new fields
  typeOfNdaDocument?: string | null;
  counterpartyName?: string | null;
  counterpartyAddress?: string | null;
  commodity?: string | null;
  department?: string | null;
  termLength?: string | null;
  termType?: string | null;
  expirationDate?: number | null;
  counterpartyReviewerName?: string | null;
  counterpartyReviewerEmail?: string | null;
  counterpartySignerName?: string | null;
  counterpartySignerEmail?: string | null;
  counterpartySignerTitle?: string | null;
}

export type IClause = {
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
  entityId?: string;
  entityName?: string;
  entityType?: string;
  clauseAppliedTo?: string;
  category?: string;
  subCategory?: string;
  // clauseName?: string;
  clauseText?: string;
  formattedClauseText?: string;
  comments?: string;
  legalFactor?: string;
  keywords?: string;
};

export type IAgreement = {
  category: string | null;
  containerName: string;
  contractId: string;
  createdBy: string;
  createdDate: number;
  customFields: Record<string, any>;
  description: string | null;
  documentType: string;
  envelopeId: string | null;
  filePath: string;
  fileType: string;
  id: string;
  isActive: boolean;
  isLatest: boolean;
  kvTags: IKvTag[];
  lastModifiedBy: string;
  lastModifiedDate: number;
  name: string;
  ownerId: string | null;
  ownerName: string | null;
  quoteId: string | null;
  qwExtId: string | null;
  status: string;
  subCategory: string | null;
  tags: ITag[];
  templateName: string;
  templateType: string;
  tenantId: string | null;
  version: number;
};

/* eslint-disable */
export enum ContractStep {
  INFORMATION = 'Information',
  CATALOG = 'Catalog',
  BAG = 'Bag'
}

export enum ContractInformationStep {
  GENERAL = 'General',
  CONTRACT_DETAILS = 'Contract Details',
  GENERATE_DOC = 'Generate Doc',
  SEND_FOR_REVIEW = 'Send For Review',
  DOCUSIGN = 'E-Signature'
}
