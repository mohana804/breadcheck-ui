import { IMetadata } from '@/types/common';
import { IField } from '@/types/form';

export const groupFields = (fields: IField[]) => {
  let sumCols = 0;
  let maxCols = 24;
  let result: IField[][] = [];
  let tempArr: IField[] = [];

  fields.forEach((field) => {
    if (sumCols >= maxCols) {
      result.push(tempArr);
      sumCols = field.col;
      tempArr = [field];
    } else {
      tempArr.push(field);
      sumCols += field.col;
    }
  });

  if (tempArr.length) {
    result.push(tempArr);
  }

  return result;
};

export const groupMetadataFields = (fields: IMetadata[]) => {
  let sumCols = 0;
  let maxCols = 24;
  let result: IMetadata[][] = [];
  let tempArr: IMetadata[] = [];

  fields.forEach((field) => {
    sumCols += field.span || 24;
    if (sumCols > maxCols) {
      result.push(tempArr);
      sumCols = field.span || 24;
      tempArr = [field];
    } else {
      tempArr.push(field);
    }
  });

  if (tempArr.length) {
    result.push(tempArr);
  }

  return result;
};
