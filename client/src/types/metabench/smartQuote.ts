/* eslint-disable */
export enum SmartQuoteFormType {
  Header = 'Header',
  HeaderOpportunity = 'Header From Opportunity',
  LineItem = 'LineItem',
  Note = 'Notes',
  TC = 'T&C'
}

export enum SmartQuoteDetailTab {
  Binformation = 'Basic',
  Cinformation = 'Customer',
  Rinformation = 'Reqestor',
  Qlines = 'LineItem',
  Attachments = 'Attachments',
  TC = 'T&C',
  Notes = 'Notes'
}

export type IQuoteHeaderTableData = {
  isactive: boolean;
  islatest: boolean;
  selfapproveflg?: string | null;
  totalnetprice: number;
  createddate: number;
  lastmodifieddate: number;
  laststagedate: number;
  laststatusdate?: string | null;
  quoteexpirydate: number;
  quoteexpirydays: number;
  accountid?: string | null;
  accountname?: string | null;
  accountnumber?: string | null;
  accountteam?: string | null;
  adddress?: string | null;
  addressline1?: string | null;
  approvedate?: string | null;
  approveremailaddress?: string | null;
  approverid?: string | null;
  approvername?: string | null;
  contractid?: string | null;
  contractnumber?: string | null;
  contractpricelistname?: string | null;
  createdby?: string | null;
  currencyid?: string | null;
  currencyisocode?: string | null;
  customeraddress?: string | null;
  customeraddressline1?: string | null;
  customeremail?: string | null;
  customerfax?: string | null;
  customermarket?: string | null;
  customername?: string | null;
  customernumber?: string | null;
  customerphone: number;
  customerteam?: string | null;
  customfields?: string | null;
  description?: string | null;
  id: string;
  issueremail?: string | null;
  issuerfax?: string | null;
  issuerid?: string | null;
  issuername?: string | null;
  issuerphone?: string | null;
  lastmodifiedby?: string | null;
  legalentity?: string | null;
  name?: string | null;
  opportunitydesc?: string | null;
  opportunityid?: string | null;
  opportunitynum: string;
  opportunitystage?: string | null;
  ownerid?: string | null;
  ownername?: string | null;
  quotenumber: string;
  quotestage?: string | null;
  qwextid?: string | null;
  receiveremail?: string | null;
  receiverfax?: string | null;
  receiverid?: string | null;
  receivername?: string | null;
  receiverphone?: string | null;
  status?: string | null;
  submmittedfileid?: string | null;
  tags?: string | null;
  tenantid?: string | null;
  validity?: string | null;
  notes?: string | null;
  projectname: null;
};

export type IJobTableData = {
  id: string;
  name: string;
  status: string;
  ownerId: string;
  ownerName: string;
  isActive: boolean;
  isLatest: boolean;
  createdBy: string;
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  account: string;
  rowCount: number;
  jobId: string;
  successCount: number;
  failureCount: number;
  version: number;
  blodStorageUrl: string;
  datasetName: string;
  ontologyId: string;
  originalFileName: string;
  updatedFileName: string;
  previousFileHistory: object;
  additionalFields: object;
};
