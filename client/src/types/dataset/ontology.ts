import { IFieldDefinition } from '../metabench/metabench';

/* eslint-disable */
export enum DatasetFormType {
  Ontology = 'Ontology',
  Dataset = 'Dataset',
  BoM = 'BoM'
}

export enum OntologyFieldDefinitionFormType {
  Formula = 'Formula',
  List = 'List',
  Reference = 'Reference',
  RollUpSummary = 'Roll-Up Summary',
  Sequence = 'Sequence'
}

export enum Ontology {
  List = 'Ontologies',
  Detail = 'Ontology Detail'
}

export enum OntologyFieldSetTypes {
  Date = 'Date',
  Double = 'Double',
  Email = 'Email',
  Formula = 'Formula',
  Integer = 'Integer',
  List = 'List',
  Phone = 'Phone Number',
  Reference = 'Reference',
  RollUpSummary = 'Roll-Up Summary',
  Sequence = 'Sequence',
  String = 'String'
}

export type IOntologyData = {
  id: string;
  name: string;
  isActive: boolean;
  isLatest: boolean;
  createdBy: string;
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  hasMapper: boolean;
  apiName: string;
  rowNumber: number;
  sheetName: string;
  additionalFields: object;
  fieldDefinitions: IFieldDefinition[];
};

export type IOntologyFormulaData = {
  Field: 'field';
  Function: 'function';
  Operator: 'operator';
};

export type IOntologySequenceData = {
  Sequence: 'sequence';
};

export type IOntologyReferenceData = {
  ReferenceObjType: 'referenceObjType';
  ReferenceObjValue: 'referenceObjValue';
};

export type IOntologyRollupSummaryData = {
  SummarizedObject: 'summarizedObject';
  Operator: 'operator';
  Value: 'value';
};
