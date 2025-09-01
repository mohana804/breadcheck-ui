/* eslint-disable */
export enum QPilotItemType {
  History = 'History',
  Files = 'Files',
  Media = 'Media',
  Storage = 'Storage',
  Conversations = 'conversations'
}
/* eslint-enable */

export type IAgent = {
  key:
    | 'dataAnalysis'
    | 'advancedAnalytics'
    | 'pdf'
    | 'q2c'
    | 'rasa'
    | 'contractPdf'
    | 'askPdf'
    | 'nlpSearch'
    | 'Opportunity';
  name:
    | 'Data Analysis'
    | 'Advanced Analytics'
    | 'Unstruct'
    | 'CPQ Agent'
    | 'Rasa Agent'
    | 'Contracts'
    | 'Ask PDF'
    | 'NLP Search'
    | 'Opportunity Agent';
};

export type IQPilotItem = {
  id: string;
  type: 'conversation' | 'file' | string;
  name?: string;
  pinned?: boolean;
  file?: File;
  user_id?: string;
  fileId?: string;
  fileIds?: string[]; // Added for consistency with QPilot.tsx
  faqs?: string[]; // Add FAQs field
  message?: string; // For FAQ handling
  messages?: IQPilotMessage[];
  status?: 'inprogress' | 'completed';
  createdAt?: Date | string | number;
  updatedAt?: Date | string | number;
};

export type Opportunity = {
  name: string;
  stage: string;
  amount: string;
  closeDate: string;
};

export type ParsedPdfType = {
  vendor: string;
  fields: Record<string, Record<string, string> | string>;
  table: { headers: string[]; rows: Record<string, string>[]; others: Record<string, string> };
};

export type ParsedPdfObjectType = {
  [key: string]: string;
};

export type IQPilotMessage = {
  type?: 'file' | 'text' | 'suggestion' | 'table' | 'object' | 'checkbox';
  parsedPdf?: ParsedPdfType | ParsedPdfObjectType;
  isUser: boolean;
  message?: any;
  timestamp?: string | Date;
  file?: File;
  fileId?: string;
  faqs?: string[];
  conversationId?: string;
  tabular?: boolean;
  data?: Opportunity[] | any;
  footer?: Opportunity[] | any;
  [key: string]: any;
  columns?: Opportunity[] | any;
};

export type ISupportedSources = {
  azure_cosmos: [];
  azure_sql: [];
};
