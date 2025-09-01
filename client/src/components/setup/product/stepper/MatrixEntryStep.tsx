'use client';
import React, { useEffect, useRef, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { GridApi } from 'ag-grid-community';
import { Form as AntForm, Button, Flex, Tabs } from 'antd';
import { filter, find, includes, isEmpty, map, sortBy } from 'lodash';

import CollapseForm from '@/components/common/form/CollapseForm';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
// import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { VR_ELIGIBLE_FIELD } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllAttributeValuesQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import setupAPI, { useGetAllSetupObjectsQuery, usePostSetupObjectMutation } from '@/redux/actions/setupAPI';
import { IMetadata } from '@/types/common';
import { IPriceDimension, IPriceListItem, ProductModelType } from '@/types/setup';

import { mapEntriesForPayload, mapEntriesRowData, mapMatrixEntryMetadata } from './helper';

type Props = {
  currentMatrix?: any;
  pli?: IPriceListItem;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  onCancel: () => any;
};
const MatrixEntryStep: React.FC<Props> = ({ currentMatrix, pli, setStep, onCancel }) => {
  const dispatch = useAppDispatch();
  const [entryForm] = AntForm.useForm();
  const entriesGridApiRef = useRef<GridApi | null>(null);

  const [entries, setEntries] = useState<any[]>([]);
  const [entriesViewType, setEntriesViewType] = useState<'table' | 'form'>('table');
  const [associatedDims, setAssociatedDims] = useState<IPriceDimension[]>([]);
  const [matrixEntriesFields, setMatrixEntriesFields] = useState<IMetadata[]>([]);
  const [initialEntryIds, setInitialEntryIds] = useState<string[]>([]);

  const { data: selectionMap } = useGetSelectOptionsQuery({});
  const allAttributeValuesQuery = useGetAllAttributeValuesQuery({});
  const matrixEntriesQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.rateMatrixEntries_by_matrixId}/${currentMatrix?.id}` },
    { skip: !currentMatrix }
  );

  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const groupsByProductTemplateIdQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${pli?.productId}`
    },
    { skip: !pli?.productId }
  );
  const allAttrGrpsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });

  const [getDimsByIds] = usePostSetupObjectMutation();
  const [upsertMatrixEntries, { isLoading: upsertingEntries }] = useUpsertSetupObjectMutation();
  const [deleteMatrixEntries, { isLoading: deletingEntries }] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    (async () => {
      if (currentMatrix) {
        const fIds = currentMatrix.dimensionIds;
        if (!isEmpty(fIds)) {
          const response: any = await getDimsByIds({
            pathName: ApiPathNames.Setup.dimensions_by_ids,
            payload: fIds
          });
          setAssociatedDims(response.data);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMatrix]);
  // console.log('associatedDims', associatedDims);

  useEffect(() => {
    if (allAttributeValuesQuery || selectionMap) {
      const usageType = find(allUoMsQuery.data, (e) => e.id === pli?.priceUOMId)?.usageType;
      const priceUoMOptions = filter(allUoMsQuery.data, (e) => e.usageType === usageType);
      const _fields = mapMatrixEntryMetadata({
        associatedDims,
        matrix: currentMatrix,
        onDelete: handleDeleteEntry,
        selectionMap,
        allAttributeValues: allAttributeValuesQuery.data,
        priceUoMOptions,
        allAttrGrps: map(groupsByProductTemplateIdQuery.data?.attributeGroups, (ag) => ({
          ...ag,
          ...find(allAttrGrpsQuery.data, (e) => e.id == ag.groupTemplateId)
        })),
        model: pli?.model || ProductModelType.Subscription
      });
      setMatrixEntriesFields(_fields);
    }
  }, [
    allUoMsQuery,
    selectionMap,
    currentMatrix,
    associatedDims,
    allAttrGrpsQuery,
    allAttributeValuesQuery,
    groupsByProductTemplateIdQuery,
    pli
  ]);

  useEffect(() => {
    if (matrixEntriesQuery.isSuccess) {
      const minFieldName: any = find(matrixEntriesFields, (e) => {
        return e.name?.includes('Min') || e.name === 'Min';
      })?.name;
      // console.log({minFieldName});

      const entries = sortBy(
        mapEntriesRowData({
          allRateMatrixEntries: matrixEntriesQuery.data,
          volRangeField: currentMatrix?.[VR_ELIGIBLE_FIELD],
          isEdit: true
        }),
        [minFieldName]
      );
      // console.log({ entries });
      setEntries(entries);
      setInitialEntryIds(map(entries, (e) => e.id));
      entryForm.setFieldsValue({ entries });
    }
  }, [matrixEntriesFields, matrixEntriesQuery, entryForm, currentMatrix, selectionMap]);

  // eslint-disable-next-line no-unused-vars
  const handleSubmitMatrixEntry = async () => {
    let _entries: any[] = [];
    if (entriesViewType === 'table') {
      entriesGridApiRef.current?.forEachNode((node) => {
        _entries.push(node.data);
      });
    } else {
      _entries = entryForm.getFieldValue('entries');
    }
    // console.log({ _entries });
    const payload = map(_entries, (entry) => {
      const mapped = mapEntriesForPayload({
        matrix: currentMatrix,
        entry,
        allAttrGrps: map(groupsByProductTemplateIdQuery.data?.attributeGroups, (ag) => ({
          ...ag,
          ...find(allAttrGrpsQuery.data, (e) => e.id == ag.groupTemplateId)
        })),
        allAttrValues: allAttributeValuesQuery.data
      });
      // console.log({ mapped });
      return {
        ...entry,
        id: includes(entry.id, 'Entry') ? undefined : entry.id,
        isActive: true,
        agMatrixEntries: mapped?.agMatrixEntries,
        entries: mapped?.entries,
        priceListItemId: currentMatrix?.priceListItemId,
        rateMatrixId: currentMatrix?.id,
        startDate: currentMatrix?.startDate,
        priceUOM: mapped?.priceUOM
      };
    });

    // const deletedEntriesIds = map(
    //   filter(matrixEntriesQuery.data, (entry) => !some(payload, (item) => item.id === entry.id)),
    //   (item) => item.id
    // );
    // console.log({ payload, deletedEntriesIds });

    // delete all existing entries
    if (!isEmpty(initialEntryIds)) {
      await deleteMatrixEntries({
        matrixId: currentMatrix.id,
        payload: initialEntryIds,
        pathName: ApiPathNames.Setup.rateMatrixEntry
      });
    }
    const response: any = await upsertMatrixEntries({
      matrixId: currentMatrix.id,
      pathName: ApiPathNames.Setup.rateMatrixEntry,
      payload
    });
    await dispatch(
      setupAPI.endpoints.getSetupObject.initiate(
        { pathName: `${ApiPathNames.Setup.rateMatrixEntries_by_matrixId}/${currentMatrix?.id}` },
        { forceRefetch: true }
      )
    );
    dispatchResponseMessage({ response, entity: 'Matrix Entries', type: 'save' });
    onCancel();
  };

  const handleAddEntry = () => {
    const maxFieldName: any = find(matrixEntriesFields, (e) => e.name?.includes('Max'))?.name;
    const minFieldName: any = find(matrixEntriesFields, (e) => e.name?.includes('Min'))?.name;

    if (entriesGridApiRef.current && entriesViewType === 'table') {
      const entryName = 'Entry ' + (entriesGridApiRef.current.getDisplayedRowCount() + 1);
      const lastEntry = entriesGridApiRef.current.getDisplayedRowAtIndex(
        entriesGridApiRef.current.getLastDisplayedRow()
      );
      if (maxFieldName && minFieldName && lastEntry) {
        entriesGridApiRef.current.applyTransaction({
          add: [
            { id: entryName, [minFieldName]: Number(lastEntry.data?.[maxFieldName]) + 1 || 0, appliedOn: 'basePrice' }
          ]
        });
      } else {
        entriesGridApiRef.current.applyTransaction({
          add: [{ id: entryName, appliedOn: 'basePrice' }]
        });
      }
    } else {
      const lastEntry = entryForm.getFieldValue('entries')?.[entryForm.getFieldValue('entries')?.length - 1];
      if (maxFieldName && minFieldName && lastEntry) {
        entryForm.setFieldsValue({
          entries: [
            ...entryForm.getFieldValue('entries'),
            { [minFieldName]: Number(lastEntry[maxFieldName]) + 1 || 0 }
          ],
          appliedOn: 'basePrice'
        });
      } else {
        entryForm.setFieldsValue({
          entries: [...entryForm.getFieldValue('entries'), {}],
          appliedOn: 'basePrice'
        });
      }
    }
  };

  const handleDeleteEntry = (id: string) => {
    if (entriesGridApiRef.current) {
      const rows: any[] = [];
      entriesGridApiRef.current.forEachNode((node) => {
        rows.push(node.data);
      });
      entriesGridApiRef.current.applyTransaction({ remove: [rows.find((e) => e.id === id)] });
    }
  };

  const onChangeEntriesViewType = (key: string) => {
    const currentEntries: any[] = [];
    if (entriesViewType === 'table') {
      entriesGridApiRef.current?.forEachNode((node) => {
        currentEntries.push(node.data);
      });
    } else {
      currentEntries.push(...entryForm.getFieldValue('entries'));
    }
    setEntries(currentEntries);
    setEntriesViewType(key as 'table' | 'form');
  };

  useEffect(() => {
    if (entriesViewType === 'form') {
      entryForm.setFieldsValue({ entries: entries });
    }
  }, [entries, entriesViewType, entryForm]);

  return (
    <>
      <div style={{ height: 'calc(100% - 48px)', overflow: 'hidden auto' }}>
        <div className="h-1/2">
          <Flex className="mb-2 justify-between items-center">
            <Title>Matrix Entries</Title>
            <div className="w-[100px]">
              <Tabs
                activeKey={entriesViewType}
                items={[
                  { label: 'Table', key: 'table' },
                  { label: 'Form', key: 'form' }
                ]}
                onChange={onChangeEntriesViewType}
              />
            </div>
            <Button icon={<PlusOutlined />} onClick={handleAddEntry}>
              Add
            </Button>
          </Flex>
          <div style={{ height: 'calc(100% - 52px)' }}>
            {entriesViewType === 'table' && (
              <Table
                table={{
                  rowData: entries,
                  columnDefs: mapTableColumns({
                    fields: matrixEntriesFields
                  }),
                  onGridReady: (params) => (entriesGridApiRef.current = params.api)
                }}
              />
            )}
            {entriesViewType === 'form' && (
              <CollapseForm
                form={entryForm}
                fields={matrixEntriesFields.filter((f) => f.name !== 'action')}
                listName="entries"
                disableAdd
              />
            )}
            {/* {entriesViewType === 'dimensions' && (
              <div className="h-1/2">
                <Title className="mb-2">Dimensions</Title>
                <div className="mb-7" style={{ height: 'calc(100% - 40px)' }}>
                  <Table
                    table={{
                      rowData: associatedDims,
                      columnDefs: mapTableColumns({
                        fields: matrixDimensionColumnDefs({ allAttributeGroups: allAttrGrpsQuery.data })
                      }),
                      rowSelection: 'multiple',
                      rowMultiSelectWithClick: true,
                      suppressRowClickSelection: true
                      // onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
                    }}
                  />
                </div>
                <List
                  className="mt-1"
                  grid={{ gutter: 16, column: 3 }}
                  itemLayout="horizontal"
                  dataSource={associatedDims}
                  renderItem={(dim: any) => (
                    <List.Item>
                      <DimensionCard dimension={dim} allAGTemplates={groupsByProductTemplateIdQuery.data} />
                    </List.Item>
                  )}
                />
              </div>
            )} */}
          </div>
        </div>

        {/* {matrixEntriesFields?.length <= 4 && (
          <>
            <Title className="mb-2">Matrix Entries</Title>
            <Empty type="colorful">Fields are not defined in Dimension(s).</Empty>
          </>
        )} */}
        {/* {matrixEntriesFields?.length > 4 && ( */}
        {/* )} */}
      </div>

      <div className="mt-3">
        <StepButtons
          loading={upsertingEntries || deletingEntries}
          nextText="Save"
          onBack={() => setStep((prev) => prev - 1)}
          onNext={handleSubmitMatrixEntry}
          onCancel={onCancel}
        />
      </div>
    </>
  );
};

export default MatrixEntryStep;
