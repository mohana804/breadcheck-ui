import React, { useEffect, useState } from 'react';

import { CaretRightOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, Collapse, Flex, List, Tabs } from 'antd';
import { find, flatMap, isEmpty, join, map, sortBy, startCase, uniq } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import { VR_ELIGIBLE_FIELD } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useGetSetupObjectQuery } from '@/redux/actions';
import setupAPI, { useGetAllSetupObjectsQuery, usePostSetupObjectMutation } from '@/redux/actions/setupAPI';
import { IPriceDimension, IPriceListItem } from '@/types/setup';

import { mapEntriesRowData, mapMatrixEntryMetadata } from '../stepper/helper';

type Props = {
  onAdd?: () => void;
  // eslint-disable-next-line no-unused-vars
  onEdit?: (matrix: any) => void;
  priceListItem: IPriceListItem;
  triggerRefetch?: number;
  hideDimensions?: boolean;
};

const CommonMatrixTable: React.FC<Props> = ({ priceListItem, onEdit, triggerRefetch, onAdd }) => {
  const dispatch = useAppDispatch();

  const [matrices, setMatrices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [viewType, setViewType] = useState<string>('entries');

  const matricesQuery = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.rateMatrix_by_PLI}/${priceListItem.id}`
  });
  const allAttrGrpTemplatesQuery = useGetAllSetupObjectsQuery({
    pathName: ApiPathNames.Setup.groupTemplate_by_type_ag
  });
  const allUOMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const [getDimsByIds] = usePostSetupObjectMutation();
  const groupsByProductTemplateIdQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${priceListItem?.productId}`
    },
    { skip: !priceListItem?.productId }
  );
  const allAttrGrpsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });

  useEffect(() => {
    if (triggerRefetch && triggerRefetch > 0) {
      matricesQuery.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerRefetch]);

  useEffect(() => {
    (async () => {
      if (matricesQuery.data) {
        setIsLoading(true);
        const matrices = matricesQuery.data;
        const dimensionIds = uniq(flatMap(matrices, (matrix: any) => matrix.dimensionIds));
        let _dimensions: IPriceDimension[] = [];
        if (!isEmpty(dimensionIds)) {
          const { data: dimensions }: any = await getDimsByIds({
            pathName: ApiPathNames.Setup.dimensions_by_ids,
            payload: dimensionIds
          });
          _dimensions = [...dimensions];
        }
        const promises = map(matrices, async (matrix) => {
          const entriesQuery = await dispatch(
            setupAPI.endpoints.getSetupObject.initiate({
              pathName: `${ApiPathNames.Setup.rateMatrixEntries_by_matrixId}/${matrix.id}`
            })
          );

          const metadata = mapMatrixEntryMetadata({
            allAttrGrps: map(groupsByProductTemplateIdQuery.data?.attributeGroups, (ag) => ({
              ...ag,
              ...find(allAttrGrpsQuery.data, (e) => e.id == ag.groupTemplateId)
            })),
            matrix,
            associatedDims: _dimensions,
            readOnly: true,
            model: priceListItem.model
          });
          // console.log({ metadata, matrix, _dimensions, entries: entriesQuery.data });

          const minFieldName: any = find(metadata, (e) => e.name?.includes('Min'))?.name;
          const entries = sortBy(
            mapEntriesRowData({
              allRateMatrixEntries: entriesQuery.data,
              volRangeField: matrix?.[VR_ELIGIBLE_FIELD],
              allUOMs: allUOMsQuery.data
            }),
            [minFieldName]
          );
          // console.log({ entries });

          return { data: matrix, _dimensions, entries, metadata };
        });

        const res = await Promise.all(promises);
        setMatrices(res);
        setIsLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matricesQuery, allUOMsQuery]);

  const mapDimension = (dimension: any) => {
    const { attributeGroupDimensions, dimensionFields } = dimension;
    return (
      <>
        {!isEmpty(attributeGroupDimensions) && (
          <div className="flex flex-wrap gap-1">
            <Text level={2} strong>
              Attributes:
            </Text>
            {map(
              attributeGroupDimensions,
              (field: any) => find(allAttrGrpTemplatesQuery.data, (ag) => ag.id === field.groupTemplateId)?.name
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
      </>
    );
  };

  return (
    <div className="size-full overflow-y-auto">
      {(isLoading || matricesQuery.isFetching) && <Loading />}
      <Flex justify="space-between">
        <Text strong>Matrices</Text>
        {onAdd && (
          <Button icon={<PlusOutlined />} onClick={onAdd}>
            Add Matrix
          </Button>
        )}
      </Flex>
      {isEmpty(matrices) ? (
        <Empty description="No matrices found" />
      ) : (
        <Collapse
          key="matrices-pop-over"
          className="mt-5 [&_.ant-collapse-content-box]:bg-white [&_.ant-collapse-header]:bg-neutral-100"
          expandIcon={({ isActive }: { isActive?: boolean }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
          items={matrices.map((matrix) => ({
            key: matrix.data.id,
            label: (
              <Flex justify="space-between">
                <Text level={2} strong>
                  {matrix.data.name}
                </Text>
                {onEdit && (
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      // e.preventDefault();
                      onEdit(matrix.data);
                    }}
                  />
                )}
              </Flex>
            ),
            children: (
              <div className="h-full overflow-y-auto">
                <Tabs
                  className="[&_.ant-tabs-nav]:m-0 mt-2"
                  size="small"
                  onChange={(key) => setViewType(key as 'entries' | 'dimensions')}
                  items={['entries', 'dimensions'].map((layout) => ({
                    id: layout,
                    key: layout,
                    label: startCase(layout)
                  }))}
                />
                {viewType === 'entries' && (
                  <div className="mt-2">
                    <Table
                      table={{
                        rowData: matrix.entries,
                        columnDefs: mapTableColumns({
                          fields: matrix.metadata
                        }),
                        rowSelection: 'multiple',
                        rowMultiSelectWithClick: true,
                        suppressRowClickSelection: true
                      }}
                    />
                  </div>
                )}
                {viewType === 'dimensions' && (
                  <div className="mt-2">
                    <List
                      className="mt-1"
                      grid={{ gutter: 16, column: 3 }}
                      itemLayout="horizontal"
                      dataSource={matrix._dimensions}
                      renderItem={(dim: any) => (
                        <List.Item>
                          <Card title={dim.name}>{mapDimension(dim)}</Card>
                        </List.Item>
                      )}
                    />
                  </div>
                )}
              </div>
            )
          }))}
        />
      )}
    </div>
  );
};

export default CommonMatrixTable;
