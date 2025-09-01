/* eslint-disable no-unused-vars */
'use client';
import React, { useEffect, useRef, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { FirstDataRenderedEvent, GridApi } from 'ag-grid-community';
import { IRowNode } from 'ag-grid-community';
import { Form as AntForm, Col, Flex, Row } from 'antd';
import { find, isEmpty, map, reduce, startCase } from 'lodash';
import { BsFiletypeJson } from 'react-icons/bs';
import { BsArrowUpRightSquareFill } from 'react-icons/bs';

import Form from '@/components/common/form/Form';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import Loading from '@/components/common/loading/Loading';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import FieldsetTable from '@/components/metabench/fieldset/FieldsetTable';
import MetabenchLayout from '@/components/metabench/MetabenchLayout';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllMetabenchObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetMetabenchObjectByCustomPathQuery,
  useGetSelectOptionsQuery,
  useUpsertMetabenchObjectMutation
} from '@/redux/actions';

type Props = {
  existingData?: any;
  rowData?: any;
  preSelectedRows?: any[];
  selectedObjectKey?: string;
  onClose: any;
  fieldSetData: any;
};

const FieldsetModalForm: React.FC<Props> = ({
  existingData = {},
  rowData,
  fieldSetData = {},
  preSelectedRows = [],
  onClose
}) => {
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [form] = AntForm.useForm();
  const gridRef = useRef<GridApi | null>(null);
  const [typeFields, setTypeFields] = useState<any>([]);
  const [selectedTypeValue, setSelectedTypeValue] = useState<string>(fieldSetData?.type ?? 'MSA');
  const [upsert, { isLoading }] = useUpsertMetabenchObjectMutation();
  const [schema, setSchema] = useState<any>(null);
  const [entityName, setEntityName] = useState<string>('Contract');
  const [modalSelectedRowData, setModalSelectedRowData] = useState<any[]>([]);

  const getMetabenchObject = useGetMetabenchObjectByCustomPathQuery(
    { pathName: `entity-schema/type?name=${entityName}&type=${selectedTypeValue}` },
    { skip: !selectedTypeValue }
  );

  const allFieldsetsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.fieldsets });

  const [modalEntity, setModalEntity] = useState<string>('');

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: entityName,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const [fieldDefinitions, setFieldDefinitions] = useState<any>([]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalRowData, setModalRowData] = useState<any>(null);

  const [isJsonViewVisible, setIsJsonViewVisible] = useState(false);
  const [jsonViewData, setJsonViewData] = useState<any>(null);
  const [selectedObjectName, setSelectedObjectName] = useState<string>('');
  const [selectedRowsBackup, setSelectedRowsBackup] = useState<any>(preSelectedRows);

  const toggleJsonView = () => {
    if (!isJsonViewVisible) {
      const selectedRows = gridRef.current?.getSelectedRows();
      setJsonViewData(selectedRows);
      setSelectedRowsBackup(selectedRows); // Backup selected rows
    } else {
      setSelectedRowsBackup(gridRef.current?.getSelectedRows() || []); // Update backup after restoring
    }
    setIsJsonViewVisible(!isJsonViewVisible);
  };

  useEffect(() => {
    if (gridRef?.current && schema) {
      // Set the row data for the grid
      const rowData = map(schema?.properties, (value, key: any) => ({
        name: key,
        ...value,
        label: find(fieldDefinitions, (i) => i.name?.toLowerCase() === key?.toLowerCase())?.label
      }));
      gridRef.current.setRowData(rowData);

      // Preselect rows based on preSelectedItems
      gridRef.current.forEachNode((node: IRowNode) => {
        const isSelected = find(selectedRowsBackup, (item) => item.name === node.data.name);
        node.setSelected(!!isSelected);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRowsBackup, gridRef, entityName, isModalVisible, schema]);

  const handleSelectAllCheckbox = (checked: boolean) => {
    if (gridRef.current) {
      if (checked) {
        gridRef.current.selectAll();
      } else {
        gridRef.current.deselectAll();
      }
    }
  };

  // const handleSelectionChange = () => {
  //   if (!gridRef.current) return; // Trigger only on manual selection
  //   const selectedRows = gridRef.current.getSelectedRows();
  //   const objectRow = find(selectedRows, (row) => row.type === 'object');
  //   if (objectRow) {
  //     if (objectRow?.items?.$ref) {
  //       const refObject = objectRow?.items?.$ref?.replace('#/definitions/', '');
  //       setModalRowData(schema?.definitions?.[refObject]);
  //       setModalEntity(refObject);
  //       setSelectedObjectName(objectRow.name);
  //       //setIsModalVisible(true);
  //     }
  //   }
  // };

  const handleModalClose = () => {
    // Preselect rows based on preSelectedItems
    // gridRef?.current?.forEachNode((node: IRowNode) => {
    //   const isSelected = find(selectedRowsBackup, (item) => item.name === node.data.name);
    //   node.setSelected(!!isSelected);
    // });
    setIsModalVisible(false);
    setModalRowData(null);
    setSelectedObjectName('');
    //onClose();
  };

  useEffect(() => {
    form.setFieldsValue({ type: selectedTypeValue, entityName });
  }, [entityName, selectedTypeValue, form]);

  useEffect(() => {
    if (fieldSetData) {
      form.setFieldsValue({ ...fieldSetData });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldSetData]);

  useEffect(() => {
    if (getMetabenchObject.isSuccess && getMetabenchObject?.data?.[0]?.schema) {
      setSchema(JSON.parse(getMetabenchObject?.data?.[0]?.schema)?.[0]?.schema);
    }
  }, [getMetabenchObject]);

  useEffect(() => {
    if (entityDefQuery.isSuccess) {
      setFieldDefinitions(entityDefQuery?.data?.fieldDefinitions);
    }
  }, [entityDefQuery]);

  useEffect(() => {
    if (selectOptionsQuery?.isSuccess) {
      const typeOptions = selectOptionsQuery?.data?.[SelectionNames.Clm.Contract.type];
      setTypeFields(typeOptions);
    }
  }, [selectOptionsQuery]);

  const onChangeType = (typeVal: string) => {
    setSelectedTypeValue(typeVal);
  };

  const filteredFieldsets = allFieldsetsQuery?.data?.find((item: any) => item.type === selectedTypeValue);

  const handleFinish = (values: any) => {
    console.log(values);
  };

  const onSave = async () => {
    const formValues = await form.validateFields();
    const selectedFields = reduce(
      gridRef.current?.getSelectedRows(),
      (result: any, item) => {
        const { name, ...rest } = item;
        result[name] = rest;
        return result;
      },
      {}
    );
    const fields = {
      ...selectedFields,
      ...filteredFieldsets?.fields
    };
    const payload: Record<string, any> = {
      ...formValues,
      ...filteredFieldsets,
      fields
    };

    const response = await upsert({
      payload,
      pathName: 'field-sets'
    });
    dispatchResponseMessage({
      response,
      entity: 'Contract Fieldset'
    });
    onClose();
    allFieldsetsQuery.refetch();
  };

  const onClickModalSaveHanlder = async (key: string, selectedRows: any) => {
    const selectedFields = reduce(
      gridRef.current?.getSelectedRows(),
      (result: any, item) => {
        const { name, ...rest } = item;
        result[name] = rest;
        return result;
      },
      {}
    );
    const fields = {
      ...selectedFields,
      ...filteredFieldsets?.fields
    };
    const payload: Record<string, any> = {
      ...form.getFieldsValue(), // Include form field values in the payload
      ...filteredFieldsets,
      fields
    };
    payload.fields[key] = reduce(
      selectedRows,
      (result: any, item) => {
        const { name, ...rest } = item;
        result[name] = rest;
        return result;
      },
      {}
    );
    const response = await upsert({
      payload,
      pathName: 'field-sets'
    });
    handleModalClose();

    dispatchResponseMessage({
      response,
      entity: 'Contract Fieldset'
    });
    allFieldsetsQuery.refetch();
  };

  const handleViewAction = (row: any) => {
    if (row) {
      if (row?.items?.$ref) {
        const refObject = row?.items?.$ref?.replace('#/definitions/', '');
        setModalRowData(schema?.definitions?.[refObject]);
        const findSelectedRefRow = find(selectedRowsBackup, (i) => i.name === row.name);

        if (findSelectedRefRow) {
          const convertedRows = Object.keys(findSelectedRefRow)
            .filter((key) => typeof findSelectedRefRow[key] === 'object' && findSelectedRefRow[key]?.type)
            .map((key) => ({ name: key, ...findSelectedRefRow[key] }));

          if (!isEmpty(convertedRows)) {
            setModalSelectedRowData(convertedRows);
          }
          // Use `convertedRows` as needed, e.g., set them in a state or pass to a modal
        }

        setModalEntity(refObject);
        setSelectedObjectName(row.name);
        setIsModalVisible(true);
      }
    }
  };

  const renderButtons = () => {
    return [
      !isJsonViewVisible && (
        <Button key="addCrmEntityButton" size="large" type="primary" icon={<PlusOutlined />} onClick={onSave}>
          Save
        </Button>
      ),
      !isJsonViewVisible && (
        <Button key="jsonViewButton" size="large" type="default" icon={<BsFiletypeJson />} onClick={toggleJsonView}>
          JSON View
        </Button>
      ),
      isJsonViewVisible && (
        <Button key="backButton" size="large" type="default" onClick={toggleJsonView}>
          Back
        </Button>
      )
    ].filter(Boolean); // Filter out falsy values (e.g., when the "Payment" button is not rendered)
  };

  return (
    <>
      <Modal title="Add Fieldset" open={true} onCancel={onClose} footer={null} width={600}>
        <MetabenchLayout
          error={getMetabenchObject.error}
          pathName={''}
          getAllPathName={''}
          onReload={getMetabenchObject.refetch}
          headingProps={{
            title: entityName === EntityNames.Clm.contract ? `${entityName?.toUpperCase()} FIELDSET` : '',
            buttons: renderButtons()
          }}
          onCloseModal={() => {}}
        >
          <div>
            <div
              style={{
                padding: '16px',
                overflow: 'auto',
                backgroundColor: '#f5f5f5',
                height: '100vh',
                display: isJsonViewVisible ? 'flex' : 'none'
              }}
            >
              <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                {JSON.stringify(jsonViewData, null, 2)}
              </pre>
            </div>
            <Form
              layout="vertical"
              form={form}
              onFinish={handleFinish}
              fields={[]}
              hideBtns
              style={{ display: !isJsonViewVisible ? 'flex' : 'none' }}
            >
              <Flex vertical>
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'name-cell',
                        name: 'entityName',
                        type: FieldDataTypes.picklist,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: true,
                        //isDisabled: true,
                        optionsKeyField: 'value',
                        optionsNameField: 'value',
                        options: [{ value: 'Account' }, { value: 'Contract' }],
                        span: 12
                      }}
                      input={{ style: { fontSize: '16px' } }}
                    />
                  </Col>
                  {/* <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'name-cell',
                        name: 'name',
                        type: FieldDataTypes.input,
                        hide: false,
                        isEditable: true,
                        rules: [{ message: 'Name is required' }],
                        isViewable: true,
                        span: 12
                      }}
                      input={{ style: { fontSize: '16px' } }}
                    />
                  </Col> */}
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        cellClass: 'name-cell',
                        name: 'type',
                        type: FieldDataTypes.picklist,
                        hide: false,
                        isEditable: true,
                        onChange: onChangeType,
                        rules: [{ required: true }],
                        isViewable: true,
                        options: typeFields,
                        optionsKeyField: 'selectValue',
                        optionsNameField: 'displayName',
                        selectionObjectName: SelectionNames.Clm.Contract.type,
                        pinned: 'left',
                        span: 12
                      }}
                      input={{ style: { fontSize: '16px' } }}
                    />
                  </Col>
                  <Col span={24}>
                    <AntForm.Item>
                      <input type="checkbox" onChange={(e) => handleSelectAllCheckbox(e.target.checked)} />
                      <label style={{ marginLeft: '8px' }}>Select All</label>
                    </AntForm.Item>
                  </Col>
                </Row>
              </Flex>
              {selectOptionsQuery.isSuccess && getMetabenchObject.isSuccess && entityDefQuery.isSuccess ? (
                <div style={{ marginTop: '24px' }}>
                  <Flex vertical className="h-full">
                    <Table
                      loading={getMetabenchObject.isFetching || isLoading}
                      table={{
                        rowData: map(schema?.properties, (value, key: any) => ({
                          name: key,
                          ...value,
                          label: find(fieldDefinitions, (i) => i.name?.toLowerCase() === key?.toLowerCase())?.label
                        })),
                        columnDefs: mapTableColumns({
                          fields: [
                            // {
                            //     name: 'label',
                            //     checkboxSelection: true,
                            //     headerCheckboxSelection: true,
                            //     type: FieldDataTypes.text,
                            //     hide: false,
                            //     isEditable: true,
                            //     rules: [{ required: true }],
                            //     isViewable: true,
                            //     minWidth: 210,
                            //     span: 12,
                            // },
                            {
                              name: 'name',
                              type: FieldDataTypes.text,
                              cellRenderer: (params: any) => {
                                return params.data.type === 'object' ? (
                                  <>
                                    {params.data.name}
                                    <div style={{ display: 'inline-flex', margin: '6px' }}>
                                      <Button
                                        style={{}}
                                        size="small"
                                        type="link"
                                        color="geekblue"
                                        onClick={() => handleViewAction(params.data)}
                                        icon={<BsArrowUpRightSquareFill />}
                                      />
                                    </div>
                                  </>
                                ) : (
                                  params.data.name
                                );
                              },
                              checkboxSelection: true,
                              headerCheckboxSelection: true,
                              hide: false,
                              isEditable: true,
                              rules: [{ required: true }],
                              isViewable: true,
                              minWidth: 210,
                              span: 12
                            },
                            {
                              name: 'type',
                              type: FieldDataTypes.text,
                              hide: false,
                              isEditable: true,
                              rules: [{ required: true }],
                              isViewable: true,
                              minWidth: 210,
                              span: 12
                            }
                            // {
                            //   name: 'view',
                            //   type: FieldDataTypes.text,
                            //   hide: false,
                            //   isEditable: false,
                            //   isViewable: true,
                            //   cellRendererFramework: (params: any) => (
                            //       <Button
                            //           size="small"
                            //           type="link"
                            //           onClick={() => handleViewAction(params.data)}
                            //       >
                            //           View
                            //       </Button>
                            //   ),
                            //   minWidth: 100,
                            //   span: 12,
                            // },
                          ],
                          selectionMap: selectOptionsQuery?.data
                        }),
                        rowSelection: 'multiple',
                        rowMultiSelectWithClick: true,
                        suppressRowClickSelection: true,
                        onGridReady: (params) => (gridRef.current = params.api),
                        //onSelectionChanged: handleSelectionChange,
                        onFirstDataRendered: (params: FirstDataRenderedEvent<any>) => {
                          params.api.forEachNode((node: IRowNode) => {
                            const findItem = find(selectedRowsBackup, (i) => i.name === node.data.name);
                            node.setSelected(!isEmpty(findItem));
                          });
                        }
                      }}
                    />
                  </Flex>
                </div>
              ) : (
                <Loading />
              )}
            </Form>
          </div>
        </MetabenchLayout>
      </Modal>

      {/* Modal for displaying another table */}
      {isModalVisible && modalEntity && (
        <Modal
          title={`${startCase(modalEntity)} FieldSet`}
          open={isModalVisible}
          onCancel={handleModalClose}
          //onOk={onModalSave}
          width={600}
          footer={null}
        >
          <FieldsetTable
            entityType={modalEntity}
            rowData={modalRowData}
            selectedRows={gridRef.current?.getSelectedRows()}
            selectedObjectKey={selectedObjectName}
            existingData={getMetabenchObject?.data?.[0]}
            onClickSaveHanlder={onClickModalSaveHanlder}
            modalSelectedRowData={modalSelectedRowData}
          />
          {/* <Fieldsets
            entityType={modalEntity}
            rowData={modalRowData}
            selectedRows={gridRef.current?.getSelectedRows()}
            selectedObjectKey={selectedObjectName}
            existingData={getMetabenchObject?.data?.[0]}
          /> */}
          {/* <Table
                table={{
                    rowData: map(modalRowData?.properties, (value, key) => ({ name: key, ...value, 
                        label: find(fieldDefinitions, i => i.name?.toLowerCase() === key?.toLowerCase())?.label })),
                        columnDefs: mapTableColumns({
                            fields: [
                                {
                                    name: 'label',
                                    checkboxSelection: true,
                                    headerCheckboxSelection: true,
                                    type: FieldDataTypes.text,
                                    hide: false,
                                    isEditable: true,
                                    rules: [{ required: true }],
                                    isViewable: true,
                                    minWidth: 210,
                                    span: 12,
                                },
                                {
                                    name: 'name',
                                    type: FieldDataTypes.text,
                                    hide: false,
                                    isEditable: true,
                                    rules: [{ required: true }],
                                    isViewable: true,
                                    minWidth: 210,
                                    span: 12,
                                },
                                {
                                    name: 'type',
                                    type: FieldDataTypes.text,
                                    hide: false,
                                    isEditable: true,
                                    rules: [{ required: true }],
                                    isViewable: true,
                                    minWidth: 210,
                                    span: 12,
                                },
                            ],
                        selectionMap: selectOptionsQuery?.data,
                    }),
                    rowSelection: 'multiple',
                    rowMultiSelectWithClick: true,
                    suppressRowClickSelection: true,
                }}
            /> */}
        </Modal>
      )}
    </>
  );
};

export default FieldsetModalForm;
