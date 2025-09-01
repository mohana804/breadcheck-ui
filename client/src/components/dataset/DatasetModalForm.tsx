/* eslint-disable no-case-declarations */
/* eslint-disable no-unused-vars */
'use client';
import React, { useEffect, useReducer, useState } from 'react';

import { SettingOutlined } from '@ant-design/icons';
import { Flex, Form as AntForm, Row, Col, Divider, Tooltip } from 'antd';
//import dayjs from 'dayjs';
import { find, includes, isEmpty, map, reduce } from 'lodash';
import filter from 'lodash-es/filter';
import styled from 'styled-components';

import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import { FieldDataTypes, HTTP_STAUTS_CODES } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  metabench_uri,
  useGetAllMetabenchObjectsQuery,
  useGetSelectOptionsQuery,
  useUpsertBOMObjectMutation,
  useUpsertDatasetMutation,
  useUpsertSmartObjectMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { DatasetFormType, OntologyFieldDefinitionFormType, OntologyFieldSetTypes } from '@/types/dataset/ontology';
import { Mode } from '@/types/modal';
import { getLocalStorage } from '@/utils/localStorage';

import { getBoMMetadata } from './metadata/bomMetaData';
import { datasetNameLabelMap, fieldDefinitionNameLabelMap, getDatasetMetadata } from './metadata/datasetMetaData';
import { getOntologyMetadata, ontologyNameLabelMap } from './metadata/ontologyMetaData';
import FieldDefinitionForm from './ontology/FieldDefinitionForm';
import DynamicForm from '../common/form/DynamicForm';
import GenericFormItem from '../common/form/GenericFormItem';
import Loading from '../common/loading/Loading';

import './dataset.css';

const StyledRowDiv = styled.div`
  height: 50px;
  .ant-select-multiple {
    height: 40px;
    overflow-y: scroll;
  }
  .checkbox {
    .ant-form-item-control-input {
      margin-left: 1rem;
      margin-top: 1rem;
    }
  }
`;

