import React, { useEffect, useState } from 'react';

import { GridApi, RowDragEndEvent } from 'ag-grid-community';
import { Col, Form, Row } from 'antd';
import { differenceBy, each, filter, groupBy, includes, isEmpty, map, omit, sortBy } from 'lodash';

import { SideGrid } from '@/components/common/agGird/CommonDragDropGrids';
import { getAggridSelectedParentAndChildren } from '@/components/common/agGird/helper';
import Loading from '@/components/common/loading/Loading';
import ModalForm from '@/components/common/modal/ModalForm';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useDeleteMetabenchObjectsMutation,
  useGetMetabenchObjectByCustomPathQuery,
  useGetSelectOptionsQuery,
  usePostMetabenchApiMutation,
  useUpsertUserPreferenceMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { IPreferences } from '@/types/settings';
import { getLocalStorage } from '@/utils/localStorage';

import { generateModalTitle } from '../../common/modal/helper';
import { getConfigureContractStatusMetadata, getConfigureStatusMetadata } from '../../common/setting/preference';

export const defaultStageStatuses = [
  {
    stage: 'In Authoring',
    statuses: ['Draft', 'Saved']
  },
  {
    stage: 'In Review & Approval',
    statuses: ['Under Review', 'Awaiting Approval', 'Approved']
  },
  {
    stage: 'In Negotiation',
    statuses: ['Negotiation in Progress', 'Redlining', 'Counterparty Review']
  },
  {
    stage: 'In Signature & Execution',
    statuses: ['Ready for Signature', 'Signed', 'Fully Executed']
  },
  {
    stage: 'In Effect',
    statuses: ['Active', 'In Effect']
  },
  {
    stage: 'In Amendment & Renewal',
    statuses: ['Amendment in Progress', 'Renewal Pending', 'Renewed']
  },
  {
    stage: 'In Expiry & Termination',
    statuses: ['Expired', 'Terminated', 'Cancelled']
  }
];

type Props = {
  open: boolean;
  entity: 'quote' | 'contract';
  preferences: IPreferences;
  onCancel: () => any;
  onRefetch: () => any;
};

