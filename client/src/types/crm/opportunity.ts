import { ITag } from '../common';

export type IOpportunity = {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  isLatest: boolean;
  parentName: string;
  opportunityNumber: number;
  opportunityStage: string;
  opportunityType: string;
  leadSoure: string;
  status: string;
  currencyIsoCode: string;
  expectedCloseDate: number | string;
  salesAmount: number;
  notes: string;
  customerBudget: number;
  accountId: string;
  campaignId: string;
  leadId: string;
  ownerId: string;
  orgname: string;
  parentopportunity: string;
  tags: ITag[];
};
