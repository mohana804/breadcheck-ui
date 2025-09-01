import React, { useContext } from 'react';

import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Col, Divider, Flex, Form, FormProps, Row, Tag } from 'antd';
import { isEmpty } from 'lodash';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';
import { ThemeContext } from '@/contexts/ThemeContext';
import { THEME } from '@/theme';
import { IMetadata } from '@/types/common';
import { groupMetadataFields } from '@/utils/form';

import Collapse from './Collapse';

type Props = {
  title?: string;
  fields: IMetadata[];
  listName: string;
  label?: string;
  labelField?: string;
  disableAdd?: boolean;
} & FormProps;

const CollapseForm: React.FC<Props> = ({ title, fields, listName, disableAdd, label, ...props }) => {
  const formValues = Form.useWatch([], props.form);
  const { theme: themeType } = useContext(ThemeContext);

  // eslint-disable-next-line
  const genExtra = (remove: (i: number | number[]) => any, itemIndex: number) => (
    <DeleteOutlined
      onClick={(event) => {
        event.stopPropagation();
        if (remove) {
          remove(itemIndex);
        }
      }}
    />
  );

  const fieldsGroups = groupMetadataFields(fields);

  const dividerStyle: React.CSSProperties = {
    borderColor: themeType === THEME.LIGHT ? '#0000000F' : 'white'
  };

  const buttonStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'flex-start',
    textAlign: 'left',
    width: '100%',
    border: 'solid 1px #D9D9D9',
    color: '#6161FF'
  };

  return (
    <Form layout="vertical" {...props}>
      <Form.List name={listName}>
        {(entries, { add, remove }) => (
          <>
            <Flex justify="space-between" align="center" className="mb-2">
              {title && <Title>{title}</Title>}
            </Flex>
            {isEmpty(entries) ? (
              <Empty type="colorful" />
            ) : (
              entries.map((entry, entryIndex) => {
                const field = formValues?.[listName]?.[entryIndex]?.['field']?.['label'];
                const value = formValues?.[listName]?.[entryIndex]?.['value'] || '';
                return (
                  <>
                    <Collapse
                      key={entry.key}
                      collapsible="header"
                      items={[
                        {
                          key: entryIndex + 1,
                          label: field ? field + ': ' + value : (label ? label : 'Item') + ' ' + (entryIndex + 1),
                          extra: disableAdd ? undefined : genExtra(remove, entry.name),
                          children: (
                            <>
                              {fieldsGroups.map((group, groupIndex) => (
                                <Row key={groupIndex} gutter={24} style={{ marginBottom: 12 }} align="bottom">
                                  {group.map((f) => (
                                    <Col key={groupIndex} span={f.span}>
                                      <GenericFormItem
                                        key={groupIndex}
                                        field={{
                                          ...f,
                                          name: [entryIndex, f.name as string],
                                          rules: [{ required: true }]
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
                    <Flex vertical align="center" style={{ width: 'fit-content' }}>
                      <Divider style={dividerStyle} type="vertical" />
                      <Tag style={{ width: 'fit-content' }}>And</Tag>
                      <Divider style={dividerStyle} type="vertical" />
                    </Flex>
                  </>
                );
              })
            )}
            {!disableAdd && (
              <Button style={buttonStyle} type="text" icon={<PlusCircleOutlined />} onClick={() => add()}>
                Add Another Field....
              </Button>
            )}
          </>
        )}
      </Form.List>
    </Form>
  );
};

export default CollapseForm;
