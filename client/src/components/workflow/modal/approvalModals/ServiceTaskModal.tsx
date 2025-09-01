'use client';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { DeleteOutlined } from '@ant-design/icons';
import { Form as AntForm, Button, Col, Flex, Row, theme, Tooltip, message } from 'antd';
import { useWatch } from 'antd/es/form/Form';
import { Form } from 'antd/lib';
import { filter, startCase } from 'lodash';

import { getServiceTaskMetadata, getServiceTaskMetadataForEdit } from '@/components/common/approval-workflow/workflow';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import ModalForm from '@/components/common/modal/ModalForm';
import { Text } from '@/components/custom/Typography';
import { conditionToString } from '@/components/setup/priceRecipe/helper';
import useAppSelector from '@/hooks/useAppSelector';
import { useGetPricingFieldsByObjectQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { WorkflowMode } from '@/types/workflow/workflow';
import { groupMetadataFields } from '@/utils/form';

import { modalStyle } from '../../custom/ModalStyle';
import HistoryModal from '../HistoryModal';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  templates: any;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
  userIds: any;
};

const ServiceTaskModal: React.FC<Props> = ({ ...props }) => {
  const { token } = theme.useToken();

  const { editedData, mode, open, onClose, onSubmit, userIds, templates } = props;
  const workflowMode = useAppSelector((state) => state.workflow.workflowMode);

  const [form] = AntForm.useForm<any>();
  const [formItems, setFormItems] = useState<any[]>([]);
  const [fieldOptions, setFieldOptions] = useState<any[]>([]);

  const serviceType = useWatch('serviceType', form);
  const objectApprover = useWatch(['notificationConfig', 'objectApprover'], form);
  const currentObject = useWatch(['modificationConfig', 'object'], form);
  const objectType = useAppSelector((state) => state.workflow.objectType);

  const modifyFields = 'modifyFields';
  const modifyFieldsValues = useWatch(['modificationConfig', modifyFields], form);
  const prevCurrentObjectRef = useRef<string | undefined>();

  // Derive duplicate selected fields in modifyFields
  const duplicateFields = useMemo(() => {
    const selected: string[] = Array.isArray(modifyFieldsValues)
      ? modifyFieldsValues
          .map((item: any) => item?.field)
          .filter((v: any): v is string => typeof v === 'string' && v.length > 0)
      : [];
    const dups = selected.filter((field, index) => selected.indexOf(field) !== index);
    // return unique duplicates
    return Array.from(new Set(dups));
  }, [modifyFieldsValues]);

  const quoteFieldsQuery = useGetPricingFieldsByObjectQuery('Quote');
  const contractFieldsQuery = useGetPricingFieldsByObjectQuery('Contract');
  const clauseFieldsQuery = useGetPricingFieldsByObjectQuery('Clause');
  const userFieldsQuery = useGetPricingFieldsByObjectQuery('User');
  const productFieldsQuery = useGetPricingFieldsByObjectQuery('Product');

  const mapOptions = (options: string[]) => options?.map((op) => ({ value: op, label: op }));

  useEffect(() => {
    handleChangeForm(serviceType, objectApprover);
    if (!objectApprover) {
      form.setFieldValue(['notificationConfig', 'receivers'], [{ value: 'shen@qworks.ai', label: 'Shen P' }]);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceType, objectApprover]);

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue({ ...editedData });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  // Clear modifyFields when currentObject changes
  useEffect(() => {
    if (!currentObject) return;

    if (prevCurrentObjectRef.current && prevCurrentObjectRef.current !== currentObject) {
      if (modifyFieldsValues && modifyFieldsValues.length > 0) {
        const clearedModifyFields = modifyFieldsValues?.map(() => ({ field: null, newValue: null }));
        form.setFieldValue(['modificationConfig', modifyFields], clearedModifyFields);
      }
    }

    prevCurrentObjectRef.current = currentObject;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentObject]);

  useEffect(() => {
    if (
      quoteFieldsQuery.data ||
      contractFieldsQuery.data ||
      productFieldsQuery.data ||
      userFieldsQuery.data ||
      clauseFieldsQuery.data
    ) {
      const fieldOptionsMap: Record<string, { value: string; label: string }[]> = {
        quote: mapOptions(quoteFieldsQuery.data),
        contract: mapOptions(contractFieldsQuery.data),
        clause: mapOptions(clauseFieldsQuery.data),
        user: mapOptions(userFieldsQuery.data),
        product: mapOptions(productFieldsQuery.data)
      };
      setFieldOptions(fieldOptionsMap[currentObject?.toLowerCase()] || []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentObject, quoteFieldsQuery, contractFieldsQuery, productFieldsQuery, userFieldsQuery, clauseFieldsQuery]);

  const handleChangeForm = (serviceType: string, objectApprover: boolean) => {
    const metadata = getServiceTaskMetadata(serviceType, objectApprover, userIds, templates, objectType);
    const editFields = filter(metadata, (e: any) => !e?.hide);
    setFormItems(editFields);
  };

  const handleSubmit = (values: any) => {
    if (duplicateFields.length > 0) {
      message.error('Duplicate fields detected, please ensure each selection is unique.');
      return;
    }
    let payload = { ...values, conditionExpression: conditionToString(values.conditions, true) };
    onSubmit(payload);
    form.resetFields();
  };

  const renderFormList: any = useCallback(() => {
    return (
      <Form.List name={['modificationConfig', modifyFields]}>
        {(fieldsList, { add, remove }) => (
          <>
            {fieldsList.map(({ key, name }) => {
              const metadata = getServiceTaskMetadataForEdit(serviceType, name, fieldOptions);
              const editFields: any = filter(metadata, (e: any) => e?.isEditable);

              return (
                <div key={key} style={{ marginBottom: 24, border: '1px solid #d9d9d9', padding: 16, borderRadius: 4 }}>
                  <Flex vertical gap={8} className="rounded-md p-3">
                    <Flex justify="space-between" align="center">
                      <Text level={2} style={{ color: token.colorPrimary }}>
                        {startCase(modifyFields) + ' ' + (key + 1)}
                      </Text>
                      <Tooltip title={`Delete ${startCase(modifyFields) + ' ' + (key + 1)}`}>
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

                    {groupMetadataFields(editFields).map((group, groupIndex) => (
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
                  </Flex>
                </div>
              );
            })}
            <Button
              className="mb-4"
              type="dashed"
              onClick={() => {
                add({
                  field: null,
                  newValue: null
                });
              }}
              style={{ width: '100%' }}
            >
              Add New Modify Field
            </Button>
          </>
        )}
      </Form.List>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldOptions]);

  return (
    <>
      {workflowMode === WorkflowMode.EditMode ? (
        <ModalForm
          style={modalStyle}
          mask={false}
          maskClosable={true}
          title={`Service Task Setup${duplicateFields.length > 0 ? ' *' : ''}`}
          width={800}
          fields={formItems}
          form={form}
          mode={mode}
          open={open}
          onCancel={onClose}
          onSubmit={handleSubmit}
        >
          {serviceType == 'MODIFY_DATA' && (
            <>
              {duplicateFields.length > 0 && (
                <div
                  style={{
                    backgroundColor: token.colorErrorBg,
                    border: `1px solid ${token.colorErrorBorder}`,
                    borderRadius: 6,
                    padding: '12px 16px',
                    marginBottom: 16,
                    color: token.colorErrorText
                  }}
                >
                  <Text style={{ color: token.colorErrorText }}>
                    Warning: Duplicate fields detected, please ensure each selection is unique.
                    <br />
                    <strong>Duplicate fields: {duplicateFields.join(', ')}</strong>
                  </Text>
                </div>
              )}
              {renderFormList()}
            </>
          )}
        </ModalForm>
      ) : (
        <HistoryModal editedData={editedData} open={open} onClose={onClose} title={'Condition'} />
      )}
    </>
  );
};

export default ServiceTaskModal;
