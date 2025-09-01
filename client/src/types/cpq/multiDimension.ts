import { ITag } from '../common';

export type IMDLocation = {
  id: string | null;
  tempId?: string;
  name?: string;
  tags?: ITag[];
  city?: string;
  custom?: string;
  state?: string;
  country?: string;
  region?: string;
  type?: string;
  description?: string;
  ownerId?: string;
  ownerName?: string;
  status?: string;
  qwExtId?: string;
  isActive?: boolean;
  isLatest?: boolean;
  createdBy?: string;
  createdDate?: Date | number;
  lastModifiedBy?: string;
  lastModifiedDate?: Date | number;
  tenantId?: string;
};

export type IMDTime = {
  id: string | null;
  name: string;
  tags?: ITag[];
  startDate: Date | number;
  endDate: Date | number;
  frequency: string;
  type: string;
  description?: string;
  ownerId?: string;
  ownerName?: string;
  status?: string;
  qwExtId?: string;
  isActive?: boolean;
  isLatest?: boolean;
  createdDate?: Date | number;
  lastModifiedBy?: string;
  lastModifiedDate?: Date | number;
  tenantId?: string;
};

export type IMDTimeLocationAssociation = {
  id: string | null;
  tempId?: string;
  name: string;
  tags?: ITag[];
  timeandlocation: {
    locationDimensions: IMDLocation[];
    timePeriodDimension: IMDTime;
  };
};

export type IMDQuoteAssociation = {
  id: string | null;
  name?: string;
  tags?: ITag[];
  tlDimensionName: string;
  tlDimensionId: string;
  quoteId: string;
};

export type IMDRecipeAssociation = {
  id: string | null;
  name?: string;
  tags?: ITag[];
  tlDimensionName: string;
  tlDimensionId: string;
  locationIds: string[];
  recipeId: string;
};

export type IMultiDimension = {
  timePeriod: string;
  startDate: Date | number;
  endDate: Date | number;
  timePeriodType?: string;
  // locationType?: string;
  // location?: string;,
  locations: IMDLocation[];
};
