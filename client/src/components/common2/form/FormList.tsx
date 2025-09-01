/* eslint-disable no-unused-vars */
import React from 'react';

import { DeleteOutlined } from '@ant-design/icons';
import { Col, Row } from 'antd';
import { StoreValue } from 'antd/es/form/interface';
import { isEmpty, last, startCase } from 'lodash';

import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';
import { IMetadataV2 } from '@/types/metadata';

import { Button } from '../Button';
import { CustomBar, CustomBarProps } from '../CustomBar';
import { Form } from './Form';
import { FormItemsRenderer } from './FormItemsRenderer';

export type FormListRef = { add?: (values?: StoreValue, idx?: number) => void; remove?: (idx: number) => void };
export type FormListProps = {
  name: string | (string | number)[];
  label?: string;
  height?: string | number;
  metadata?: IMetadataV2[];
  customBar?: CustomBarProps;
  suppressEdit?: boolean;
  itemRenderer?: (itemIdx: number) => React.ReactNode;
};

export const FormList = React.forwardRef<FormListRef, FormListProps>(
  ({ name, label, height, metadata, customBar, suppressEdit, itemRenderer }, ref) => {
    // STATES
    // QUERIES
    // EFFECTS
    // METHODS

    // REF
    let addFn: FormListRef['add'] | undefined;
    let removeFn: FormListRef['remove'] | undefined;
    React.useImperativeHandle(ref, () => ({ add: addFn, remove: removeFn }));

    const listName = label ?? startCase(String(typeof name === 'string' ? name : last(name)));
    return (
      <Form.List name={name}>
        {(fields, { add, remove }) => {
          addFn = add;
          removeFn = remove;

          return (
            <React.Fragment>
              <CustomBar
                left={() => [<Title key={Math.random().toString()}>{listName}</Title>]}
                right={
                  suppressEdit
                    ? undefined
                    : (common) => [common.add({ children: 'Add', type: 'text', onClick: () => add() })]
                }
                className="mt-3 mb-2"
                {...customBar}
              />
              <div
                style={
                  height
                    ? {
                        height: `calc( ${typeof height === 'string' ? height : height + 'px'} - 48px`,
                        overflowY: 'auto'
                      }
                    : {}
                }
                className="-mb-3"
              >
                {isEmpty(fields) && <Empty />}
                {!isEmpty(fields) &&
                  fields.map((field) => (
                    <Row key={listName + field.name} className="items-end mb-3">
                      <Col span={suppressEdit ? 24 : 22}>
                        {itemRenderer && itemRenderer(field.name)}
                        {metadata && <FormItemsRenderer key={Math.random().toString()} items={metadata} />}
                      </Col>
                      {!suppressEdit && (
                        <Col span={2}>
                          <Button icon={<DeleteOutlined />} type="text" onClick={() => remove(field.name)} />
                        </Col>
                      )}
                    </Row>
                  ))}
              </div>
            </React.Fragment>
          );
        }}
      </Form.List>
    );
  }
);

FormList.displayName = 'FormList';
