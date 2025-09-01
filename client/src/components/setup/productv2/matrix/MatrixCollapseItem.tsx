import React from 'react';

import { CaretRightOutlined, EditOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { GridApi } from 'ag-grid-community';
import { Button, Card, Collapse, Flex, List, Tabs, Tooltip } from 'antd';
import { find, includes, isEmpty, join, map, sortBy, startCase } from 'lodash';

import SkeletonRows from '@/components/common/SkeletonRows';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { IAttributeValue, IPriceDimension, IPriceListItem, IPriceMatrix } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IUnitOfMeasure } from '@/types/setup/uom';

import { mapEntriesForPayload, mapEntriesRowData, mapMatrixEntryMetadata } from '../../product/stepper/helper';

type Props = {
  matrix: IPriceMatrix & { dimensions: IPriceDimension[] };
  priceListItem: IPriceListItem;
  allAGTemplates: IGroupTemplate[];
  priceUoMOptions: IUnitOfMeasure[];
  allAttributeValues: IAttributeValue[];
  associatedAGTemplates: IGroupTemplate[];
};

const MatrixCollapseItem: React.FC<Props> = ({
  matrix,
  priceListItem,
  allAGTemplates,
  priceUoMOptions,
  allAttributeValues,
  associatedAGTemplates
}) => {
  const entriesGridApiRef = React.useRef<GridApi | null>(null);
  // STATES
  const [entries, setEntries] = React.useState<any[]>([]);
  const [viewType, setViewType] = React.useState<'entries' | 'dimensions'>('entries');
  const [editMode, setEditMode] = React.useState(false);
  const [forceExpand, setForceExpand] = React.useState<boolean>(false);
  const [entriesMetadata, setEntriesMetadata] = React.useState<IMetadata[]>([]);
  const [initialEntryIds, setInitialEntryIds] = React.useState<string[]>([]);

  // QUERIES
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const matrixEntriesQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.rateMatrixEntries_by_matrixId}/${matrix.id}`
    },
    { refetchOnMountOrArgChange: true }
  );
  const [upsertMatrixEntries, { isLoading: postingEntries }] = useUpsertSetupObjectMutation();
  const [deleteMatrixEntries, { isLoading: deletingEntries }] = useDeleteSetupObjectByIdsMutation();

  // EFFECTS
  React.useEffect(() => {
    const metadata = mapMatrixEntryMetadata({
      model: priceListItem.model,
      matrix,
      onDelete: handleDeleteEntry,
      readOnly: !editMode,
      allAttrGrps: associatedAGTemplates,
      selectionMap: selectOptionsQuery.data,
      associatedDims: matrix.dimensions,
      priceUoMOptions,
      allAttributeValues
    });
    // console.log({ associatedAGTemplates });

    const minFieldName: any = find(metadata, (e) => e.name?.includes('Min'))?.name;
    const entries = sortBy(
      mapEntriesRowData({
        allRateMatrixEntries: matrixEntriesQuery.data ?? [],
        volRangeField: matrix.vrEligibleField
      }),
      [minFieldName]
    );
    setEntries(entries);
    setEntriesMetadata(metadata);
    setInitialEntryIds(map(entries, (e) => e.id));
  }, [
    matrix,
    editMode,
    priceListItem,
    priceUoMOptions,
    allAttributeValues,
    matrixEntriesQuery,
    selectOptionsQuery,
    associatedAGTemplates
  ]);

  // METHODS
  const onActionClick = (e: React.MouseEvent<HTMLElement, MouseEvent>) => {
    e.stopPropagation();
    if (editMode) {
      onSaveEntries();
    } else {
      onEditMode();
    }
  };
  const onEditMode = () => {
    setEditMode(true);
    setForceExpand(true);
  };

  const onSaveEntries = async () => {
    let _entries: any[] = [];
    entriesGridApiRef.current?.forEachNode((node) => {
      _entries.push(node.data);
    });

    // console.log({ _entries });
    const payload = map(_entries, (entry) => {
      const mapped = mapEntriesForPayload({
        entry,
        matrix,
        allAttrGrps: associatedAGTemplates,
        allAttrValues: allAttributeValues
      });
      // console.log({ mapped });
      return {
        ...entry,
        id: includes(entry.id, 'Entry') ? undefined : entry.id,
        entries: mapped.entries,
        isActive: true,
        priceUOM: mapped.priceUOM,
        startDate: matrix.startDate,
        rateMatrixId: matrix.id,
        agMatrixEntries: mapped.agMatrixEntries,
        priceListItemId: priceListItem.id
      };
    });

    // delete all existing entries, then add entries again.
    // this prevent duplicate entries
    if (!isEmpty(initialEntryIds)) {
      await deleteMatrixEntries({
        matrixId: matrix.id,
        payload: initialEntryIds,
        pathName: ApiPathNames.Setup.rateMatrixEntry
      });
    }
    const response: any = await upsertMatrixEntries({
      matrixId: matrix.id,
      pathName: ApiPathNames.Setup.rateMatrixEntry,
      payload
    });
    dispatchResponseMessage({ response, entity: 'Matrix Entries', type: 'save' });
    setEditMode(false);
    matrixEntriesQuery.refetch();
  };

  const handleAddEntry = () => {
    if (entriesGridApiRef.current) {
      const maxFieldName: any = find(entriesMetadata, (e) => e.name?.includes('Max'))?.name;
      const minFieldName: any = find(entriesMetadata, (e) => e.name?.includes('Min'))?.name;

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

  return (
    <Collapse
      key="matrices-pop-over"
      activeKey={forceExpand ? [matrix.id] : []}
      onChange={() => setForceExpand((prev) => !prev)}
      className="[&_.ant-collapse-content-box]:bg-white [&_.ant-collapse-header]:bg-neutral-100"
      expandIcon={({ isActive }: { isActive?: boolean }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
      items={[
        {
          key: matrix.id,
          label: (
            <Flex justify="space-between">
              <Text level={2}>{matrix.name}</Text>
              <Tooltip title={editMode ? 'Save' : 'Edit'}>
                <Button
                  type="text"
                  icon={editMode ? <SaveOutlined /> : <EditOutlined />}
                  onClick={onActionClick}
                  loading={postingEntries || deletingEntries}
                />
              </Tooltip>
            </Flex>
          ),
          children: matrixEntriesQuery.isFetching ? (
            <SkeletonRows />
          ) : (
            <React.Fragment>
              <Flex className="justify-between">
                <Tabs
                  size="small"
                  onChange={(key) => setViewType(key as 'entries' | 'dimensions')}
                  activeKey={viewType}
                  className="w-[200px] [&_.ant-tabs-nav]:m-0 mb-2"
                  items={['entries', 'dimensions'].map((layout) => ({
                    id: layout,
                    key: layout,
                    label: startCase(layout)
                  }))}
                />
                {editMode && (
                  <Button type="text" icon={<PlusOutlined />} onClick={handleAddEntry}>
                    Add Entry
                  </Button>
                )}
              </Flex>
              <div className="h-[300px]">
                {viewType === 'entries' && (
                  <Table
                    table={{
                      rowData: entries,
                      columnDefs: mapTableColumns({ fields: entriesMetadata }),
                      onGridReady: (params) => (entriesGridApiRef.current = params.api),
                      rowSelection: 'multiple',
                      rowMultiSelectWithClick: true,
                      suppressRowClickSelection: true
                    }}
                  />
                )}
                {viewType === 'dimensions' && (
                  <List
                    className="mt-1"
                    grid={{ gutter: 16, column: 3 }}
                    itemLayout="horizontal"
                    dataSource={matrix.dimensions}
                    renderItem={(dim: any) => (
                      <List.Item>
                        <DimensionCard dimension={dim} allAGTemplates={allAGTemplates} />
                      </List.Item>
                    )}
                  />
                )}
              </div>
            </React.Fragment>
          )
        }
      ]}
    />
  );
};

export default MatrixCollapseItem;

export const DimensionCard: React.FC<{ dimension: any; allAGTemplates: IGroupTemplate[] }> = ({
  dimension,
  allAGTemplates
}) => {
  const { attributeGroupDimensions, dimensionFields } = dimension;
  return (
    <Card title={dimension.name}>
      {!isEmpty(attributeGroupDimensions) && (
        <div className="flex flex-wrap gap-1">
          <Text level={2} strong>
            Attributes:
          </Text>
          {map(
            attributeGroupDimensions,
            (field: any) => find(allAGTemplates, (ag) => ag?.id === field.groupTemplateId)?.name
          )}
        </div>
      )}
      {!isEmpty(dimensionFields) && (
        <div className="flex flex-wrap gap-1">
          <Text level={2} strong>
            Fields:
          </Text>
          {join(dimensionFields, ', ')}
        </div>
      )}
    </Card>
  );
};
