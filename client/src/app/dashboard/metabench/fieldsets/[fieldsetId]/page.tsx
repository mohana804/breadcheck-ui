'use client';
import React, { useEffect, useRef, useState } from 'react';

import { FirstDataRenderedEvent, GridApi } from 'ag-grid-community';
import { IRowNode } from 'ag-grid-community';
import { Flex } from 'antd';
import { map } from 'lodash';
import { useRouter, useSearchParams } from 'next/navigation';
import { BsFiletypeJson } from 'react-icons/bs';
import { CiEdit } from 'react-icons/ci';

import DetailRenderer from '@/components/common/DetailRenderer';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import FieldsetModalForm from '@/components/metabench/fieldset/FieldsetModalForm';
import MetabenchLayout from '@/components/metabench/MetabenchLayout';
import { FieldDataTypes } from '@/constants/app';
import { EntityNames } from '@/constants/entity';
import { useGetMetabenchObjectByCustomPathQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';

const FieldsetDetail: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const entityName = searchParams.get('entityName') || EntityNames.Clm.contract;
  const type = searchParams.get('type') || 'MSA';

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const gridRef = useRef<GridApi | null>(null);
  const [fieldSetData, setFieldSetData] = useState<any>(null);
  const [isJsonViewVisible, setIsJsonViewVisible] = useState(false);
  const [jsonViewData, setJsonViewData] = useState<any>(null);
  const [isModalVisible, setIsModalVisible] = useState(false); // State to control modal visibility
  const [preSelectedRows, setPreSelectedRows] = useState<any[]>([]); // State to store pre-selected rows

  const getFieldsetDataQuery = useGetMetabenchObjectByCustomPathQuery(
    { pathName: `field-sets/type?entityName=${entityName}&type=${type}` },
    { skip: !type }
  );

  const toggleJsonView = () => {
    if (!isJsonViewVisible) {
      setJsonViewData(fieldSetData?.fields);
    }
    setIsJsonViewVisible(!isJsonViewVisible);
  };

  const handleAction = (mode: Mode) => {
    if (mode === Mode.Edit) {
      const allRows: any[] = [];
      gridRef.current?.forEachNode((node: IRowNode) => {
        allRows.push(node.data); // Collect all rendered rows
      });
      setPreSelectedRows(allRows); // Set all rows as pre-selected rows
      setIsModalVisible(true); // Open modal
    }
  };

  useEffect(() => {
    if (getFieldsetDataQuery.isSuccess && getFieldsetDataQuery?.data?.[0]) {
      setFieldSetData(getFieldsetDataQuery?.data?.[0]);
    }
  }, [getFieldsetDataQuery]);

  return (
    <MetabenchLayout
      error={getFieldsetDataQuery.error}
      onReload={getFieldsetDataQuery.refetch}
      onCloseModal={() => {}}
      pathName=""
      getAllPathName=""
      headingProps={{
        title: `${entityName?.toUpperCase()} FIELDSET`,
        onBack: () => router.push('/dashboard/metabench/fieldsets'),
        iconButtons: (common) => [
          common.onEdit(() => handleAction(Mode.Edit))
          //common.onDelete(() => handleAction(Mode.Delete))
        ],
        buttons: [
          <Button key="saveButton" size="large" type="primary" icon={<BsFiletypeJson />} onClick={toggleJsonView}>
            JSON View
          </Button>
        ]
      }}
    >
      <div>
        {isJsonViewVisible ? (
          <div style={{ padding: '16px', overflow: 'auto', backgroundColor: '#f5f5f5', height: '100vh' }}>
            <Button
              key="backButton"
              size="large"
              type="default"
              onClick={toggleJsonView}
              style={{ marginBottom: '16px' }}
            >
              Back
            </Button>
            <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
              {JSON.stringify(jsonViewData, null, 2)}
            </pre>
          </div>
        ) : (
          <Flex vertical>
            <DetailRenderer
              items={[
                // {
                //   cellClass: 'name-cell',
                //   name: 'name',
                //   type: FieldDataTypes.input,
                //   hide: false,
                //   isEditable: true,
                //   rules: [{ required: true, message: 'Name is required' }],
                //   isViewable: true,
                //   span: 12
                // },
                {
                  cellClass: 'name-cell',
                  name: 'entityName',
                  type: FieldDataTypes.picklist,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  span: 12
                },
                {
                  cellClass: 'name-cell',
                  name: 'type',
                  type: FieldDataTypes.picklist,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  span: 12
                }
              ]}
              numCols={3}
              objectDetail={fieldSetData}
              selectionMap={{}}
            />
            <Title>Fields</Title>
            <Table
              loading={getFieldsetDataQuery.isLoading}
              table={{
                rowData: map(fieldSetData?.fields, (value, key) => ({
                  name: key,
                  ...value
                })),
                columnDefs: mapTableColumns({
                  fields: [
                    {
                      name: 'name',
                      type: FieldDataTypes.text,
                      cellRenderer: (params: any) =>
                        params.data.type === 'object' ? (
                          <>
                            {params.data.name}
                            <Button
                              size="small"
                              type="link"
                              icon={<CiEdit />}
                              onClick={() => console.log('Edit action triggered')}
                            />
                          </>
                        ) : (
                          params.data.name
                        ),
                      hide: false,
                      isEditable: true,
                      rules: [{ required: true }],
                      isViewable: true,
                      minWidth: 210
                    },
                    {
                      name: 'type',
                      type: FieldDataTypes.text,
                      hide: false,
                      isEditable: true,
                      rules: [{ required: true }],
                      isViewable: true,
                      minWidth: 210
                    }
                  ],
                  selectionMap: selectOptionsQuery?.data
                }),
                rowSelection: 'multiple',
                rowMultiSelectWithClick: true,
                suppressRowClickSelection: true,
                onGridReady: (params) => (gridRef.current = params.api),
                onFirstDataRendered: (params: FirstDataRenderedEvent<any>) => {
                  params.api.forEachNode((node: IRowNode) => {
                    node.setSelected(false);
                  });
                }
              }}
            />
          </Flex>
        )}
      </div>
      {isModalVisible && (
        <FieldsetModalForm
          fieldSetData={fieldSetData}
          preSelectedRows={preSelectedRows}
          onClose={() => {
            setIsModalVisible(false);
            getFieldsetDataQuery.refetch();
          }}
        />
      )}
    </MetabenchLayout>
  );
};

export default FieldsetDetail;