type Props = {
  editedData: any;
  fieldListData?: any;
  mode?: Mode;
  open: boolean;
  openedEntity: DatasetFormType;
  onClose: () => any;
  onRefetchData?: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const initialFormDefinitionState = {
  fieldDefinitions: [],
  isModalOpen: false,
  type: null,
  index: null
};

const DatasetModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, fieldListData = [], mode, open, onClose, openedEntity, onRefetchData, onSubmit } = props;

  const [form] = AntForm.useForm<any>();
  const [fieldDefinitionForm] = AntForm.useForm();
  const [isLoading, setIsLoading] = useState(false);

  const [fieldDefinitionFormState, setFieldDefinitionFormState] = useReducer(
    (data: any, partialData: any) => ({ ...data, ...partialData }),
    { ...initialFormDefinitionState }
  );

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allEntityDefsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.entity_definition_all });
  const allSmartObjects = useGetAllMetabenchObjectsQuery(
    { pathName: ApiPathNames.Metabench.ontologies_all },
    { skip: openedEntity !== DatasetFormType.Dataset }
  );
  const allDatasetObjectsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.datasets_all });
  const [upsertSmartObject] = useUpsertSmartObjectMutation();
  const [upsertDataset] = useUpsertDatasetMutation();
  const [upsertBom] = useUpsertBOMObjectMutation();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [autoCompleteOptions, setAutoCompleteOptions] = useState<any>([]);
  const [dynamicFields, setDynamicFields] = useState<any>(fieldListData);

  const rowNumberFormVal = AntForm.useWatch('rowNumber', form);
  const sheetNameFormVal = AntForm.useWatch('sheetName', form);
  const hasMapperFormVal = AntForm.useWatch('hasMapper', form);
  const isDSImportDatatoTablesFormVal = AntForm.useWatch('stdObjectMappingRequired', form);
  const ontologyIdFormVal = AntForm.useWatch('ontologyId', form);

  useEffect(() => {
    form.setFieldsValue({
      rowNumber: 1,
      sheetName: 'Sheet1',
      isActive: true,
      hasMapper: true
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (openedEntity === DatasetFormType.Dataset) {
      if (!isDSImportDatatoTablesFormVal) {
        setDynamicFields(filter(dynamicFields, (df) => !includes(['entityName', 'entityField'], df.name)));
      } else {
        setDynamicFields(fieldListData);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openedEntity, isDSImportDatatoTablesFormVal]);

  const token = getLocalStorage('accessToken');
  const uploadprops: any = {
    accept: '.csv, .xls, .xlsx',
    action: `${metabench_uri}/${openedEntity === DatasetFormType.Dataset ? 'files' : 'ontologies'}/headers`,
    data: {
      rowNumber: rowNumberFormVal ?? 1,
      sheetName: sheetNameFormVal ?? 'Sheet1'
    },
    disabled: openedEntity === DatasetFormType.Dataset && isEmpty(ontologyIdFormVal),
    headers: {
      Authorization: `Bearer ${token}`
    },
    name: 'file',
    onChange(info: any) {
      console.log(info);

      if (info.file.status !== 'uploading') {
        //console.log(info.file, info.fileList);
      }
      if (info.file.status === 'done') {
        if (openedEntity === DatasetFormType.Dataset) {
          setAutoCompleteOptions(map(info.file.response.data, (option) => ({ key: option, value: option })));
        } else {
          if (info?.file?.response?.data?.fieldDefinitions) {
            //fieldDefinitionForm.setFieldsValue({ fieldDefinitions: info.file.response.data.fieldDefinitions });
            fieldDefinitionForm.setFieldValue('fieldDefinitions', info.file.response.data.fieldDefinitions);
          }
        }
        dispatchResponseMessage({
          response: info?.file?.response,
          entity: openedEntity,
          messageType: 'info',
          name: '',
          infoMessage: <>{info?.file?.response?.message}</>
        });
      } else if (info.file.status === 'error') {
        dispatchResponseMessage({
          response: info?.file?.response,
          entity: 'File Upload',
          messageType: 'error',
          name: '',
          errorMessage: <>{`${info.file?.response?.data ?? 'File upload failed!'}`}</>
        });
      }
    },
    showUploadList: true
  };

  useEffect(() => {
    let editFields = [];
    setFormItems(() => {
      switch (openedEntity) {
        case DatasetFormType.Ontology:
          editFields = filter(getOntologyMetadata(uploadprops), (e: IMetadata) => e?.isEditable);
          form.setFieldsValue({
            ...editedData
          });
          fieldDefinitionForm.setFieldValue('fieldDefinitions', editedData?.fieldDefinitions);
          return editFields;
        case DatasetFormType.Dataset:
          editFields = filter(
            getDatasetMetadata({
              ontologyOptions: allSmartObjects?.data,
              onChangeOntology: onDatasetFormOntologyChange,
              importProps: uploadprops
            }),
            (e: IMetadata) => e?.isEditable
          );
          form.setFieldsValue({
            ...editedData
          });
          fieldDefinitionForm.setFieldValue('fieldDefinitions', editedData?.ontologyFieldMapper);
          return editFields;
        case DatasetFormType.BoM:
          editFields = filter(
            getBoMMetadata({
              datasetOptions: allDatasetObjectsQuery?.data,
              entityOptions: allEntityDefsQuery?.data,
              onChangeEntity: onBoMEntityChange
            }),
            (e: IMetadata) => e?.isEditable
          );
          form.setFieldsValue({
            ...editedData
          });
          fieldDefinitionForm.setFieldValue('fieldDefinitions', editedData?.matchingRules);
          return editFields;
        default:
          return [];
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, openedEntity, allDatasetObjectsQuery, allEntityDefsQuery, allSmartObjects]);

  const onBoMEntityChange = (value: any) => {
    const findFieldDefs = find(allEntityDefsQuery?.data, (item) => item.label === value)?.fieldDefinitions;
    setAutoCompleteOptions(
      map(findFieldDefs, (option) => ({
        key: option.apiName,
        value: option.label
      }))
    );
  };

  const handleSubmit = async (values: any) => {
    let response: any;
    switch (openedEntity) {
      case DatasetFormType.Ontology:
        const processFDs = map(fieldDefinitionForm.getFieldValue('fieldDefinitions'), (fd) => {
          const apiName = isEmpty(fd.apiName)
            ? `${fd.label
                .toLowerCase()
                .split(' ')
                ?.join('')}_${fd?.fieldDataType === OntologyFieldDefinitionFormType.Reference ? 'sr' : 's'}`
            : fd.apiName;
          return {
            apiName,
            fieldDataType: fd.fieldDataType,
            label: fd.label,
            required: fd?.required ?? false,
            validations: includes(
              [
                OntologyFieldDefinitionFormType.Formula,
                OntologyFieldDefinitionFormType.List,
                OntologyFieldDefinitionFormType.Reference,
                OntologyFieldDefinitionFormType.RollUpSummary,
                OntologyFieldDefinitionFormType.Sequence
              ],
              fd?.fieldDataType
            )
              ? fd.validations
              : map(fd.validations, (validation) => ({
                  type: validation,
                  value: null
                }))
          };
        });
        setIsLoading(true);
        delete values.import;
        response = await upsertSmartObject({
          ...editedData,
          ...values,
          fieldDefinitions: processFDs
        });
        setIsLoading(false);
        if (includes([HTTP_STAUTS_CODES.BADREQUEST, HTTP_STAUTS_CODES.FAILURE], response?.error?.status)) {
          dispatchResponseMessage({
            response: '',
            entity: DatasetFormType.Ontology,
            messageType: 'error',
            name: '',
            errorMessage: <>{`${response?.error?.data?.message ?? 'Exception while processing data.'}`}</>
          });
          return;
        }
        break;
      case DatasetFormType.Dataset:
        delete values.import;
        setIsLoading(true);
        response = await upsertDataset({
          ...editedData,
          ...values,
          ontologyName: find(allSmartObjects?.data, (ontology) => ontology.id === values.ontologyId)?.name,
          ontologyFieldMapper: fieldDefinitionForm.getFieldValue('fieldDefinitions')
        });
        setIsLoading(false);
        if (includes([HTTP_STAUTS_CODES.BADREQUEST, HTTP_STAUTS_CODES.FAILURE], response?.error?.status)) {
          dispatchResponseMessage({
            response: '',
            entity: DatasetFormType.Dataset,
            messageType: 'error',
            name: '',
            errorMessage: <>{`${response?.error?.data?.message ?? 'Exception while processing data.'}`}</>
          });
          return;
        }
        break;
      case DatasetFormType.BoM:
        const matchingRules = reduce(
          fieldDefinitionForm.getFieldValue('fieldDefinitions'),
          (acc, { field, condition }) => ({ ...acc, [field]: condition }),
          {}
        );
        setIsLoading(true);
        response = await upsertBom({
          ...editedData,
          ...values,
          matchingRules
        });
        setIsLoading(false);
        if (includes([HTTP_STAUTS_CODES.BADREQUEST, HTTP_STAUTS_CODES.FAILURE], response?.error?.status)) {
          dispatchResponseMessage({
            response: '',
            entity: DatasetFormType.BoM,
            messageType: 'error',
            name: '',
            errorMessage: <>{`${response?.error?.data?.message ?? 'Exception while processing data.'}`}</>
          });
          return;
        }
        break;
    }
    dispatchResponseMessage({
      response: '',
      entity: openedEntity,
      messageType: 'info',
      name: '',
      infoMessage: <>{`${openedEntity} Upserted Successfully!`}</>
    });
    form.resetFields();
    onRefetchData?.();
    onClose();
  };

  const onChangeDataTypeHandler = (index: number, selectedValue: OntologyFieldSetTypes, type: string) => {
    if (type === 'smart_obj_datatype') {
      let formType;
      switch (selectedValue) {
        case OntologyFieldSetTypes.Formula:
          formType = OntologyFieldSetTypes.Formula;
          break;
        case OntologyFieldSetTypes.List:
          formType = OntologyFieldSetTypes.List;
          break;
        case OntologyFieldSetTypes.Reference:
          formType = OntologyFieldSetTypes.Reference;
          break;
        case OntologyFieldSetTypes.RollUpSummary:
          formType = OntologyFieldSetTypes.RollUpSummary;
          break;
        case OntologyFieldSetTypes.Sequence:
          formType = OntologyFieldSetTypes.Sequence;
          break;
        default:
          // eslint-disable-next-line no-case-declarations
          const formValues = { ...fieldDefinitionForm.getFieldsValue() };
          formValues.fieldDefinitions = fieldDefinitionForm.getFieldsValue();
          //settings value to re-render the form to call getDynamicValidationOptions dynamically
          fieldDefinitionForm.setFieldsValue(formValues);
      }
      if (formType) {
        setFieldDefinitionFormState({
          isModalOpen: true,
          fieldDefinitions: fieldDefinitionForm.getFieldValue('fieldDefinitions'),
          type: formType,
          index
        });
      }
    }
  };

  const onDatasetFormOntologyChange = (value: string) => {
    const findOntology = find(allSmartObjects?.data, (ontology) => ontology.id === value);

    fieldDefinitionForm.setFieldsValue({
      fieldDefinitions: map(findOntology?.fieldDefinitions, (field) => ({
        apiName: field.apiName,
        labelName: field.label
      }))
    });
  };

  const getDynamicValidationOptions = (index: number) => {
    const rowByIndex = { ...fieldDefinitionForm.getFieldsValue()?.fieldDefinitions?.[index] };
    return rowByIndex?.fieldDataType
      ? filter(selectOptionsQuery?.data?.['smart_obj_validation'], (option) =>
          includes(option?.selectValue, rowByIndex?.fieldDataType)
        )
      : [];
  };

  const onEntityChange = () => {
    const formValues = { ...form.getFieldsValue() };
    //using for re-rendering
    fieldDefinitionForm.setFieldsValue(formValues);
  };

  const getEntityAutoCompleteOptions = (index: number) => {
    const rowByIndex = { ...fieldDefinitionForm.getFieldValue('fieldDefinition')?.[index] };
    const foundFieldDefs = find(
      allEntityDefsQuery?.data,
      (item) => item.label === rowByIndex?.entityName
    )?.fieldDefinitions;
    return map(foundFieldDefs, (option) => ({
      key: option.apiName,
      value: option.label
    }));
  };

  return (
    <>
      <ModalForm
        title={
          <>
            {openedEntity}
            <TitleDivider type="vertical" />
            {mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`}
          </>
        }
        form={form}
        open={open}
        mode={mode}
        fields={formItems}
        onCancel={onClose}
        onSubmit={handleSubmit}
      >
        {/* Ontology start */}
        {openedEntity === DatasetFormType.Ontology && (
          <>
            {hasMapperFormVal && (
              <>
                <Row>
                  <>
                    <Col span={12}>
                      <GenericFormItem
                        field={{
                          cellClass: 'cell',
                          name: 'sheetName',
                          type: FieldDataTypes.input,
                          hide: true,
                          isEditable: true,
                          rules: [{ required: true }],
                          isViewable: false,
                          label: ontologyNameLabelMap?.get('sheetName'),
                          span: 12
                        }}
                      />
                    </Col>
                    <Col span={11} style={{ marginLeft: '1rem' }}>
                      <GenericFormItem
                        field={{
                          cellClass: 'cell',
                          name: 'rowNumber',
                          type: FieldDataTypes.inputNumber,
                          hide: true,
                          isEditable: true,
                          rules: [{ required: true }],
                          isViewable: false,
                          label: ontologyNameLabelMap?.get('rowNumber'),
                          span: 12
                        }}
                      />
                    </Col>
                    <Col span={24}>
                      <GenericFormItem
                        field={{
                          cellClass: 'cell',
                          name: 'import',
                          type: FieldDataTypes.image,
                          importProps: uploadprops,
                          hide: false,
                          isEditable: true,
                          rules: [{ required: mode === Mode.Create }],
                          isViewable: false,
                          label: ontologyNameLabelMap?.get('import'),
                          span: 12
                        }}
                      />
                    </Col>
                  </>
                </Row>
              </>
            )}
            <div className="mb-8 mt-2 ontology-field-definitions">
              <DynamicForm
                disableAdd={false}
                form={fieldDefinitionForm}
                title="Field Definitions"
                listName="fieldDefinitions"
                fields={dynamicFields}
                onFinish={handleSubmit}
                fieldsRender={(fields) =>
                  fields.map((record, index) => (
                    <>
                      <StyledRowDiv>
                        <Row key={index}>
                          <Col span={5}>
                            <GenericFormItem
                              hideLabel
                              field={{
                                span: 0,
                                type: FieldDataTypes.input,
                                label: 'Label',
                                name: [index, 'label'],
                                hide: true,
                                isEditable: true,
                                rules: [{ required: true }],
                                isViewable: false,
                                isDisabled: false
                              }}
                            />
                          </Col>
                          <Col span={5}>
                            <GenericFormItem
                              hideLabel
                              field={{
                                span: 0,
                                type: FieldDataTypes.input,
                                label: 'API Name',
                                name: [index, 'apiName'],
                                hide: true,
                                isEditable: true,
                                rules: [{ required: false }],
                                isViewable: false,
                                isDisabled: false
                              }}
                            />
                          </Col>
                          <Col span={2} className="checkbox">
                            <GenericFormItem
                              hideLabel
                              field={{
                                span: 0,
                                type: FieldDataTypes.checkbox,
                                label: 'Is Required',
                                name: [index, 'required'],
                                hide: true,
                                isEditable: true,
                                rules: [{ required: false }],
                                isViewable: false,
                                isDisabled: false
                              }}
                            />
                          </Col>
                          <Col span={6}>
                            <Row>
                              <Col
                                span={
                                  includes(
                                    [
                                      OntologyFieldDefinitionFormType.Formula,
                                      OntologyFieldDefinitionFormType.List,
                                      OntologyFieldDefinitionFormType.Reference,
                                      OntologyFieldDefinitionFormType.RollUpSummary,
                                      OntologyFieldDefinitionFormType.Sequence
                                    ],
                                    fieldDefinitionForm?.getFieldValue('fieldDefinitions')?.[index]?.fieldDataType
                                  )
                                    ? 20
                                    : 24
                                }
                              >
                                <GenericFormItem
                                  hideLabel
                                  field={{
                                    span: 12,
                                    type: FieldDataTypes.picklist,
                                    name: [index, 'fieldDataType'],
                                    hide: true,
                                    isEditable: true,
                                    rules: [{ required: true }],
                                    isViewable: false,
                                    optionsKeyField: 'displayName',
                                    optionsNameField: 'displayName',
                                    options: selectOptionsQuery?.data?.['smart_obj_datatype'] || []
                                  }}
                                  select={{
                                    onChange: (value) => onChangeDataTypeHandler(index, value, 'smart_obj_datatype')
                                  }}
                                />
                              </Col>
                              {includes(
                                [
                                  OntologyFieldDefinitionFormType.Formula,
                                  OntologyFieldDefinitionFormType.List,
                                  OntologyFieldDefinitionFormType.Reference,
                                  OntologyFieldDefinitionFormType.RollUpSummary,
                                  OntologyFieldDefinitionFormType.Sequence
                                ],
                                fieldDefinitionForm?.getFieldValue('fieldDefinitions')?.[index]?.fieldDataType
                              ) && (
                                <Col span={1} offset={1}>
                                  {fieldDefinitionForm?.getFieldValue('fieldDefinitions')?.[index]?.fieldDataType ===
                                    OntologyFieldDefinitionFormType.Reference && (
                                    <Tooltip title="Configure Lookup">
                                      <SettingOutlined
                                        onClick={() =>
                                          onChangeDataTypeHandler(
                                            index,
                                            OntologyFieldSetTypes.Reference,
                                            'smart_obj_datatype'
                                          )
                                        }
                                        style={{ cursor: 'pointer' }}
                                      />
                                    </Tooltip>
                                  )}
                                  {fieldDefinitionForm?.getFieldValue('fieldDefinitions')?.[index]?.fieldDataType ===
                                    OntologyFieldDefinitionFormType.List && (
                                    <Tooltip title="Configure Options">
                                      <SettingOutlined
                                        onClick={() =>
                                          onChangeDataTypeHandler(
                                            index,
                                            OntologyFieldSetTypes.List,
                                            'smart_obj_datatype'
                                          )
                                        }
                                        style={{ cursor: 'pointer' }}
                                      />
                                    </Tooltip>
                                  )}
                                  {fieldDefinitionForm?.getFieldValue('fieldDefinitions')?.[index]?.fieldDataType ===
                                    OntologyFieldDefinitionFormType.Sequence && (
                                    <Tooltip title="Configure Sequence">
                                      <SettingOutlined
                                        onClick={() =>
                                          onChangeDataTypeHandler(
                                            index,
                                            OntologyFieldSetTypes.Sequence,
                                            'smart_obj_datatype'
                                          )
                                        }
                                        style={{ cursor: 'pointer' }}
                                      />
                                    </Tooltip>
                                  )}
                                  {fieldDefinitionForm?.getFieldValue('fieldDefinitions')?.[index]?.fieldDataType ===
                                    OntologyFieldDefinitionFormType.Formula && (
                                    <Tooltip title="Configure Formula Field">
                                      <SettingOutlined
                                        onClick={() =>
                                          onChangeDataTypeHandler(
                                            index,
                                            OntologyFieldSetTypes.Formula,
                                            'smart_obj_datatype'
                                          )
                                        }
                                        style={{ cursor: 'pointer' }}
                                      />
                                    </Tooltip>
                                  )}
                                  {fieldDefinitionForm?.getFieldValue('fieldDefinitions')?.[index]?.fieldDataType ===
                                    OntologyFieldDefinitionFormType.RollUpSummary && (
                                    <Tooltip title="Configure Roll-Up Summary">
                                      <SettingOutlined
                                        onClick={() =>
                                          onChangeDataTypeHandler(
                                            index,
                                            OntologyFieldSetTypes.RollUpSummary,
                                            'smart_obj_datatype'
                                          )
                                        }
                                        style={{ cursor: 'pointer' }}
                                      />
                                    </Tooltip>
                                  )}
                                </Col>
                              )}
                            </Row>
                          </Col>
                          <Col span={6}>
                            <GenericFormItem
                              hideLabel
                              field={{
                                span: 12,
                                type: FieldDataTypes.picklist,
                                name: [index, 'validations'],
                                hide: true,
                                isEditable: true,
                                isViewable: false,
                                options: getDynamicValidationOptions(index),
                                optionsKeyField: 'displayName',
                                optionsNameField: 'displayName'
                              }}
                              select={{
                                mode: 'multiple',
                                onChange: (value) => onChangeDataTypeHandler(index, value, 'smart_obj_validation')
                              }}
                            />
                          </Col>
                        </Row>
                      </StyledRowDiv>
                    </>
                  ))
                }
              />
            </div>
          </>
        )}
        {/* Ontology ends */}

        {/* Dataset start */}
        {openedEntity === DatasetFormType.Dataset && (
          <>
            {hasMapperFormVal && (
              <Row>
                <>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'sheetName',
                        type: FieldDataTypes.input,
                        hide: true,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: false,
                        label: datasetNameLabelMap?.get('sheetName'),
                        span: 12
                      }}
                    />
                  </Col>
                  <Col span={11} style={{ marginLeft: '1rem' }}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'rowNumber',
                        type: FieldDataTypes.inputNumber,
                        hide: true,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: false,
                        label: datasetNameLabelMap?.get('rowNumber'),
                        span: 12
                      }}
                    />
                  </Col>
                  <Col span={24}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'import',
                        type: FieldDataTypes.image,
                        importProps: uploadprops,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: mode === Mode.Create }],
                        isViewable: false,
                        label: datasetNameLabelMap?.get('import'),
                        span: 12
                      }}
                    />
                  </Col>
                </>
              </Row>
            )}
            <Row style={{ paddingTop: '1rem' }}>
              <Col span={7}>
                <GenericFormItem
                  field={{
                    cellClass: 'cell',
                    name: 'stdObjectMappingRequired',
                    type: FieldDataTypes.checkbox,
                    hide: true,
                    isEditable: true,
                    isViewable: true,
                    label: datasetNameLabelMap?.get('stdObjectMappingRequired'),
                    span: 12
                  }}
                />
              </Col>
            </Row>
            <div className="mb-8 mt-2 dataset-field-definitions">
              <DynamicForm
                disableAdd={false}
                form={fieldDefinitionForm}
                title="Field Definitions"
                listName="fieldDefinitions"
                fields={dynamicFields}
                onFinish={handleSubmit}
                fieldsRender={(fields) =>
                  fields.map((record, index) => (
                    <>
                      <StyledRowDiv>
                        <Flex key={record.key} gap={4} className="py-1 px-1 [&>*]:flex-1">
                          <Row>
                            <Col span={isDSImportDatatoTablesFormVal ? 4 : 7}>
                              <GenericFormItem
                                hideLabel
                                field={{
                                  cellClass: 'cell',
                                  name: [index, 'labelName'],
                                  type: FieldDataTypes.input,
                                  hide: false,
                                  isEditable: true,
                                  rules: [{ required: true }],
                                  isViewable: true,
                                  label: fieldDefinitionNameLabelMap?.get('labelName'),
                                  pinned: 'left',
                                  span: 12
                                }}
                              />
                            </Col>
                            <Col span={isDSImportDatatoTablesFormVal ? 4 : 8} offset={1}>
                              <GenericFormItem
                                hideLabel
                                field={{
                                  cellClass: 'cell',
                                  name: [index, 'mappingLabelName'],
                                  type: FieldDataTypes.picklist,
                                  hide: false,
                                  isEditable: true,
                                  rules: [{ required: true }],
                                  isViewable: true,
                                  label: fieldDefinitionNameLabelMap?.get('mappingLabelName'),
                                  options: autoCompleteOptions,
                                  optionsKeyField: 'key',
                                  optionsNameField: 'value',
                                  span: 12
                                }}
                              />
                            </Col>
                            <Col span={isDSImportDatatoTablesFormVal ? 2 : 7} offset={1}>
                              <GenericFormItem
                                hideLabel
                                field={{
                                  cellClass: 'cell',
                                  name: [index, 'scopeDown'],
                                  type: FieldDataTypes.checkbox,
                                  hide: true,
                                  isEditable: false,
                                  rules: [{ required: false }],
                                  isViewable: true,
                                  label: fieldDefinitionNameLabelMap?.get('scopeDown'),
                                  span: 4
                                }}
                              />
                            </Col>

                            {isDSImportDatatoTablesFormVal && (
                              <>
                                <Col span={5}>
                                  <GenericFormItem
                                    hideLabel
                                    field={{
                                      cellClass: 'cell',
                                      name: [index, 'entityName'],
                                      type: FieldDataTypes.picklist,
                                      hide: false,
                                      isEditable: true,
                                      rules: [{ required: true }],
                                      isViewable: true,
                                      label: fieldDefinitionNameLabelMap?.get('entityName'),
                                      options: allEntityDefsQuery?.data,
                                      optionsKeyField: 'apiName',
                                      optionsNameField: 'label',
                                      span: 12
                                    }}
                                    select={{
                                      loading: allEntityDefsQuery.isLoading,
                                      onChange: onEntityChange
                                    }}
                                  />
                                </Col>
                                <Col span={6} offset={1}>
                                  <GenericFormItem
                                    hideLabel
                                    field={{
                                      cellClass: 'cell',
                                      name: [index, 'entityField'],
                                      type: FieldDataTypes.text,
                                      hide: false,
                                      isEditable: true,
                                      rules: [{ required: true }],
                                      isViewable: true,
                                      label: fieldDefinitionNameLabelMap?.get('entityField'),
                                      /* options: getEntityAutoCompleteOptions(index),
                              optionsKeyField: 'key',
                              optionsNameField: 'value', */
                                      span: 12
                                    }}
                                  />
                                </Col>
                              </>
                            )}
                          </Row>
                        </Flex>
                      </StyledRowDiv>
                    </>
                  ))
                }
              />
            </div>
          </>
        )}
        {/* Dataset ends */}

        {/* BoM start */}
        {openedEntity === DatasetFormType.BoM && (
          <div className="mb-8 mt-2">
            <DynamicForm
              disableAdd={false}
              form={fieldDefinitionForm}
              title="Field Definitions"
              listName="fieldDefinitions"
              fields={dynamicFields}
              onFinish={handleSubmit}
              fieldsRender={(fields) =>
                fields.map((record, index) => (
                  <Flex key={record.key} gap={4} className="py-1 px-1 [&>*]:flex-1 h50">
                    <>
                      <GenericFormItem
                        hideLabel
                        field={{
                          cellClass: 'cell',
                          name: [index, 'field'],
                          type: FieldDataTypes.picklist,
                          hide: false,
                          isEditable: true,
                          isViewable: true,
                          options: autoCompleteOptions,
                          optionsKeyField: 'key',
                          optionsNameField: 'value',
                          span: 12
                        }}
                      />
                      <GenericFormItem
                        hideLabel
                        field={{
                          cellClass: 'cell',
                          name: [index, 'condition'],
                          type: FieldDataTypes.input,
                          hide: false,
                          isEditable: true,
                          isViewable: true,
                          span: 12
                        }}
                      />
                    </>
                  </Flex>
                ))
              }
            />
          </div>
        )}
        {/* BoM ends */}
        {isLoading && <Loading />}
      </ModalForm>
      {fieldDefinitionFormState?.isModalOpen && (
        <FieldDefinitionForm
          parentForm={fieldDefinitionForm}
          fieldDefinitions={fieldDefinitionFormState.fieldDefinitions}
          onCancel={() => setFieldDefinitionFormState(initialFormDefinitionState)}
          formType={fieldDefinitionFormState.type}
          rowIndex={fieldDefinitionFormState.index}
          ontologyName={form.getFieldValue('name')}
        />
      )}
    </>
  );
};

export default DatasetModalForm;
