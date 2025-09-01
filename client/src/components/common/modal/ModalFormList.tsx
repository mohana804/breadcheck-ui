'use client';

import React, { useEffect } from 'react';

import { DeleteOutlined } from '@ant-design/icons';
import { Form as AntForm, Button, Card, Col, Flex, Form, FormInstance, Row, theme, Tooltip } from 'antd';
import { useWatch } from 'antd/es/form/Form';
import { filter, startCase } from 'lodash';

import Modal from '@/components/custom/Modal';
import { Text, Title } from '@/components/custom/Typography';
import { emptyCondition } from '@/components/setup/priceRecipe/helper';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { groupMetadataFields } from '@/utils/form';

import { getUserTaskMetadata } from '../approval-workflow/workflow';
import GenericFormItem from '../form/GenericFormItem';
import Loading from '../loading/Loading';

export type ModalFormListProps = {
  form: FormInstance<any>;
  open: boolean;
  mode?: Mode;
  fields: IMetadata[];
  onCancel: () => void;
  onSubmit: (values: any) => void; //eslint-disable-line
  title: React.ReactNode;
  formTitle?: React.ReactNode;
  primaryActionLabel?: string;
  submitting?: boolean;
  showResetButton?: boolean;
  width?: number;
  mask?: boolean;
  maskClosable?: boolean;
  style?: React.CSSProperties;
  zIndex?: number;
  listName?: string; // Name of the Form.List
  addLabel?: React.ReactNode; // Label for the add button
  userIds?: any;
};

