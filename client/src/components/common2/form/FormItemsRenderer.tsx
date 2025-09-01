import React from 'react';

import { Col, Row } from 'antd';
import { Gutter } from 'antd/es/grid/row';
import { isEmpty } from 'lodash';

import { IFieldDefinition } from '@/types/metabench/metabench';
import { IMetadataV2 } from '@/types/metadata';

import { FormItem } from './FormItem';
import { groupFieldsBySpan } from './util';

export type FormItemsRendererProps = {
  items: IMetadataV2[];
  gutter?: Gutter;
  hideLabel?: boolean;
  objectSettings?: IFieldDefinition[];
};
export const FormItemsRenderer: React.FC<FormItemsRendererProps> = ({ items, gutter, hideLabel, objectSettings }) => {
  const filterFields = () => {
    if (!objectSettings) return items;

    let editFields: IMetadataV2[] = [];
    items.forEach((item) => {
      const objectSettingItem = objectSettings.find(
        (field) => (item.name as string).toLowerCase() === field.name?.toLowerCase()
      );
      if (objectSettingItem) editFields.push({ ...item, label: objectSettingItem.label });
      else if (!isEmpty(item.formItemProps?.rules)) editFields.push(item);
    });

    return editFields;
  };
  const fieldGroups = groupFieldsBySpan(filterFields().filter((item) => !item.hideFromForm));
  return fieldGroups.map((group, index) => (
    <div key={Math.random()} className="w-full overflow-x-hidden">
      <Row
        gutter={gutter ?? 24}
        style={{ marginBottom: index < fieldGroups.length - 1 ? 12 : 0, marginRight: gutter ? -gutter / 2 : -12 }}
        align="bottom"
      >
        {group.map((field) => (
          <Col key={JSON.stringify(field.name)} span={field.formItemProps?.span ?? 12}>
            <FormItem field={field} hideLabel={hideLabel} />
          </Col>
        ))}
      </Row>
    </div>
  ));
};
