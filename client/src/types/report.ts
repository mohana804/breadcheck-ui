export interface ReportDataPoint {
  name: string;
  value: number;
}

export interface ReportFilters {
  fromCreatedDate: string;
  toCreatedDate: string;
  fromModifiedDate?: string;
  toModifiedDate?: string;
  createdBy?: string;
  accountId?: string;
  opportunityId?: string;
}

export interface GenerateReportRequest {
  type: 'account' | 'contract';
  filters: ReportFilters;
}

export interface GenerateReportResponse {
  data: ReportDataPoint[];
}
