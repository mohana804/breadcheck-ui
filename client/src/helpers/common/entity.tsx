import { isEmpty, map } from 'lodash';
import each from 'lodash-es/filter';

import {
  getCreatedByColumn,
  getCreatedDateColumn,
  getLastModifiedByColumn,
  getLastModifiedDateColumn
} from '@/components/common/metadata/common';
import { FieldDataTypes, FieldTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getFieldNameToLabelMap = (entityDef: any) => {
  const nameLabelMap = new Map();
  each(entityDef?.fieldDefinitions, (eachFieldDef) => {
    nameLabelMap.set(eachFieldDef?.name, eachFieldDef?.label);
  });
  return nameLabelMap;
};

export const commonColumns: IMetadata[] = [
  // {
  //   cellClass: 'cell',
  //   name: 'tenantId',
  //   type: FieldDataTypes.input,
  //   hide: true,
  //   isEditable: false,
  //   isViewable: false,
  //   label: 'Tenant Id',
  //   span: 12
  // },
  // {
  //   name: 'qwExtId',
  //   type: FieldDataTypes.input,
  //   hide: true,
  //   isEditable: false,
  //   isViewable: false,
  //   label: 'Ext Id',
  //   span: 12
  // },
  // {
  //   name: 'id',
  //   type: FieldDataTypes.input,
  //   hide: true,
  //   isEditable: false,
  //   isViewable: false,
  //   label: 'Id',
  //   span: 12
  // },
  getCreatedByColumn(),
  getCreatedDateColumn(),
  getLastModifiedByColumn(),
  getLastModifiedDateColumn()
];

export const mapCustomFieldFormItems = (customFlds: any[]) => {
  const customLabelVals = customFlds.map((i: any) => {
    let type: any = FieldDataTypes.input;
    let options: any[] = [];
    const vals = isEmpty(i?.validations) ? [] : i?.validations[0].value;

    switch (i.fieldDataType) {
      case FieldDataTypes.checkbox_c:
        type = FieldDataTypes.checkbox;
        break;
      case FieldDataTypes.datetime_c:
        type = FieldDataTypes.datetime;
        break;
      case FieldDataTypes.picklist_c:
        options = map(vals ?? [], (e) => {
          return { id: e, name: e };
        });
        type = FieldDataTypes.picklist;
        break;
      case FieldDataTypes.text_c:
      default:
        type = FieldDataTypes.input;
        break;
    }

    return {
      cellClass: 'cell',
      fieldType: FieldTypes.custom,
      name: i?.apiName,
      type: type,
      hide: true,
      isEditable: true,
      isRequired: false,
      isViewable: true,
      labelName: <>i?.label</>,
      options,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    } as IMetadata;
  });
  return customLabelVals;
};
