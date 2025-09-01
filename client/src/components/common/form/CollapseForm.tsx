import React from 'react';

import { CaretRightOutlined, CloseOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Col, Collapse, Flex, Form, FormListFieldData, FormProps, Row } from 'antd';
import { isEmpty } from 'lodash';
import styled from 'styled-components';

import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';
import { IMetadata } from '@/types/common';
import { groupMetadataFields } from '@/utils/form';

import GenericFormItem from './GenericFormItem';

const StyledCollapse = styled(Collapse)`
  .ant-collapse-content-box {
    background-color: ${(props) => props.theme.antd.colorBgBase} !important;
  }
  .ant-collapse-header {
    background-color: ${(props) => props.theme.antd.colorPrimaryBg} !important;
  }
`;

type Props = {
  title?: string;
  fields: IMetadata[];
  listName: string;
  label?: string;
  labelField?: string;
  disableAdd?: boolean;
  // eslint-disable-next-line no-unused-vars
  fieldRender?: (field: FormListFieldData, index: number) => React.ReactNode;
  // eslint-disable-next-line no-unused-vars
  onAdd?: (callback: any) => void;
} & FormProps;

const CollapseForm: React.FC<Props> = ({
  title,
  fields,
  listName,
  disableAdd,
  label,
  labelField,
  onAdd,
  fieldRender,
  ...props
}) => {
  const formValues = Form.useWatch([], props.form);

  // eslint-disable-next-line
  const genExtra = (remove: (i: number | number[]) => any, itemIndex: number) => (
    <CloseOutlined
      onClick={(event) => {
        event.stopPropagation();
        if (remove) {
          remove(itemIndex);
        }
      }}
    />
  );

  const fieldsGroups = groupMetadataFields(fields);

  return (
    <Form layout="vertical" {...props}>
      <Form.List name={listName}>
        {(entries, { add, remove }) => (
          <>
            <Flex justify="space-between" align="center" className="mb-2">
              {title && <Title>{title}</Title>}
              {!disableAdd && (
                <Button type="text" icon={<PlusCircleOutlined />} onClick={() => (onAdd ? onAdd(add) : add())}>
                  Add
                </Button>
              )}
            </Flex>
            {isEmpty(entries) ? (
              <Empty type="colorful" />
            ) : (
              entries.map((entry, entryIndex) => {
                return (
                  <StyledCollapse
                    key={entry.key}
                    className="mb-2"
                    collapsible="header"
                    expandIcon={({ isActive }: { isActive?: boolean }) => (
                      <CaretRightOutlined rotate={isActive ? 90 : 0} />
                    )}
                    items={[
                      {
                        key: '1',
                        label: labelField
                          ? formValues?.[listName]?.[entryIndex]?.[labelField]
                          : (label ? label : 'Item') + ' ' + (entryIndex + 1),
                        extra: disableAdd ? undefined : genExtra(remove, entry.name),
                        children: fieldRender ? (
                          fieldRender(entry, entryIndex)
                        ) : (
                          <>
                            {fieldsGroups.map((group, groupIndex) => (
                              <Row key={groupIndex} gutter={24} style={{ marginBottom: 12 }} align="bottom">
                                {group.map((f) => (
                                  <Col key={f.label} span={f.span}>
                                    <GenericFormItem
                                      key={f.label}
                                      field={{
                                        ...f,
                                        name: [entryIndex, f.name as string]
                                        // rules: [{ required: true }]
                                      }}
                                    />
                                  </Col>
                                ))}
                              </Row>
                            ))}
                          </>
                        )
                      }
                    ]}
                  />
                );
              })
            )}
          </>
        )}
      </Form.List>
    </Form>
  );
};

export default CollapseForm;
