'use client';
import React, { useCallback, useEffect, useState } from 'react';

import { Form as AntForm, Col, Flex, Row, Skeleton, theme } from 'antd';
import { filter, find, includes, isEmpty, keys, map } from 'lodash';

import DynamicForm from '@/components/common/form/DynamicForm';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import {
  useGetAllMetabenchObjectsQuery,
  useGetSelectOptionsQuery,
  useGetSelectionsByObjectNameQuery
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { OntologyFieldDefinitionFormType } from '@/types/dataset/ontology';

import { ontologyFieldDefinitionNameLabelMap } from '../metadata/ontologyMetaData';

const formulaFormDataTypeMap: any = {
  Math: ['Integer', 'Double', 'NUMBER'],
  String: ['String', 'TEXT']
};

const referenceObjData = {
  'Custom Object': null,
  'Smart Object': null,
  'Standard Object': null
};

const sumDataTypes = ['Integer', 'Double', 'Formula', 'NUMBER', 'DOUBLE', 'float'];

type Props = {
  fieldDefinitions: any;
  formType: OntologyFieldDefinitionFormType;
  onCancel: () => any;
  initialValues?: { pricing: undefined; rateCard: undefined; rateCardEntries: undefined };
  parentForm: any;
  rowIndex: number;
  ontologyName?: string;
};

const FieldDefinitionForm: React.FC<Props> = ({
  fieldDefinitions,
  formType,
  onCancel,
  ontologyName,
  parentForm,
  rowIndex
}) => {
  const [form] = AntForm.useForm();
  const [refSecValiationForm] = AntForm.useForm();
  const { token } = theme.useToken();

  const [dynamicOptions, setDynamicOptions] = useState<any>([]);
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const customObjects = useGetAllMetabenchObjectsQuery(
    { pathName: ApiPathNames.Metabench.custom_object_all },
    { skip: formType !== OntologyFieldDefinitionFormType.Reference }
  );
  const datasets = useGetAllMetabenchObjectsQuery(
    { pathName: ApiPathNames.Metabench.datasets_all },
    { skip: formType !== OntologyFieldDefinitionFormType.Reference }
  );
  const entityDefinitions = useGetAllMetabenchObjectsQuery(
    { pathName: ApiPathNames.Metabench.entity_definition_all },
    { skip: formType !== OntologyFieldDefinitionFormType.Reference }
  );
  const smartObjects = useGetAllMetabenchObjectsQuery(
    { pathName: ApiPathNames.Metabench.ontologies_all },
    { skip: formType !== OntologyFieldDefinitionFormType.RollUpSummary }
  );
  const selectionsByObjectName = useGetSelectionsByObjectNameQuery(
    {},
    { skip: formType !== OntologyFieldDefinitionFormType.List }
  );

  const [referenceValueOptionsMap, setReferenceValueOptionsMap] = useState<any>(referenceObjData);

  const [showMasterOptions, setShowMasterOptions] = useState(false);
  const [selectedFieldDefinitions, setSelectedFieldDefinitions] = useState<any>([]); // used for ref. type

  useEffect(() => {
    if (
      formType === OntologyFieldDefinitionFormType.Reference &&
      entityDefinitions?.isSuccess &&
      datasets?.isSuccess &&
      customObjects?.isSuccess
    ) {
      setReferenceValueOptionsMap({
        'Custom Object': map(customObjects?.data, (dataset) => ({ objectName: dataset.name })),
        'Smart Object': map(datasets?.data, (dataset) => ({ objectName: dataset.name })),
        'Standard Object': map(entityDefinitions?.data, (sObject) => ({ objectName: sObject.name }))
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formType, customObjects, datasets, entityDefinitions]);

  //handling edit scenario
  useEffect(() => {
    if (!isEmpty(fieldDefinitions?.[rowIndex]?.validations)) {
      const validations = fieldDefinitions?.[rowIndex]?.validations;
      switch (formType) {
        case OntologyFieldDefinitionFormType.Formula:
          form.setFieldsValue({
            operator: validations[0]?.operator,
            function: validations[0]?.type,
            fields: validations[0]?.value
          });
          break;
        case OntologyFieldDefinitionFormType.List:
          break;
        case OntologyFieldDefinitionFormType.Reference:
          onChangeReferenceType(validations[0]?.type);
          onChangeReferenceObjectChange(validations[0]?.value);
          form.setFieldsValue({
            operator: validations[0]?.operator,
            referenceObjType: validations[0]?.type,
            referenceObjValue: validations[0]?.value,
            referenceObjValueFieldDefField: validations[0]?.valueRef,
            errorMessage: validations[0]?.errorMessage
          });
          if (!isEmpty(validations[0]?.propertyTypeValidations)) {
            refSecValiationForm?.setFieldValue('secondaryValidations', validations[0].propertyTypeValidations);
          }
          break;
        case OntologyFieldDefinitionFormType.RollUpSummary:
          form.setFieldsValue({
            operator: validations[0]?.operator,
            summarizedObject: validations[0]?.summarizeObject?.summarizedObject,
            value: validations[0]?.value
          });
          break;
        case OntologyFieldDefinitionFormType.Sequence:
          form.setFieldsValue({
            sequence: validations[0]?.value
          });
          break;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldDefinitions, rowIndex, referenceValueOptionsMap]);

  const onFormulaFunctionChange = useCallback(
    (value: any) => {
      setDynamicOptions([]);
      setDynamicOptions(
        filter(fieldDefinitions, (field) => includes(formulaFormDataTypeMap?.[value], field.fieldDataType))
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const onChangeReferenceType = useCallback(
    (value: any) => {
      setDynamicOptions('');
      setSelectedFieldDefinitions([]);
      setDynamicOptions(referenceValueOptionsMap[value]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [referenceValueOptionsMap]
  );

  const onChangeReferenceObjectChange = useCallback(
    (value: any) => {
      const metaData = find(entityDefinitions?.data, (i) => i.name === value);
      setSelectedFieldDefinitions(metaData?.fieldDefinitions);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entityDefinitions, entityDefinitions]
  );

  const onChangesummarizedObject = useCallback(
    (value: any) => {
      const findSelectedSOFields = find(smartObjects?.data, (so) => so.name === value)?.fieldDefinitions;
      setDynamicOptions('');
      setDynamicOptions(filter(findSelectedSOFields, (field) => includes(sumDataTypes, field.fieldDataType)));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [referenceValueOptionsMap]
  );

  const onListLoadOptionsChange = (event: any) => {
    setShowMasterOptions(event?.target?.checked);
  };

  const onMasterObjectOptionChange = useCallback(
    (value: any) => {
      setDynamicOptions('');
      setDynamicOptions(mapSelectList(selectionsByObjectName?.data?.[value]));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectionsByObjectName]
  );

  const mapSelectList = (options: any) => map(options, (option) => ({ label: option, value: option }));

  const getForm = () => {
    switch (formType) {
      case OntologyFieldDefinitionFormType.Formula:
        return (
          <>
            <Row gutter={24} style={{ marginBottom: 12 }} align="bottom">
              <Col span={12}>
                <GenericFormItem
                  field={{
                    cellClass: 'cell',
                    name: 'function',
                    type: FieldDataTypes.picklist,
                    hide: false,
                    isEditable: true,
                    rules: [{ required: true }],
                    isViewable: true,
                    label: ontologyFieldDefinitionNameLabelMap?.get('function'),
                    pinned: 'left',
                    options: selectOptionsQuery?.data?.['smart_obj_functions'],
                    optionsKeyField: 'displayName',
                    optionsNameField: 'displayName',
                    onChange: onFormulaFunctionChange,
                    span: 12
                  }}
                />
              </Col>
              <Col span={12}>
                <GenericFormItem
                  field={{
                    cellClass: 'cell',
                    name: 'operator',
                    type: FieldDataTypes.picklist,
                    hide: false,
                    isEditable: true,
                    rules: [{ required: true }],
                    isViewable: true,
                    label: ontologyFieldDefinitionNameLabelMap?.get('operator'),
                    options: selectOptionsQuery?.data?.['smart_obj_functiontype'],
                    optionsKeyField: 'displayName',
                    optionsNameField: 'displayName',
                    //onChange: onChangeOperator,
                    span: 12
                  }}
                />
              </Col>
              <Col span={12}>
                <GenericFormItem
                  field={{
                    cellClass: 'cell',
                    name: 'fields',
                    type: FieldDataTypes.picklist,
                    hide: false,
                    isEditable: true,
                    rules: [{ required: true }],
                    isViewable: true,
                    label: ontologyFieldDefinitionNameLabelMap?.get('fields'),
                    options: dynamicOptions,
                    optionsKeyField: 'label',
                    optionsNameField: 'label',
                    span: 12
                  }}
                  select={{
                    mode: 'multiple'
                  }}
                />
              </Col>
            </Row>
          </>
        );
      case OntologyFieldDefinitionFormType.List:
        return (
          <>
            <Row gutter={24} style={{ marginBottom: 12 }} align="bottom">
              <Col span={12}>
                <GenericFormItem
                  field={{
                    cellClass: 'cell',
                    name: 'getFromMasterObject',
                    type: FieldDataTypes.checkbox,
                    hide: false,
                    isEditable: true,
                    rules: [{ required: true }],
                    isViewable: true,
                    label: ontologyFieldDefinitionNameLabelMap?.get('getFromMasterObject'),
                    pinned: 'left',
                    span: 12
                  }}
                  checkbox={{
                    onChange: onListLoadOptionsChange
                  }}
                />
              </Col>
              {showMasterOptions ? (
                <>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'masterObjectType',
                        type: FieldDataTypes.picklist,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: true,
                        label: ontologyFieldDefinitionNameLabelMap?.get('masterObjectType'),
                        options: mapSelectList(keys(selectionsByObjectName.data)),
                        optionsKeyField: 'value',
                        optionsNameField: 'label',
                        onChange: onMasterObjectOptionChange,
                        span: 12
                      }}
                      select={{
                        loading: selectionsByObjectName.isLoading
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'masterOptions',
                        type: FieldDataTypes.picklist,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: true,
                        label: ontologyFieldDefinitionNameLabelMap?.get('masterOptions'),
                        options: dynamicOptions,
                        optionsKeyField: 'value',
                        optionsNameField: 'label',
                        span: 12
                      }}
                      select={{
                        mode: 'multiple'
                      }}
                    />
                  </Col>
                </>
              ) : (
                <>
                  {/* <Col span={12}>
              <GenericFormItem
                field={{
                  cellClass: 'cell',
                  name: 'plName',
                  type: FieldDataTypes.input,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  label: ontologyFieldDefinitionNameLabelMap?.get('plName'),
                  pinned: 'left',
                  span: 12
                }}
              />
            </Col> */}
                  {/* <AntForm.List name='options'>
              {(fields, { add, remove }) => (
                <>
                  <Flex align="center" justify="space-between" className="mb-2">
                      <Button type="text" icon={<PlusCircleOutlined />} onClick={add}>
                        Add
                      </Button>
                    </Flex>
                  {fields.length > 0 ? (
                    <>
                      <Flex gap="small" className={`px-1 py-1 font-bold`} style={{ background: token.colorPrimaryBg }}>
                      <div className="flex-1">
                            Value
                          </div>
                      </Flex>
                      <Flex  gap="small" align="center" className="py-1 px-1">
                            <div className="flex-1">
                            <GenericFormItem
                                field={{
                                  cellClass: 'cell',
                                  name: 'value',
                                  type: FieldDataTypes.input,
                                  hide: false,
                                  isEditable: true,
                                  rules: [{ required: true }],
                                  isViewable: true,
                                  span: 12
                                }}
                              />
                              </div>
                              <div className="!flex-none">
                                <Button
                                  className="!flex-none w-[32px]"
                                  icon={<DeleteOutlined />}
                                  onClick={() => remove()}
                                />
                              </div>
                          </Flex>
                    </>
                  ) : (
                    <Empty />
                  )}
                </>
              )}
            </AntForm.List> */}
                </>
              )}
            </Row>
          </>
        );
      case OntologyFieldDefinitionFormType.Reference:
        // eslint-disable-next-line no-case-declarations
        const operators: any = [
          { displayName: 'Equal to' },
          { displayName: 'Not equal to' },
          { displayName: 'Contains' }
        ];
        // eslint-disable-next-line no-case-declarations
        const secondaryValidationsFieldData: IMetadata[] = [
          {
            name: 'status',
            label: 'Status',
            type: FieldDataTypes.picklist,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true, message: 'Please enter Status' }],
            options: [{ displayName: 'SUCCESS' }, { displayName: 'FAILURE' }],
            optionsKeyField: 'displayName',
            optionsNameField: 'displayName'
          },
          {
            name: 'excelColumn',
            label: 'Column',
            type: FieldDataTypes.picklist,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true, message: 'Please enter Column' }],
            options: fieldDefinitions,
            optionsKeyField: 'label',
            optionsNameField: 'label'
          },
          {
            name: 'comparisonOperator',
            type: FieldDataTypes.picklist,
            hide: false,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            options: operators,
            optionsKeyField: 'displayName',
            optionsNameField: 'displayName',
            span: 12
          },
          {
            name: 'validationValue',
            type: FieldDataTypes.input,
            hide: false,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }]
          },
          {
            name: 'validationAction',
            type: FieldDataTypes.picklist,
            hide: false,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            options: [{ displayName: 'Ignore' }, { displayName: 'Failure' }],
            optionsKeyField: 'displayName',
            optionsNameField: 'displayName'
          },
          {
            cellClass: 'cell',
            name: 'errorMessage',
            type: FieldDataTypes.input,
            hide: false,
            isEditable: true,
            rules: [{ required: false }],
            isViewable: true,
            label: ontologyFieldDefinitionNameLabelMap?.get('errorMessage'),
            span: 12
          }
        ];
        return (
          <>
            {customObjects.isSuccess && datasets.isSuccess && entityDefinitions.isSuccess ? (
              <>
                <Title>Primary Validations</Title>
                <Row gutter={24} style={{ marginBottom: 12 }} align="bottom">
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'referenceObjType',
                        type: FieldDataTypes.picklist,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: true,
                        label: ontologyFieldDefinitionNameLabelMap?.get('referenceObjType'),
                        pinned: 'left',
                        options: selectOptionsQuery?.data?.['reference_obj_type'],
                        optionsKeyField: 'displayName',
                        optionsNameField: 'displayName',
                        onChange: onChangeReferenceType,
                        span: 12
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'operator',
                        type: FieldDataTypes.picklist,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: true,
                        label: ontologyFieldDefinitionNameLabelMap?.get('operator'),
                        options: operators,
                        optionsKeyField: 'displayName',
                        optionsNameField: 'displayName',
                        span: 12
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'referenceObjValue',
                        type: FieldDataTypes.picklist,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: true,
                        label: ontologyFieldDefinitionNameLabelMap?.get('referenceObjValue'),
                        options: dynamicOptions,
                        optionsKeyField: 'objectName',
                        optionsNameField: 'objectName',
                        onChange: onChangeReferenceObjectChange,
                        span: 12
                      }}
                      select={{
                        loading: customObjects.isLoading || datasets.isLoading || entityDefinitions.isLoading
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'referenceObjValueFieldDefField',
                        type: FieldDataTypes.picklist,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: true,
                        label: ontologyFieldDefinitionNameLabelMap?.get('referenceObjValueFieldDefField'),
                        options: selectedFieldDefinitions,
                        optionsKeyField: 'apiName',
                        optionsNameField: 'label',
                        span: 12
                      }}
                      select={{
                        loading: customObjects.isLoading || datasets.isLoading || entityDefinitions.isLoading
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'errorMessage',
                        type: FieldDataTypes.input,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: false }],
                        isViewable: true,
                        label: ontologyFieldDefinitionNameLabelMap?.get('errorMessage'),
                        span: 12
                      }}
                    />
                  </Col>
                </Row>
                <DynamicForm
                  form={refSecValiationForm}
                  title="Secondary Validations"
                  listName="secondaryValidations"
                  fields={secondaryValidationsFieldData}
                />
              </>
            ) : (
              <Skeleton active />
            )}
          </>
        );
      case OntologyFieldDefinitionFormType.RollUpSummary:
        return (
          <>
            {smartObjects.isSuccess ? (
              <Row gutter={24} style={{ marginBottom: 12 }} align="bottom">
                <Col span={12}>
                  <GenericFormItem
                    field={{
                      cellClass: 'cell',
                      name: 'summarizedObject',
                      type: FieldDataTypes.picklist,
                      hide: false,
                      isEditable: true,
                      rules: [{ required: true }],
                      isViewable: true,
                      label: ontologyFieldDefinitionNameLabelMap?.get('summarizedObject'),
                      pinned: 'left',
                      options: smartObjects?.data,
                      optionsKeyField: 'name',
                      optionsNameField: 'name',
                      onChange: onChangesummarizedObject,
                      span: 12
                    }}
                    select={{
                      loading: smartObjects.isLoading
                    }}
                  />
                </Col>
                <Col span={12}>
                  <GenericFormItem
                    field={{
                      cellClass: 'cell',
                      name: 'operator',
                      type: FieldDataTypes.picklist,
                      hide: false,
                      isEditable: true,
                      rules: [{ required: true }],
                      isViewable: true,
                      label: ontologyFieldDefinitionNameLabelMap?.get('operator'),
                      options: [{ displayName: 'SUM' }],
                      optionsKeyField: 'displayName',
                      optionsNameField: 'displayName',
                      span: 12
                    }}
                  />
                </Col>
                <Col span={12}>
                  <GenericFormItem
                    field={{
                      cellClass: 'cell',
                      name: 'value',
                      type: FieldDataTypes.picklist,
                      hide: false,
                      isEditable: true,
                      rules: [{ required: true }],
                      isViewable: true,
                      label: ontologyFieldDefinitionNameLabelMap?.get('value'),
                      options: dynamicOptions,
                      optionsKeyField: 'apiName',
                      optionsNameField: 'labelName',
                      span: 12
                    }}
                  />
                </Col>
              </Row>
            ) : (
              <Skeleton active />
            )}
          </>
        );
      case OntologyFieldDefinitionFormType.Sequence:
        return (
          <>
            <Row gutter={24} style={{ marginBottom: 12 }} align="bottom">
              <Col span={12}>
                <GenericFormItem
                  field={{
                    cellClass: 'cell',
                    name: 'sequence',
                    type: FieldDataTypes.input,
                    hide: false,
                    isEditable: true,
                    rules: [{ required: true }],
                    isViewable: true,
                    label: ontologyFieldDefinitionNameLabelMap?.get('sequence'),
                    pinned: 'left',
                    span: 12
                  }}
                />
              </Col>
            </Row>
          </>
        );
    }
  };

  const handleFinish = () => {
    const parentFormValues = { ...parentForm.getFieldsValue() };
    const currentformValues = { ...form.getFieldsValue() };
    const rowByIndex = { ...parentFormValues?.fieldDefinitions?.[rowIndex] };

    switch (formType) {
      case OntologyFieldDefinitionFormType.Formula:
        // eslint-disable-next-line no-case-declarations
        rowByIndex.validations = [
          {
            operator: currentformValues.operator,
            type: currentformValues.function,
            value: currentformValues.fields
          }
        ];
        break;
      case OntologyFieldDefinitionFormType.Reference:
        // eslint-disable-next-line no-case-declarations
        rowByIndex.validations = [
          {
            operator: currentformValues.operator,
            type: currentformValues.referenceObjType,
            value: currentformValues.referenceObjValue,
            valueRef: currentformValues.referenceObjValueFieldDefField,
            errorMessage: currentformValues.errorMessage,
            propertyTypeValidations: refSecValiationForm?.getFieldValue('secondaryValidations')
          }
        ];
        break;
      case OntologyFieldDefinitionFormType.RollUpSummary:
        rowByIndex.validations = [
          {
            operator: currentformValues.operator,
            summarizeObject: {
              masterObject: ontologyName,
              summarizedObject: currentformValues.summarizedObject
            },
            type: OntologyFieldDefinitionFormType.RollUpSummary,
            value: currentformValues.value
          }
        ];
        break;
      case OntologyFieldDefinitionFormType.Sequence:
        rowByIndex.validations = [
          {
            type: OntologyFieldDefinitionFormType.Sequence,
            value: currentformValues.sequence
          }
        ];
        break;
    }
    const _parentForm = { ...parentFormValues };
    const _fieldDefs: any = [..._parentForm.fieldDefinitions];
    _fieldDefs[rowIndex] = rowByIndex;
    parentForm.setFieldValue('fieldDefinitions', _fieldDefs);
    onCancel();
  };

  return (
    <>
      <Modal width={1050} open title={formType} onCancel={onCancel} footer={null}>
        <AntForm layout="vertical" form={form} onFinish={handleFinish}>
          <Flex vertical gap={token.padding} className="py-1 px-1">
            {getForm()}
          </Flex>
          <Row justify="end">
            <Button onClick={onCancel} type="default">
              Cancel
            </Button>
            <Button
              type="primary"
              style={{ width: '100%', marginBottom: token.paddingSM }}
              onClick={() => form.submit()}
            >
              Save
            </Button>
          </Row>
        </AntForm>
      </Modal>
    </>
  );
};

export default FieldDefinitionForm;
