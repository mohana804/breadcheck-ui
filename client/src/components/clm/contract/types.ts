// Types for shared interfaces
export interface NlpSearchContract {
  contractId: string;
  contractNumber: string;
  contractName: string;
  documents: Record<string, { content: string }[]>;
}
export interface SummarySections {
  conciseSummary: string;
  keyThemes: string;
  keywords: string;
}
export interface VaultDocument {
  id: string;
  name: string;
  uploadDate: string;
  file: File;
  status?: 'inprogress' | 'completed';
  pinned?: boolean;
  type: string;
}
export interface PdfStatusResponse {
  status: string;
  output: string;
  error?: { message: string };
}
export interface ModalState {
  mode: any;
  data?: any;
  initialValues?: any;
  title?: string;
  entity: any;
  activeStep?: string;
}
export interface ParsedPdfObjectType {
  metadata: Record<string, { value: string } | string>;
  clauses: Array<{ clauseName: string; clauseText: string }>;
}
export interface IQPilotMessage {
  isUser: boolean;
  type: 'text' | 'file' | 'object';
  message?: string;
  file?: File;
  parsedPdf?: ParsedPdfObjectType | undefined;
  message_id: string;
  contractId?: string;
}
export interface MetadataField {
  label?: string;
  value: string;
}