const ModalFormList: React.FC<ModalFormListProps> = ({
  form,
  open,
  onCancel,
  mode,
  title,
  fields,
  formTitle,
  primaryActionLabel,
  submitting,
  showResetButton = false,
  onSubmit,
  width = 1050,
  mask = true,
  maskClosable = false,
  style,
  zIndex,
  listName = 'userTaskAssignment', // Default name for the Form.List
  addLabel = 'Add Item', // Default label for the add button
  userIds
}) => {
  const watchForm = useWatch(listName, form);

  const { token } = theme.useToken();

  const onFinish = () => {
    onSubmit(form.getFieldsValue());
  };

  const onResetField = () => {
    form.resetFields();
  };

  useEffect(() => {
    const isActiveField = fields.some((field: IMetadata) => field.name === 'isActive');
    const isActiveValueInForm = form.getFieldValue('isActive');

    if (isActiveField && isActiveValueInForm === undefined) {
      form.setFieldValue('isActive', true);
    }
  }, [fields]); // eslint-disable-line

  const fieldGroups = groupMetadataFields(fields);

  return (
    <Modal
      width={width}
      open={open}
      title={title}
      mask={mask}
      maskClosable={maskClosable}
      onCancel={onCancel}
      footer={null}
      style={style}
      zIndex={zIndex}
    >
      {submitting && <Loading />}
      <AntForm autoComplete="off" form={form} layout="vertical" style={{ maxHeight: '100%' }} scrollToFirstError>
        <div className="w-full overflow-auto pr-3 -mr-3" style={{ maxHeight: 'calc(100vh - 190px - 44px - 20px)' }}>
          {formTitle && <Title className="mb-2">{formTitle}</Title>}
          {fieldGroups.map((group, index) => (
            <Row key={index} gutter={24} style={{ marginBottom: 12 }} align="bottom">
              {group.map((field) => (
                <Col key={field.label} span={field?.span || 12}>
                  <GenericFormItem key={field.label} field={field} />
                </Col>
              ))}
            </Row>
          ))}
          <Form.List name={listName}>
            {(fieldsList, { add, remove }) => {
              return (
                <>
                  {fieldsList.map(({ key, name }) => {
                    const isChooseFromMatrix = watchForm?.[name]?.switch;
                    const metadata = getUserTaskMetadata(form, listName, mode, name, userIds, isChooseFromMatrix);
                    const editFields: any = filter(metadata, (e: any) => e?.isEditable);

                    const filterAssigneeFields = editFields.filter(
                      (field: any) =>
                        Array.isArray(field.name) &&
                        field.name[1] === 'filterAssignee' &&
                        field.name[2] !== 'limitOfApproval'
                    );

                    const limitOfApprovalFields = editFields.filter(
                      (field: any) =>
                        Array.isArray(field.name) &&
                        field.name[1] === 'filterAssignee' &&
                        field.name[2] === 'limitOfApproval'
                    );

                    const otherFields = editFields.filter(
                      (field: any) =>
                        !(
                          Array.isArray(field.name) &&
                          (field.name[1] === 'switch' || field.name[1] === 'filterAssignee')
                        )
                    );

                    const switchField = editFields.find(
                      (field: any) => Array.isArray(field.name) && field.name[1] === 'switch'
                    );

                    return (
                      <div
                        key={key}
                        style={{ marginBottom: 24, border: '1px solid #d9d9d9', padding: 16, borderRadius: 4 }}
                      >
                        <Flex vertical gap={8} className="rounded-md p-3">
                          <Flex justify="space-between" align="center">
                            <Text level={2} style={{ color: token.colorPrimary }}>
                              {startCase(listName) + ' ' + (key + 1)}
                            </Text>
                            <Tooltip title={`Delete ${startCase(listName) + ' ' + (key + 1)}`}>
                              <Button
                                shape="circle"
                                type="text"
                                icon={<DeleteOutlined />}
                                onClick={() => remove(name)}
                                style={{ color: token.colorError }}
                                className="text-base"
                              />{' '}
                            </Tooltip>
                          </Flex>

                          {filterAssigneeFields.length > 0 || limitOfApprovalFields.length > 0 ? (
                            <>
                              {switchField && (
                                <Row gutter={24} style={{ marginBottom: 12 }} align="bottom">
                                  <Col key={switchField.label} span={switchField.span || 24}>
                                    <GenericFormItem field={switchField} />
                                  </Col>
                                </Row>
                              )}
                              <Card title="Filter Assignee" size="small" style={{ marginBottom: 12 }}>
                                {groupMetadataFields(filterAssigneeFields).map((group, groupIndex) => (
                                  <Row key={groupIndex} gutter={24} style={{ marginBottom: 12 }} align="bottom">
                                    {group.map((field) =>
                                      field.type !== 'render' ? (
                                        <Col key={`${field.label}_${groupIndex}`} span={field?.span || 12}>
                                          <GenericFormItem field={field} />
                                        </Col>
                                      ) : (
                                        <Col key={`${field.label}_${groupIndex}`} span={field.span || 24}>
                                          {field.labelRenderer}
                                        </Col>
                                      )
                                    )}
                                  </Row>
                                ))}
                                {limitOfApprovalFields.length > 0 && (
                                  <Card
                                    title="Limit of Approval"
                                    size="small"
                                    style={{ marginBottom: 0, marginTop: 12 }}
                                    type="inner"
                                  >
                                    {groupMetadataFields(limitOfApprovalFields).map((group, groupIndex) => (
                                      <Row key={groupIndex} gutter={24} style={{ marginBottom: 12 }} align="bottom">
                                        {group.map((field) =>
                                          field.type !== 'render' ? (
                                            <Col key={`${field.label}_${groupIndex}`} span={field?.span || 12}>
                                              <GenericFormItem field={field} />
                                            </Col>
                                          ) : (
                                            <Col key={`${field.label}_${groupIndex}`} span={field.span || 24}>
                                              {field.labelRenderer}
                                            </Col>
                                          )
                                        )}
                                      </Row>
                                    ))}
                                  </Card>
                                )}
                              </Card>
                              {groupMetadataFields(otherFields).map((group, groupIndex) => (
                                <Row key={groupIndex} gutter={24} style={{ marginBottom: 12 }} align="bottom">
                                  {group.map((field) =>
                                    field.type !== 'render' ? (
                                      <Col key={`${field.label}_${groupIndex}`} span={field?.span || 12}>
                                        <GenericFormItem field={field} />
                                      </Col>
                                    ) : (
                                      <Col key={`${field.label}_${groupIndex}`} span={field.span || 24}>
                                        {field.labelRenderer}
                                      </Col>
                                    )
                                  )}
                                </Row>
                              ))}
                            </>
                          ) : (
                            // Render all fields outside the card if no filterAssignee/limitOfApproval fields
                            groupMetadataFields(editFields).map((group, groupIndex) => (
                              <Row key={groupIndex} gutter={24} style={{ marginBottom: 12 }} align="bottom">
                                {group.map((field) =>
                                  field.type !== 'render' ? (
                                    <Col key={`${field.label}_${groupIndex}`} span={field?.span || 12}>
                                      <GenericFormItem field={field} />
                                    </Col>
                                  ) : (
                                    <Col key={`${field.label}_${groupIndex}`} span={field.span || 24}>
                                      {field.labelRenderer}
                                    </Col>
                                  )
                                )}
                              </Row>
                            ))
                          )}
                        </Flex>
                      </div>
                    );
                  })}
                  <Button
                    type="dashed"
                    onClick={() => {
                      add({
                        assigneeType: null,
                        assigneeId: null,
                        conditions: [emptyCondition()]
                      });
                    }}
                    style={{ width: '100%' }}
                  >
                    {addLabel}
                  </Button>
                </>
              );
            }}
          </Form.List>
        </div>
        <Flex justify="space-between">
          {showResetButton && (
            <Flex className="mt-3" gap={8}>
              <Button type="primary" htmlType="button" loading={submitting} onClick={onResetField}>
                Reset
              </Button>
            </Flex>
          )}
          <Flex justify="end" className="mt-3 w-full" gap={8}>
            <Button htmlType="button" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="primary" htmlType="button" loading={submitting} onClick={onFinish}>
              {primaryActionLabel ? primaryActionLabel : mode === Mode.Create ? 'Create' : 'Save'}
            </Button>
          </Flex>
        </Flex>
      </AntForm>
    </Modal>
  );
};

export default ModalFormList;
