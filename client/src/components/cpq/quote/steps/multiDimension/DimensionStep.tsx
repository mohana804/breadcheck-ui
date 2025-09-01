import React, { useEffect, useRef, useState } from 'react';

import { CloseOutlined, PartitionOutlined, PlusOutlined, TableOutlined } from '@ant-design/icons';
import { Button, Flex, Form, theme } from 'antd';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import {
  cloneDeep,
  differenceBy,
  filter,
  find,
  flatMap,
  get,
  has,
  isEmpty,
  isObject,
  map,
  set,
  startCase
} from 'lodash';

import Graph from '@/components/common/graph/Graph';
import Loading from '@/components/common/loading/Loading';
import StepButtons from '@/components/common/StepButtons';
import Input from '@/components/custom/Input';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import useCatalog from '@/hooks/useCatalog';
import {
  useDeleteCpqObjectByIdMutation,
  useGetSelectOptionsQuery,
  usePostPricingEngineApiMutation,
  useUpsertCpqObjectMutation
} from '@/redux/actions';
import cpqAPI from '@/redux/actions/cpqAPI';
import { IMDLocation, IMDQuoteAssociation, IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';
import { IQuote } from '@/types/cpq/quote';
import { GraphNodeData } from '@/types/graph';

import './dimension-table-style.css';
import DimensionsTable from './DimensionsTable';
import {
  calculateEndDate,
  findNodeById,
  findSelectValues,
  getLocationName,
  getTimeLocationAssocFromTree,
  getTreeDataAndFormValuesFromTimeLocationAssociations,
  mapLocationsFromForm,
  mapNodeColor,
  removeNodeById
} from './helper';
import LinkLocationModal from './LinkLocationModal';
import { CommonStepProps } from './MDQSteps';
import { DimensionFieldsRenderer, LinkLocationNode, SelectDimensionFieldsRenderer } from './NodeRenderer';
import AddDimensionModal from '../../modal/AddDimensionModal';

dayjs.extend(utc);

type Props = CommonStepProps & {
  quote: IQuote;
  setInfo: React.Dispatch<
    React.SetStateAction<
      { treeData: GraphNodeData; formValues: any; timeLocationAssocs: IMDTimeLocationAssociation[] } | undefined
    >
  >;
  initialInfo?: { treeData: GraphNodeData; formValues: any; timeLocationAssocs: IMDTimeLocationAssociation[] };
  allTimeLocationQuoteAssocs?: IMDQuoteAssociation[];
  allTimeLocationAssocByQuoteId?: any;
  onUpsertSuccess?: () => any;
};

// eslint-disable-next-line no-unused-vars
const defaultLocation = {
  id: 'fd9b32ed-a2ca-46ee-b509-40e66abb8ecb',
  type: 'NA',
  City: 'NA',
  State: 'NA',
  country: 'NA'
};

const DimensionStep: React.FC<Props> = ({
  quote,
  initialInfo,
  allTimeLocationQuoteAssocs,
  allTimeLocationAssocByQuoteId,
  setInfo,
  onCancel,
  onNextStep,
  onBackStep,
  onUpsertSuccess
}) => {
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  const [tableForm] = Form.useForm();
  const { token } = theme.useToken();

  const { bagData, refetchBagData } = useCatalog();

  const treeDataRef = useRef<GraphNodeData | undefined>();
  const formValueRef = useRef<any>();
  const tableTimeLocationAssocsRef = useRef<IMDTimeLocationAssociation[]>([]);

  const [treeData, setTreeData] = useState<GraphNodeData>();
  const [numClone, setNumClone] = useState(1);
  const [locations, setLocations] = useState<IMDLocation[]>([]);
  const [linkedNode, setLinkedNode] = useState<string>();
  const [clonedDimension, setClonedDimension] = useState<{ node: GraphNodeData; value: any }>();
  const [selectedLocations, setSelectedLocations] = useState<IMDLocation[]>([]);
  const [isSomeValueChanged, setIsSomeValueChange] = useState(false);
  const [isTableView, setIsTableView] = useState(false);
  const [openAddModal, setOpenAddModal] = useState(false);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  // eslint-disable-next-line no-unused-vars
  const [configureQuoteDims, { isLoading: configuringQuoteDims }] = usePostPricingEngineApiMutation();
  const [upsertCpqObject, { isLoading: upsertingCpqObject }] = useUpsertCpqObjectMutation();
  const [deleteCpqObject, { isLoading: deletingCpqObject }] = useDeleteCpqObjectByIdMutation();

  useEffect(() => {
    if (allTimeLocationAssocByQuoteId || selectOptionsQuery.data) {
      const timeLocationAssocs = filter(
        map(allTimeLocationAssocByQuoteId?.data, (tlDimension) => {
          return tlDimension as IMDTimeLocationAssociation;
        }),
        (tl) => !!tl
      );

      updateTreeDataAndTreeFormValues(timeLocationAssocs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote, allTimeLocationAssocByQuoteId]);

  useEffect(() => {
    treeDataRef.current = treeData;
  }, [treeData]);

  useEffect(() => {
    if (treeData) {
      setLocations(mapLocationsFromForm(form.getFieldsValue(), treeData));
    }
  }, [linkedNode, form, treeData]);

  useEffect(() => {
    if (!isTableView && !isEmpty(tableTimeLocationAssocsRef.current))
      updateTreeDataAndTreeFormValues(tableTimeLocationAssocsRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTableView]);

  const handleAddNodes = (params: {
    parentId?: string;
    nodes: GraphNodeData[];
    replaceAll?: boolean;
    disableAdd?: boolean;
  }) => {
    if (!isSomeValueChanged) setIsSomeValueChange(true);

    setTreeData((prev) => {
      const copy = { ...prev } as GraphNodeData;
      if (params.parentId) {
        const parentNode = findNodeById(copy, params.parentId);
        const foundDimension = find(form.getFieldsValue(), (val, dimensionId) => dimensionId == params.parentId);
        if (parentNode) {
          if (params.disableAdd) {
            parentNode.content = (
              <SelectDimensionFieldsRenderer
                id={params.parentId}
                selectionMap={selectOptionsQuery.data}
                dimensionName={foundDimension.dimension}
                onDelete={() => handleDeleteNode(params.parentId as string)}
              />
            );
          }
          if (!parentNode.children) parentNode.children = [];
          if (params.replaceAll) {
            parentNode.children = params.nodes;
          } else {
            parentNode.children.push(...params.nodes);
          }
          return copy;
        } else return prev;
      } else {
        if (params.replaceAll) {
          copy.children = params.nodes;
        } else {
          copy.children?.push(...params.nodes);
        }
        return copy;
      }
    });
  };

  const handleAddDimension = async (parentId: string) => {
    const foundDimension = findSelectValues(form.getFieldsValue(), parentId);
    if (!foundDimension.dimensionType) {
      await form.validateFields();
    }
    const nodeId = `dimension-${Math.random()}`;
    const node = {
      name: startCase(foundDimension.dimension),
      disableHover: true,
      attributes: {
        entity: foundDimension.dimension == 'location' ? 'location' : 'time',
        level: 3,
        ...mapNodeColor[foundDimension.dimension == 'location' ? 'location' : 'timePeriod']
      },
      content: (
        <DimensionFieldsRenderer
          id={nodeId}
          parentIds={[parentId]}
          dimension={foundDimension.dimension}
          type={foundDimension.dimensionType}
          selectionMap={selectOptionsQuery.data}
          onAction={() => handleDimensionAction(foundDimension.dimension, nodeId)}
          onDelete={() => handleDeleteNode(nodeId, foundDimension.dimension == 'location' ? parentId : undefined)}
          onClone={foundDimension.dimension == 'timePeriod' ? () => handleCloneTimePeriod(nodeId) : undefined}
        />
      ),
      data: { parentIds: [parentId], id: nodeId }
    };
    handleAddNodes({ parentId, nodes: [node] });
  };
  const handleCloneTimePeriod = (nodeId?: string) => {
    if (treeDataRef.current) {
      if (nodeId) {
        const nodeData = findNodeById(treeDataRef.current, nodeId) as GraphNodeData;
        const foundDimension = findSelectValues(form.getFieldsValue(), nodeId);
        setClonedDimension({ node: nodeData, value: foundDimension });
      } else if (clonedDimension) {
        const parentValue = findSelectValues(form.getFieldsValue(), clonedDimension.node.data.parentIds[0]);
        let newFormValues = { ...formValueRef.current };
        let prevEndDate = clonedDimension.value.endDate;
        handleAddNodes({
          parentId: clonedDimension.node.data.parentIds[0],
          nodes: Array(numClone)
            .fill(clonedDimension.node)
            .map((node, index) => {
              const nodeId = `dimension-${Math.random()}`;
              const startDate = prevEndDate.add(1, 'day');
              const endDate = calculateEndDate(startDate, clonedDimension.value.frequency);
              prevEndDate = endDate;
              newFormValues = {
                ...newFormValues,
                timePeriod: {
                  ...newFormValues.timePeriod,
                  [clonedDimension.node.data.parentIds[0]]: {
                    ...newFormValues.timePeriod[clonedDimension.node.data.parentIds[0]],
                    dimensions: {
                      ...newFormValues.timePeriod[clonedDimension.node.data.parentIds[0]]?.dimensions,
                      [nodeId]: {
                        ...clonedDimension.value,
                        name: `Clone_${clonedDimension.value.name}_${index + 1}`,
                        startDate,
                        endDate
                      }
                    }
                  }
                }
              };
              // console.log(node.data);
              return {
                ...node,
                data: { parentIds: node.data.parentIds, id: nodeId },
                content: (
                  <DimensionFieldsRenderer
                    id={nodeId}
                    parentIds={node.data.parentIds}
                    dimension={'timePeriod'}
                    type={parentValue.dimensionType}
                    selectionMap={selectOptionsQuery.data}
                    onAction={() => handleDimensionAction('timePeriod', nodeId)}
                    onDelete={() => handleDeleteNode(nodeId)}
                    onClone={() => handleCloneTimePeriod(nodeId)}
                  />
                ),
                children: node.children?.map((child: GraphNodeData) => {
                  const nodeId = `link-location-${Math.random()}`;
                  return {
                    ...child,
                    data: { parentIds: [nodeId], id: nodeId, location: child.data.location },
                    content: (
                      <LinkLocationNode location={child.data.location} onDelete={() => handleDeleteNode(nodeId)} />
                    )
                  };
                })
              };
            })
        });

        form.setFieldsValue(newFormValues);
        handleCloseClone();
      }
    }
  };

  const handleDeleteNode = (id: string, parentId?: string) => {
    if (!isSomeValueChanged) setIsSomeValueChange(true);

    // if have parentId the parentNode will be add Plus icon (for adding node)
    setTreeData((prev) => {
      const copy = { ...prev } as GraphNodeData;
      if (parentId) {
        const parentNode = findNodeById(copy, parentId);
        const foundDimension = findSelectValues(form.getFieldsValue(), parentId);
        if (parentNode) {
          if (parentNode.data.id.includes('select')) {
            parentNode.content = (
              <SelectDimensionFieldsRenderer
                id={parentId}
                selectionMap={selectOptionsQuery.data}
                onAdd={() => handleAddDimension(parentId)}
                dimensionName={foundDimension.dimension}
                onDelete={() => handleDeleteNode(parentId as string)}
              />
            );
          } else if (parentNode.data.id.includes('dimension')) {
            const foundDimension = findSelectValues(form.getFieldsValue(), parentNode?.data.parentIds[0]);

            parentNode.content = (
              <DimensionFieldsRenderer
                id={parentId}
                parentIds={parentNode.data?.parentIds || []}
                dimension={'location'}
                type={foundDimension.dimensionType}
                selectionMap={selectOptionsQuery.data}
                onAction={() => handleDimensionAction(foundDimension.dimension, parentId)}
                onDelete={() =>
                  handleDeleteNode(parentId, parentNode.data?.parentIds?.[parentNode.data?.parentIds?.length - 1])
                }
              />
            );
          }
        }
      }
      // const deletedNode = findNodeById(copy, id);
      // console.log({deletedNode})
      return { ...removeNodeById(copy, id) };
    });
  };

  const handleDimensionAction = (dimension: string, dimensionId: string) => {
    if (!isSomeValueChanged) setIsSomeValueChange(true);

    if (dimension == 'timePeriod') {
      // use setTreeData to get real time data of tree
      setTreeData((prev) => {
        if (prev) {
          const dimensionNode = findNodeById(prev, dimensionId);
          setSelectedLocations(map(dimensionNode?.children, (child) => child.data.location));
          setLinkedNode(dimensionId);
        }
        return prev;
      });
    } else {
      setTreeData((prev) => {
        const copy = { ...prev } as GraphNodeData;
        const parentNode = findNodeById(copy, dimensionId);
        // const foundDimension = find(
        //   form.getFieldsValue(),
        //   (val, dimensionId) => dimensionId == parentNode?.data.parentIds[0]
        // );
        const foundDimension = findSelectValues(form.getFieldsValue(), parentNode?.data.parentIds[0]);
        console.log({ foundDimension });

        const parentIds = [...(parentNode?.data.parentIds as string[]), dimensionId];
        const nodeId = `dimension-${Math.random()}`;
        if (parentNode) {
          if (!parentNode.children) parentNode.children = [];
          parentNode.content = (
            <DimensionFieldsRenderer
              id={dimensionId}
              parentIds={parentNode.data?.parentIds || []}
              dimension={'location'}
              type={foundDimension.dimensionType}
              selectionMap={selectOptionsQuery.data}
              onDelete={() =>
                handleDeleteNode(dimensionId, parentNode.data?.parentIds?.[parentNode.data?.parentIds?.length - 1])
              }
            />
          );
          parentNode.children.push({
            name: 'Location',
            disableHover: true,
            attributes: { entity: 'location', level: 3, ...mapNodeColor['location'] },
            content: (
              <DimensionFieldsRenderer
                id={nodeId}
                parentIds={parentIds}
                dimension={'location'}
                type={foundDimension.dimensionType}
                selectionMap={selectOptionsQuery.data}
                onAction={() => handleDimensionAction(foundDimension.dimension, nodeId)}
                onDelete={() => handleDeleteNode(nodeId, dimensionId)}
              />
            ),
            data: {
              parentIds: parentIds,
              id: nodeId,
              // First child node of created location will inherit its parent
              // If parent (created location) already have a child. Have to create a new location with second child node
              location: parentNode.children.length == 0 ? parentNode.data?.location : undefined
            }
          });
          return copy;
        } else return prev;
      });
    }
  };

  const handleSelectLocation = (location: IMDLocation) => {
    const isExisted = selectedLocations.some((l) => getLocationName(l) === getLocationName(location));
    if (isExisted) {
      setSelectedLocations((prev) =>
        prev.filter((_location) => getLocationName(_location) !== getLocationName(location))
      );
    } else {
      const copy = [...selectedLocations];
      copy.push({ ...location });
      setSelectedLocations(copy);
    }
  };

  const handleLinkLocations = () => {
    const addedNodes = map(selectedLocations, (location) => {
      const nodeId = `link-location-${Math.random()}`;
      return {
        name: 'Location',
        disableHover: true,
        attributes: { entity: 'location', level: 3, ...mapNodeColor['location'] },
        content: <LinkLocationNode location={location} onDelete={() => handleDeleteNode(nodeId)} />,
        data: { parentIds: [linkedNode], id: nodeId, location }
      };
    });
    handleAddNodes({ parentId: linkedNode, nodes: addedNodes, replaceAll: true });
    setLinkedNode(undefined);
  };

  const handleClickNext = async () => {
    // console.log(form.getFieldsValue());
    if (treeData && isSomeValueChanged) {
      const tlAssocs = isTableView
        ? tableTimeLocationAssocsRef.current
        : getTimeLocationAssocFromTree(treeData, form.getFieldsValue());
      const allLocations = locations;
      const initialTimeLocationAssocs = initialInfo?.timeLocationAssocs.filter((tl) => tl.id) || [];
      console.log({ tlAssocs, allLocations, isTableView });

      // delete unused location dimensions
      const allInitialLocationDimensions = flatMap(
        initialTimeLocationAssocs,
        (timeLocation) => timeLocation.timeandlocation.locationDimensions
      );
      const allLinkedLocationDimensions = flatMap(
        tlAssocs,
        (timeLocation) => timeLocation.timeandlocation.locationDimensions
      );
      const deletedLocationDimensions = differenceBy(allInitialLocationDimensions, allLinkedLocationDimensions, 'id');
      const deleteLocationsPromises = map(
        deletedLocationDimensions.filter((l) => l && l.id),
        (location) => deleteCpqObject({ pathName: ApiPathNames.Cpq.dimension_location, id: location.id })
      );

      // delete time-location-quote associations
      const deletedTLIds = map(differenceBy(initialTimeLocationAssocs, tlAssocs, 'id'), (tl) => tl.id);
      const deletedTLQ = filter(allTimeLocationQuoteAssocs, (TLQ) => deletedTLIds.includes(TLQ.tlDimensionId));
      const deleteTLQPromises = map(deletedTLQ, (TLQ) =>
        deleteCpqObject({ pathName: ApiPathNames.Cpq.time_location_quote_association, id: TLQ.id })
      );

      if (isEmpty(deletedLocationDimensions) && isEmpty(deleteTLQPromises)) {
        await Promise.all([...deleteLocationsPromises, ...deleteTLQPromises]);
      }
      const upsertedTimeLocationAssocs: IMDTimeLocationAssociation[] = [];
      const locationPromises = map(allLocations, (location) =>
        upsertCpqObject({ pathName: ApiPathNames.Cpq.dimension_location, payload: { ...location } })
      );
      const locationsRes: any[] = await Promise.all(locationPromises);
      const upsertedLocations = map(locationsRes, (res) => res.data);

      const promises = map(tlAssocs, async (tlAssociation) => {
        const linkedLocations = map(tlAssociation.timeandlocation.locationDimensions, (linked) =>
          find(upsertedLocations, (upserted) => getLocationName(upserted) == getLocationName(linked))
        );

        // upsert time period associations
        const timeRes: any = await upsertCpqObject({
          pathName: ApiPathNames.Cpq.dimension_time_period,
          payload: {
            ...tlAssociation.timeandlocation.timePeriodDimension,
            startDate: dayjs(tlAssociation.timeandlocation.timePeriodDimension.startDate).utc().valueOf(),
            endDate: dayjs(tlAssociation.timeandlocation.timePeriodDimension.endDate).utc().valueOf()
          }
        });

        // upsert time-location association
        const tlAssocRes: any = await upsertCpqObject({
          pathName: ApiPathNames.Cpq.time_location_association,
          payload: {
            id: tlAssociation.id || null,
            name: tlAssociation.name,
            timeandlocation: {
              locationDimensions: isEmpty(linkedLocations) ? [] : linkedLocations,
              timePeriodDimension: timeRes.data
            }
          }
        });
        upsertedTimeLocationAssocs.push(tlAssocRes.data);

        // return response of upsert time-location-quote association
        return upsertCpqObject({
          pathName: ApiPathNames.Cpq.time_location_quote_association,
          payload: {
            id: find(allTimeLocationQuoteAssocs, (TLQ) => TLQ.tlDimensionId == tlAssociation.id)?.id || null,
            tlDimensionName: tlAssocRes.data.name,
            tlDimensionId: tlAssocRes.data.id,
            quoteId: quote.id
          }
        });
      });
      const timeLocationQuoteAssocs: any = await Promise.all(promises);

      // call API with new time-location-associations
      let newTlAssocs: IMDTimeLocationAssociation[] = [];
      let oldTlAssocs: IMDTimeLocationAssociation[] = [];

      for (const tl of tlAssocs) {
        if (tl.id) oldTlAssocs.push(tl);
        else newTlAssocs.push(tl);
      }
      // console.log({ timeLocationQuoteAssocs, upsertedTimeLocationAssocs });
      // console.log({ oldTlAssocs, initial: initialTimeLocationAssocs });
      const deletedTlAssocs = differenceBy(initialTimeLocationAssocs, tlAssocs, 'id');

      const tlAddedLocations: any[] = [];
      const tlRemovedLocations: any[] = [];

      oldTlAssocs.forEach((item) => {
        const locationsAfter = item.timeandlocation.locationDimensions;
        const locationsBefore = find(initialTimeLocationAssocs, (tl) => tl.id === item.id)?.timeandlocation
          .locationDimensions;

        if (locationsAfter && locationsBefore) {
          const addedLocations = differenceBy(locationsAfter, locationsBefore, getLocationName);
          const removedLocations = differenceBy(locationsBefore, locationsAfter, getLocationName);
          if (!isEmpty(addedLocations))
            tlAddedLocations.push({
              id: item.id,
              timeandlocation: {
                locationDimensions: addedLocations,
                timePeriodDimension: item.timeandlocation.timePeriodDimension
              }
            });

          if (!isEmpty(removedLocations))
            tlRemovedLocations.push({
              id: item.id,
              timeandlocation: {
                locationDimensions: removedLocations,
                timePeriodDimension: item.timeandlocation.timePeriodDimension
              }
            });
        }
      });

      // console.log({ tlAddedLocations, tlRemovedLocations });

      if (
        quote?.isMultiDimension &&
        (!isEmpty(newTlAssocs) ||
          !isEmpty(deletedTlAssocs) ||
          !isEmpty(tlAddedLocations) ||
          !isEmpty(tlRemovedLocations))
      ) {
        const addDimensionsForQuote: any[] = map(newTlAssocs, (newTLAssoc) => {
          const foundAssc = find(timeLocationQuoteAssocs, (e) => {
            return e?.data?.tlDimensionName === newTLAssoc?.timeandlocation?.timePeriodDimension?.name;
          });
          const tlAssc = find(upsertedTimeLocationAssocs, (tl) => tl.id === foundAssc?.data?.tlDimensionId);
          return {
            id: foundAssc?.data?.tlDimensionId,
            timeandlocation: {
              locationDimensions: newTLAssoc?.timeandlocation?.locationDimensions,
              timePeriodDimension: tlAssc?.timeandlocation?.timePeriodDimension
            }
          };
        });
        const deleteDimensionsForQuote: any[] = map(deletedTlAssocs, (deletedTlAssoc) => {
          // console.log({ deletedTlAssoc });
          return {
            id: deletedTlAssoc?.id,
            timeandlocation: {
              locationDimensions: deletedTlAssoc?.timeandlocation?.locationDimensions,
              timePeriodDimension: deletedTlAssoc?.timeandlocation?.timePeriodDimension
            }
          };
        });

        const payload = {
          addDimensionsForQuote: [...addDimensionsForQuote, ...tlAddedLocations],
          deleteDimensionsForQuote: [...deleteDimensionsForQuote, ...tlRemovedLocations],
          productConfigurationId: bagData?.configuration?.id,
          quoteId: quote.id
        };
        // console.log("payload", { payload });

        await configureQuoteDims({ pathName: ApiPathNames.Bag.configure_quote_dimes, payload });
        refetchBagData?.();
      }

      dispatchResponseMessage({
        response: timeLocationQuoteAssocs[0],
        entity: 'Time-Location Associations',
        type: 'save'
      });
      dispatch(cpqAPI.endpoints.getTimeLocationQuoteAssociationByQuoteId.initiate(quote.id, { forceRefetch: true }));
      onUpsertSuccess?.();
      setInfo({ timeLocationAssocs: upsertedTimeLocationAssocs, treeData, formValues: form.getFieldsValue() });
    }
    form.resetFields();
    setTreeData(undefined);
    onNextStep();
  };

  const addDateFields = (keys: string[], originalValues: any, startDate: dayjs.Dayjs, endDate: dayjs.Dayjs) => {
    const finalObject = get(originalValues, keys, {});

    const updatedObject = {
      ...finalObject,
      startDate,
      endDate
    };

    const newValues = set(cloneDeep(originalValues), keys, updatedObject);
    return newValues;
  };

  const onValuesChange = (changedValues: any, allValues: any) => {
    if (!isSomeValueChanged) setIsSomeValueChange(true);
    formValueRef.current = allValues;

    if (has(changedValues, 'timePeriod')) {
      const checkAndUpdate = (changedObj: any, path: string[] = []) => {
        Object.keys(changedObj).forEach((key) => {
          const allKeys = [...path, key];
          const value = get(changedObj, key);

          if (['startDate', 'endDate'].includes(key)) {
            // check here
            const parentObj = get(allValues, allKeys.slice(0, -1), {});
            const startDate = parentObj.startDate;
            const endDate = parentObj.endDate;
            if (dayjs.isDayjs(startDate) && dayjs.isDayjs(endDate) && startDate.isAfter(endDate)) {
              console.log(allKeys);
              form.setFields([
                { name: [...allKeys.slice(0, -1), 'startDate'], errors: ['Start Date cannot be older than End Date'] }
              ]);
              dispatchResponseMessage({
                entity: 'Invalid date',
                errorMessage: (
                  <>
                    <b>Start Date</b> cannot be older than <b>End Date</b>
                  </>
                )
              });
            } else {
              form.setFields([{ name: [...allKeys.slice(0, -1), 'startDate'], errors: [] }]);
            }
          }

          if (isObject(value) && !dayjs.isDayjs(value)) {
            checkAndUpdate(value, allKeys);
          } else if (key === 'frequency') {
            const startDate = allValues.startDate ?? dayjs(quote.startDate || new Date().getTime());
            const endDate = calculateEndDate(startDate, value);
            const newValues = addDateFields(allKeys.slice(0, -1), allValues, startDate, endDate);
            form.setFieldsValue(newValues);
          } else if (key === 'startDate') {
            // auto calculate endDate
            const finalObject = get(allValues, allKeys.slice(0, -1), {});
            const endDate = calculateEndDate(value, finalObject.frequency);
            const newValues = addDateFields(allKeys.slice(0, -1), allValues, value, endDate);
            form.setFieldsValue(newValues);
          }
        });
      };

      checkAndUpdate(changedValues);
    }
  };

  const handleCloseClone = () => {
    setNumClone(1);
    setClonedDimension(undefined);
  };

  const updateTreeDataAndTreeFormValues = (timeLocationAssocs: IMDTimeLocationAssociation[]) => {
    const { treeData, formValues } = getTreeDataAndFormValuesFromTimeLocationAssociations(
      timeLocationAssocs,
      selectOptionsQuery.data,
      handleAddNodes,
      handleAddDimension,
      handleDeleteNode,
      handleDimensionAction,
      handleCloneTimePeriod
    );
    setInfo({ timeLocationAssocs, treeData, formValues });
    setTreeData(treeData);
    treeDataRef.current = treeData;
    form.setFieldsValue(formValues);
    formValueRef.current = formValues;
  };

  const onSubmitAddDimension = (timeLocationAssocs: IMDTimeLocationAssociation[]) => {
    updateTreeDataAndTreeFormValues(timeLocationAssocs);
    setOpenAddModal(false);
  };

  return (
    <>
      {(upsertingCpqObject || configuringQuoteDims) && <Loading />}
      {openAddModal && (
        <AddDimensionModal
          open={openAddModal}
          dimenstionData={initialInfo?.formValues}
          onSubmit={onSubmitAddDimension}
          onCancel={() => setOpenAddModal(false)}
          setIsSomeValueChange={setIsSomeValueChange}
        />
      )}
      <Flex className="mb-3 justify-between">
        <Text>Define Dimension</Text>
        <Flex className="h-[35px] gap-2 items-center">
          <Button icon={<PlusOutlined />} type="primary" onClick={() => setOpenAddModal(true)}>
            New Dimension
          </Button>

          <Flex className="items-center rounded-lg gap-1" style={{ border: `1px solid ${token.colorBorderSecondary}` }}>
            <Button
              type="text"
              icon={<PartitionOutlined />}
              style={{ color: !isTableView ? token.blue : '' }}
              onClick={() => setIsTableView(false)}
            />
            <Button
              type="text"
              icon={<TableOutlined />}
              style={{ color: isTableView ? token.orange : '' }}
              onClick={() => setIsTableView(true)}
            />
          </Flex>
        </Flex>
      </Flex>
      {isTableView && treeData ? (
        <div className="dimension-table" style={{ height: 'calc(100% - 86px)', position: 'relative' }}>
          <DimensionsTable
            form={tableForm}
            locations={locations}
            graphTreeData={treeData}
            graphFormValues={form.getFieldsValue()}
            onTableEdit={(newAssocs) => (tableTimeLocationAssocsRef.current = newAssocs)}
          />
        </div>
      ) : (
        <Form
          layout="vertical"
          form={form}
          style={{ height: 'calc(100% - 86px)', position: 'relative' }}
          onValuesChange={onValuesChange}
        >
          <Graph
            loading={!treeData}
            dataKey={JSON.stringify(treeData)}
            orientation="vertical"
            treeData={treeData}
            nodeSize={{ x: 330, y: 310 }}
            depthFactor={340}
            separation={{ siblings: 3, nonSiblings: 3 }}
          />

          {linkedNode && (
            <div
              className="z-20 absolute left-1/2 top-1/2 -translate-y-1/2 h-full w-[350px] px-6 py-4 shadow-md rounded"
              style={{ background: token.colorBgBase }}
            >
              <LinkLocationModal
                onClose={() => setLinkedNode(undefined)}
                locations={locations}
                onLinkLocations={handleLinkLocations}
                onSelectLocation={handleSelectLocation}
                selectedLocations={selectedLocations}
              />
            </div>
          )}
          {clonedDimension && (
            <div
              className="z-20 absolute left-1/2 top-1/2 -translate-y-1/2 w-[350px] px-6 py-4 shadow-md rounded"
              style={{ background: token.colorBgBase }}
            >
              <Flex className="mb-3 justify-between items-center">
                <Text level={4} strong style={{ color: token.colorPrimary }}>
                  Clone {clonedDimension.value.name}
                </Text>
                <Button icon={<CloseOutlined />} shape="circle" type="text" onClick={handleCloseClone} />
              </Flex>
              <Text>Number of Dimensions to Clone</Text>
              <Input
                type="number"
                value={numClone}
                onInput={(e) => setNumClone(Number((e.target as HTMLInputElement).value))}
              />
              <Flex className="mt-2 justify-end">
                <Button type="primary" onClick={() => handleCloneTimePeriod()}>
                  Ok
                </Button>
              </Flex>
            </div>
          )}
        </Form>
      )}
      <StepButtons
        onNext={handleClickNext}
        onBack={onBackStep}
        onCancel={onCancel}
        loading={upsertingCpqObject || deletingCpqObject || configuringQuoteDims}
      />
    </>
  );
};

export default DimensionStep;
