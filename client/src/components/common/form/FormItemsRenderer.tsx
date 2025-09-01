import React from 'react';

import { Col, FormInstance, Row } from 'antd';
import { each, isEmpty } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';
import { IFieldDefinition } from '@/types/metabench/metabench';
import { groupMetadataFields } from '@/utils/form';

import GenericFormItem from './GenericFormItem';

type Props = {
  rowGutter?: number;
  colGutter?: number;
  fields: IMetadata[];
  hideLabel?: boolean;
  form?: FormInstance;
  fullWidth?: boolean;
  objectSettings?: IFieldDefinition[];
};
const FormItemsRenderer: React.FC<Props> = ({
  form,
  fields,
  rowGutter,
  colGutter,
  fullWidth,
  objectSettings,
  hideLabel
}) => {
  const filterFields = () => {
    if (!objectSettings) return fields;

    let editFields: IMetadata[] = [];
    each(fields, (item) => {
      const objectSettingItem = objectSettings.find(
        (field) => (item.name as string).toLowerCase() === field.name?.toLowerCase()
      );
      if (objectSettingItem) editFields.push({ ...item, label: objectSettingItem.label });
      else if (!isEmpty(item.rules)) editFields.push(item);
    });
    return editFields;
  };
  const fieldGroups = groupMetadataFields(filterFields());
  return fieldGroups.map((group, index) => (
    <div key={Math.random()} className="w-full overflow-x-hidden">
      <Row
        gutter={[rowGutter || 24, colGutter || 24]}
        style={{
          marginBottom: index < fieldGroups.length - 1 ? (rowGutter === 0 ? rowGutter : rowGutter || 12) : 0,
          marginRight: colGutter ? -colGutter / 2 : -12
        }}
        align="bottom"
        className={fullWidth ? 'w-full' : ''}
      >
        {group.map((field) => (
          <Col key={field.label} span={field.span}>
            <GenericFormItem
              form={form}
              key={field.label}
              field={field}
              hideLabel={hideLabel}
              checkbox={field.type === FieldDataTypes.checkbox ? { onChange: field.onChange } : {}}
            />
          </Col>
        ))}
      </Row>
    </div>
  ));
};

export default FormItemsRenderer;