const ConfigureStatusModal: React.FC<Props> = ({ ...props }) => {
  const { preferences, entity, open, onCancel, onRefetch } = props;
  const entityName = `${entity?.charAt(0)?.toUpperCase() + entity?.slice(1)} Status`;
  const [form] = Form.useForm();
  const [addStageForm] = Form.useForm();
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [dropGridApi, setDropGridApi] = useState<GridApi>();
  const [openAddStage, setOpenAddStage] = useState(false);
  const [sourceGridApi, setSourceGridApi] = useState<GridApi>();
  const [dropGridRowData, setDropGridRowData] = useState<any[]>([]);
  const [sourceGridRowData, setSourceGridRowData] = useState<any[]>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allChevronsByNameQuery = useGetMetabenchObjectByCustomPathQuery({
    pathName: `${ApiPathNames.Metabench.chevron_by_name}?isActive=true&entityName=${entity}`
  });

  const [updateUserPreference, { isLoading }] = useUpsertUserPreferenceMutation();
  const [upsertChevronByName, { isLoading: isLoadingUpsert }] = usePostMetabenchApiMutation();
  const [deleteChevronsByIds, { isLoading: isLoadingDelete }] = useDeleteMetabenchObjectsMutation();

  useEffect(() => {
    if (allChevronsByNameQuery.isSuccess && selectOptionsQuery.isSuccess) {
      const attrMetadata = entity === 'contract' ? getConfigureContractStatusMetadata() : getConfigureStatusMetadata();
      const fields = filter(attrMetadata, (e: IMetadata) => e?.isEditable);
      setFormItems(fields);

      const _rowData: any[] = [];
      if (!isEmpty(allChevronsByNameQuery.data)) {
        const grouped = groupBy(
          sortBy(allChevronsByNameQuery.data, (item) => Number(item.sequence)),
          'name'
        );
        each(grouped, (stts, stageName) => {
          _rowData.push(
            { id: stageName, tree: [stageName], name: stageName },
            ...map(stts, (stt) => ({
              ...stt,
              tree: [stageName, stt.entityStatus],
              name: stt.entityStatus
            }))
          );
        });
      } else {
        // defaultStageStatuses.forEach((stageStatus) => {
        //   _rowData.push(
        //     { id: stageStatus.stage, tree: [stageStatus.stage], name: stageStatus.stage },
        //     ...stageStatus.statuses.map((status) => ({
        //       ...find(selectOptionsQuery.data?.[SelectionNames.Clm.Contract.status], (stt) => stt.name === status),
        //       tree: [stageStatus.stage, status],
        //       name: status
        //     }))
        //   );
        // });
      }
      setSourceGridRowData(
        filter(
          selectOptionsQuery.data?.[SelectionNames.Cpq.Quote.status],
          (item) => !_rowData.some((row) => row.name === item.displayName)
        )
      );
      setDropGridRowData(_rowData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferences, allChevronsByNameQuery, selectOptionsQuery]);

  const handleSubmit = async () => {
    const payload = {
      ...preferences,
      isActive: true,
      settings: {
        displayQuoteStatusBar:
          form.getFieldValue('displayQuoteStatusBar') ?? preferences?.settings?.displayQuoteStatusBar
      },
      userId: preferences?.userId ?? getLocalStorage('email')
    };
    const response: any = await updateUserPreference(payload);
    dispatchResponseMessage({ response, entity: 'Preferences', type: 'save' });

    // // chevron
    const dropRowData: any[] = [];
    if (dropGridApi) {
      dropGridApi.forEachNode((node) => {
        if (node) dropRowData.push(node.data);
      });
    }

    let sequence = 0;
    const chevronPayload = map(
      filter(dropRowData, (row) => row.id !== row.name),
      (stt) => {
        return {
          ...stt,
          name: stt.tree[0],
          entityStatus: stt.name,
          entityName: entity,
          sequence: sequence++,
          userId: user?.email
        };
      }
    );
    // console.log({ chevronPayload });
    const chevronRespnse: any = await upsertChevronByName({
      pathName: ApiPathNames.Metabench.chevron,
      payload: chevronPayload
    });
    // console.log({ chevronRespnse });
    const deletedChevrons: any[] = differenceBy(allChevronsByNameQuery.data, chevronPayload, 'id');
    const ids = map(deletedChevrons, (stt) => stt.id);
    if (!isEmpty(ids)) {
      await deleteChevronsByIds({
        pathName: ApiPathNames.Metabench.Chevron.bulk_delete,
        requestBody: ids
      });
    }
    dispatchResponseMessage({ response: chevronRespnse, entity: 'Status settings', type: 'save' });
    onRefetch();
    onCancel();
  };

  useEffect(() => {
    if (sourceGridApi && dropGridApi) {
      const dropZoneParams = dropGridApi.getRowDropZoneParams({ onDragStop });
      sourceGridApi.addRowDropZone(dropZoneParams);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceGridApi, dropGridApi]);

  const onDragStop = (event: RowDragEndEvent) => {
    const movingNode = event.node;
    const overNode = event.overNode;
    if (overNode && movingNode) {
      const parentId = overNode.group ? overNode.data.id : overNode.data.tree[0];
      const parentNode = event.api.getRowNode(parentId);
      if (parentNode) {
        dropGridApi!.applyTransaction({
          add: [
            {
              ...movingNode.data,
              tree: [parentId, movingNode.data.displayName],
              name: movingNode.data.displayName
            }
          ]
        });
        sourceGridApi!.applyTransaction({
          remove: [movingNode.data]
        });
      }
    }
  };

  const onDropGridRowDragMove = (event: RowDragEndEvent) => {
    const movingNode = event.node;
    const overNode = event.overNode;
    if (overNode && movingNode) {
      const parentId = overNode.group ? overNode.data.id : overNode.data.tree[0];
      if (!includes(movingNode.data.tree, parentId)) {
        movingNode.setData({ ...movingNode.data, tree: [parentId, movingNode.data.displayName] });
      }
    }
  };

  const onRemoveSelected = (api: GridApi) => {
    const selectedRowData = getAggridSelectedParentAndChildren(api);
    console.log({ selectedRowData });
    api.applyTransaction({ remove: selectedRowData });
    sourceGridApi!.applyTransaction({
      add: selectedRowData.filter((item) => item.id !== item.name).map((item) => omit(item, 'rowId', 'tree'))
    });
    api.deselectAll();
  };

  const handleAddStage = (values: any) => {
    if (values.stageName && dropGridApi) {
      dropGridApi.applyTransaction({
        add: [{ id: values.stageName, tree: [values.stageName], name: values.stageName }]
      });
    }
    setOpenAddStage(false);
  };

  return (
    <ModalForm
      form={form}
      fields={formItems}
      open={open}
      formTitle="Flag"
      title={generateModalTitle(['Settings', `Configure ${entityName}`])}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      {(selectOptionsQuery.isFetching || isLoading || isLoadingUpsert || isLoadingDelete) && <Loading />}
      <Title className="mb-2">Stages - Statuses</Title>
      <Row style={{ height: 'calc(100vh - 360px)' }}>
        <Col span={11} className="h-full rounded-md border-neutral-300 border-solid border p-3">
          <SideGrid
            hint={`Select the Records from the list below`}
            gridApi={sourceGridApi}
            rowData={sourceGridRowData}
            colDefs={[{ field: 'displayName', headerName: 'Status' }]}
            setGridApi={setSourceGridApi}
            uniqueFieldName="id"
            selectedRows={[]}
            setSelectedRows={() => {}}
          />
        </Col>
        <Col span={2} />

        <Col span={11} className="h-full rounded-md border-neutral-300 border-solid border p-3">
          <SideGrid
            hint={`Review the selected Records from the list below`}
            gridApi={dropGridApi}
            rowData={dropGridRowData}
            colDefs={[]}
            setGridApi={setDropGridApi}
            onClickAdd={() => setOpenAddStage(true)}
            selectedRows={[]}
            setSelectedRows={() => {}}
            uniqueFieldName="id"
            enableRowDragCheck={false}
            onClickDelete={onRemoveSelected}
            extraOptions={{
              onRowDragMove: onDropGridRowDragMove,
              treeData: true,
              getDataPath: (data) => data.tree,
              groupDefaultExpanded: 1,
              groupSelectsChildren: true,
              autoGroupColumnDef: {
                field: 'name',
                headerName: 'Groups',
                checkboxSelection: true,
                headerCheckboxSelection: true
              }
            }}
          />
        </Col>
      </Row>

      <ModalForm
        width={550}
        form={addStageForm}
        open={openAddStage}
        title="Add Stage"
        fields={[
          {
            name: 'stageName',
            type: FieldDataTypes.picklist,
            isEditable: true,
            isViewable: true,
            options: filter(selectOptionsQuery.data?.[SelectionNames.Clm.Contract.stageName], (item) => {
              let existed = false;
              dropGridApi?.forEachNode((node) => {
                if (node.data?.name === item.displayName) {
                  existed = true;
                }
              });
              return !existed;
            }),
            optionsKeyField: 'displayName',
            optionsNameField: 'displayName',
            span: 24
          }
        ]}
        onSubmit={handleAddStage}
        onCancel={() => setOpenAddStage(false)}
      />
    </ModalForm>
  );
};

export default ConfigureStatusModal;
