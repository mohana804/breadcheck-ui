/* eslint-disable*/

export enum BOM {
  List = 'BOM List',
  Detail = 'BOM Detail'
}

export type IBomData = {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  isLatest: boolean;
  createdBy: string;
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  entityName: string;
  datasetName: string;
  matchingRules: IMatchingRules[];
};

export type IMatchingRules = {
  Annualrevenue: string;
  Status: string;
  Tenantid: string;
};
