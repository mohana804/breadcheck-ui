/* eslint-disable no-unused-vars */
import { PlusCircleOutlined } from '@ant-design/icons';
import { Button, FormInstance, Tooltip } from 'antd';
import dayjs from 'dayjs';
import { each, find, flatMap, forOwn, isArray, isEmpty, map, some, startCase, uniqBy } from 'lodash';

import { IMDLocation, IMDTimeLocationAssociation, IMultiDimension } from '@/types/cpq/multiDimension';
import { GraphNodeData } from '@/types/graph';

import { DimensionFieldsRenderer, LinkLocationNode, SelectDimensionFieldsRenderer } from './NodeRenderer';

export const mapNodeColor: Record<
  string,
  { colorText: string; colorBg: string; colorBgHover: string; ribbonColor: string }
> = {
  location: { colorText: 'green6', colorBg: 'green1', colorBgHover: 'green2', ribbonColor: 'green' },
  select: { colorText: 'purple6', colorBg: 'purple1', colorBgHover: 'purple2', ribbonColor: 'purple' },
  timePeriod: { colorText: 'blue6', colorBg: 'blue1', colorBgHover: 'blue2', ribbonColor: 'blue' }
};

export const findNodeById = (node: GraphNodeData, id: string): GraphNodeData | null => {
  if (node.data?.id === id) return node;
  if (!node.children) return null;
  for (let child of node.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return null;
};

export const findSelectValues = (obj: any, key: string, parentKey?: string): any => {
  if (key in obj) {
    return { ...obj[key], dimension: parentKey };
  }

  for (const [k, value] of Object.entries(obj)) {
    if (typeof value === 'object' && value !== null) {
      const result = findSelectValues(value, key, k);
      if (result) {
        return result;
      }
    }
  }

  return undefined;
};

export const removeNodeById = (node: GraphNodeData, id: string): GraphNodeData => {
  node.children = node.children?.filter((child: GraphNodeData) => child.data?.id !== id);

  if (node.children && node.children.length > 0) {
    node.children.forEach((child) => {
      removeNodeById(child, id);
    });
  }

  return node;
};

const getAllPaths = (treeData: GraphNodeData, locationObj: any, dimensionType: string): any[] => {
  const paths: any[] = [];

  const findPaths = (obj: any, currentPath: any = {}) => {
    forOwn(obj, (currentLocation, nodeId) => {
      if (currentLocation.type) {
        if (currentLocation.value) {
          const foundNode = findNodeById(treeData, nodeId);
          const newPath = { ...currentPath, [currentLocation.type]: currentLocation.value, type: dimensionType };

          if (currentLocation.subLocation) {
            findPaths(currentLocation.subLocation, newPath);
          } else {
            paths.push({ ...foundNode?.data.location, ...newPath });
          }
        }
      } else {
        const foundNode = findNodeById(treeData, nodeId);
        const newPath = { ...currentPath, custom: currentLocation.value, type: dimensionType };
        paths.push({ ...foundNode?.data.location, ...newPath });
      }
    });
  };

  findPaths(locationObj);
  return paths;
};

export const mapLocationsFromForm = (values: any, treeData: GraphNodeData): IMDLocation[] => {
  const allPaths = flatMap(values.location, (d) => {
    // return getAllPaths(treeData, d.locations, d.dimensionType);
    return map(d.locations, (location, nodeId) => {
      const foundNode = findNodeById(treeData, nodeId);
      return {
        tempId: foundNode?.data.location?.id ? undefined : nodeId + '-temp',
        ...foundNode?.data.location,
        ...location,
        type: d.dimensionType,
        custom: location.custom || location.value
      } as IMDLocation;
    });
  });
  // console.log({ allPaths });
  return allPaths;
};

export const getTimeLocationAssocFromTree = (treeData: GraphNodeData, values: any) => {
  const tlAssocs: IMDTimeLocationAssociation[] = [];
  each(treeData.children, (root) => {
    if (root.data.dimensionName == 'timePeriod') {
      each(root.children, (select) => {
        const foundSelectValue = findSelectValues(values, select.data.id);
        if (foundSelectValue) {
          each(select.children, (timeDimension) => {
            const foundDimensionValues = find(foundSelectValue.dimensions, (data, id) => id == timeDimension.data.id);
            const locations = map(timeDimension.children, (locationNode) => ({ ...locationNode.data.location }));
            tlAssocs.push({
              id: null,
              ...timeDimension.data.timeLocationAssociation,
              name: foundDimensionValues.name,
              timeandlocation: {
                locationDimensions: locations,
                timePeriodDimension: {
                  id: null,
                  ...timeDimension.data.timePeriodDimension,
                  ...foundDimensionValues,
                  type: foundSelectValue.dimensionType,
                  startDate: new Date(foundDimensionValues.startDate).getTime(),
                  endDate: new Date(foundDimensionValues.endDate).getTime()
                }
              }
            });
          });
        }
      });
    }
  });

  return tlAssocs;
};

export const generateSelectDimensionNode = (params: {
  id?: string;
  selectionMap: any;
  children?: GraphNodeData[];
  dimensionName: 'timePeriod' | 'location';
  onAdd?: (id: string, dimensionName: 'timePeriod' | 'location') => any;
  onDelete?: (id: string) => any;
}) => {
  const nodeId = params.id || `select-${Math.random()}`;
  return {
    name: `Select ${startCase(params.dimensionName)} Type`,
    attributes: { entity: 'multiDimension', level: 3, ...mapNodeColor['select'] },
    disableHover: true,
    content: (
      <SelectDimensionFieldsRenderer
        id={nodeId}
        selectionMap={params.selectionMap}
        onAdd={params.onAdd ? () => params.onAdd?.(nodeId, params.dimensionName) : undefined}
        dimensionName={params.dimensionName}
        onDelete={() => params.onDelete?.(nodeId)}
      />
    ),
    children: params.children,
    data: { id: nodeId }
  };
};

export const getLocationName = (location: IMDLocation) => {
  // custom value is there for discrete type location
  if (location?.custom) {
    return location.custom;
  }
  return [location?.country, location?.state, location?.city].filter((item) => !!item).join(' - ');
};

const generateUniqueId = () => `dimension-${Math.random()}`;

const convertHierarchyLocationsTreeData = (
  locations: IMDLocation[],
  selectNodeId: string,
  selectionMap: any,
  onDeleteNode: (id: string) => any,
  onDimensionAction: (dimension: string, dimensionId: string) => any
) => {
  const treeMap: any = {};

  locations.forEach((location) => {
    const { country, state, city } = location;
    let parentIds: string[] = [selectNodeId]; // Initialize parentIds with selectNodeId

    if (country) {
      if (!treeMap[country]) {
        const countryId = generateUniqueId();
        treeMap[country] = {
          type: 'country',
          value: country,
          children: {},
          data: { id: countryId, parentIds: [...parentIds] }
        };
      }

      const countryNode = treeMap[country];
      parentIds = [...parentIds, countryNode.data.id]; // Update parentIds with country ID

      if (state) {
        if (!countryNode.children[state]) {
          const stateId = generateUniqueId();
          countryNode.children[state] = {
            type: 'state',
            value: state,
            children: {},
            data: { id: stateId, parentIds: [...parentIds] }
          };
        }

        const stateNode = countryNode.children[state];
        parentIds = [...parentIds, stateNode.data.id]; // Update parentIds with state ID

        if (city) {
          const cityId = generateUniqueId();
          stateNode.children[city] = {
            type: 'city',
            value: city,
            data: { location, id: cityId, parentIds: [...parentIds] } // cityNode parentIds include country and state IDs
          };
        } else {
          stateNode.data.location = location; // stateNode parentIds include country ID
        }
      } else if (city) {
        const cityId = generateUniqueId();
        countryNode.children[city] = {
          type: 'city',
          value: city,
          data: { location, id: cityId, parentIds: [...parentIds] } // cityNode parentIds include country ID
        };
      } else {
        countryNode.data.location = location; // countryNode parentIds only include selectNodeId
      }
    } else if (state) {
      if (!treeMap[state]) {
        const stateId = generateUniqueId();
        treeMap[state] = {
          type: 'state',
          value: state,
          children: {},
          data: { id: stateId, parentIds: [...parentIds] }
        };
      }

      const stateNode = treeMap[state];
      parentIds = [...parentIds, stateNode.data.id]; // Update parentIds with state ID

      if (city) {
        const cityId = generateUniqueId();
        stateNode.children[city] = {
          type: 'city',
          value: city,
          data: { location, id: cityId, parentIds: [...parentIds] } // cityNode parentIds include state ID
        };
      } else {
        stateNode.data.location = location; // stateNode parentIds only include selectNodeId
      }
    } else if (city) {
      const cityId = generateUniqueId();
      treeMap[city] = {
        type: 'city',
        value: city,
        data: { location, id: cityId, parentIds: [...parentIds] } // cityNode parentIds only include selectNodeId
      };
    }
  });

  const convertToTreeDataFormat = (node: any) => {
    const children: GraphNodeData[] = Object.entries(node.children || {}).map(([, childNode]) => {
      return convertToTreeDataFormat(childNode);
    });

    return {
      name: 'Location',
      children,
      disableHover: true,
      data: node.data,
      attributes: { entity: 'location', level: 3, ...mapNodeColor['location'] },
      content: (
        <DimensionFieldsRenderer
          id={node.data.id}
          parentIds={node.data.parentIds}
          dimension={'location'}
          type={'hierarchy'}
          selectionMap={selectionMap}
          onAction={() => onDimensionAction('location', node.data.id)}
          onDelete={() => onDeleteNode(node.data.id)}
        />
      )
    } as GraphNodeData;
  };

  // Generate form values from treeMap
  const buildFormValue = (node: any): any => {
    const subLocation = Object.keys(node.children || {}).reduce((acc: any, key) => {
      acc[node.children[key].data.id] = {
        type: node.children[key].type,
        value: node.children[key].value,
        ...(Object.keys(node.children[key].children || {}).length > 0 && {
          subLocation: buildFormValue(node.children[key])
        })
      };
      return acc;
    }, {});

    return subLocation;
  };

  const formValues = {
    [selectNodeId]: {
      dimensionType: 'hierarchy',
      locations: Object.keys(treeMap).reduce((acc: any, key) => {
        acc[treeMap[key].data.id] = {
          type: treeMap[key].type,
          value: treeMap[key].value,
          subLocation: buildFormValue(treeMap[key])
        };
        return acc;
      }, {})
    }
  };

  const treeDataArray = Object.values(treeMap).map((node) => convertToTreeDataFormat(node));

  return { treeData: treeDataArray, formValues };
};

export const getTreeDataAndFormValuesFromTimeLocationAssociations = (
  tlAssociations: IMDTimeLocationAssociation[],
  selectionMap: any,
  onAddNodes: (params: { parentId?: string; nodes: GraphNodeData[] }) => any,
  onAddDimension: (id: string, dimensionName: 'timePeriod' | 'location') => any,
  onDeleteNode: (id: string) => any,
  onDimensionAction: (dimension: string, dimensionId: string) => any,
  onClone: (id: string) => any
) => {
  const treeData: GraphNodeData = {
    name: 'Dimensions',
    attributes: { level: 1, entity: 'multiDimension' },
    children: ['timePeriod', 'location'].map((name) => ({
      name: `${startCase(name)}`,
      attributes: { entity: name, level: 2, ...mapNodeColor[name] },
      disableHover: true,
      content: (
        <div className="absolute -bottom-10 right-0 gap-2">
          <Tooltip color="black" title="Add Dimension">
            <Button
              shape="circle"
              type="text"
              icon={
                <PlusCircleOutlined
                  style={{ fontSize: 22 }}
                  onClick={() =>
                    onAddNodes({
                      parentId: `${name}-root`,
                      nodes: [
                        generateSelectDimensionNode({
                          selectionMap,
                          onAdd: onAddDimension,
                          onDelete: onDeleteNode,
                          dimensionName: name as 'location' | 'timePeriod'
                        })
                      ]
                    })
                  }
                />
              }
            />
          </Tooltip>
        </div>
      ),
      data: { id: `${name}-root`, dimensionName: name },
      children: []
    }))
  };
  let formValues: any = { timePeriod: {}, location: {} };

  if (!isEmpty(tlAssociations)) {
    const allLocationDimensions: IMDLocation[] = [];
    const allTimeDimensionNodes: Record<string, GraphNodeData[]> = {};
    const timeSelectTypeStandardNodeId = `select-${Math.random()}`;
    const timeSelectTypeManualNodeId = `select-${Math.random()}`;
    const sortedtlAssociatons = tlAssociations.sort((a, b) => {
      if (a.timeandlocation?.timePeriodDimension && b.timeandlocation?.timePeriodDimension) {
        const startDateA = dayjs(a.timeandlocation?.timePeriodDimension?.startDate);
        const startDateB = dayjs(b.timeandlocation?.timePeriodDimension?.startDate);

        // First, compare by startDate
        if (startDateA.isBefore(startDateB)) return -1;
        if (startDateA.isAfter(startDateB)) return 1;

        // If startDate is the same, compare by endDate
        const endDateA = dayjs(a.timeandlocation?.timePeriodDimension?.endDate);
        const endDateB = dayjs(b.timeandlocation?.timePeriodDimension?.endDate);

        if (endDateA.isBefore(endDateB)) return -1;
        if (endDateA.isAfter(endDateB)) return 1;
      }

      return 0;
    });

    // console.log({ tlAssociations, sortedtlAssociatons });

    for (const tlAssc of sortedtlAssociatons) {
      if (tlAssc.timeandlocation) {
        const { timePeriodDimension, locationDimensions } = tlAssc.timeandlocation;
        if (!timePeriodDimension) continue;
        const timeSelectNodeId =
          timePeriodDimension?.type == 'standard' ? timeSelectTypeStandardNodeId : timeSelectTypeManualNodeId;

        if (isArray(locationDimensions)) {
          each(locationDimensions, (location) => {
            if (location) {
              allLocationDimensions.push(location);
            }
          });
        }

        // add time dimension nodes
        const dimensionNodeId = `dimension-${timePeriodDimension?.id || tlAssc.tempId}`;
        allTimeDimensionNodes[timePeriodDimension?.type] = [
          ...(allTimeDimensionNodes[timePeriodDimension?.type] || []),
          {
            name: 'Time Period',
            disableHover: true,
            attributes: { entity: 'time', level: 3, ...mapNodeColor['timePeriod'] },
            data: {
              parentIds: [timeSelectNodeId],
              id: dimensionNodeId,
              timePeriodDimension,
              timeLocationAssociation: tlAssc
            },
            content: (
              <DimensionFieldsRenderer
                id={dimensionNodeId}
                parentIds={[timeSelectNodeId]}
                dimension={'timePeriod'}
                type={timePeriodDimension?.type || 'standard'}
                selectionMap={selectionMap}
                onAction={() => onDimensionAction('timePeriod', dimensionNodeId)}
                onDelete={() => onDeleteNode(dimensionNodeId)}
                onClone={() => onClone(dimensionNodeId)}
              />
            ),
            children: map(locationDimensions, (location) => {
              const nodeId = `link-location-${Math.random()}`;
              return {
                name: 'Location',
                disableHover: true,
                attributes: { entity: 'location', level: 3, ...mapNodeColor['location'] },
                content: <LinkLocationNode location={location} onDelete={() => onDeleteNode(nodeId)} />,
                data: { parentIds: [timePeriodDimension?.id], id: nodeId, location }
              };
            })
          }
        ];
        formValues = {
          ...formValues,
          timePeriod: {
            ...formValues.timePeriod,
            [timeSelectNodeId]: {
              dimensionType: timePeriodDimension?.type || 'standard',
              dimensions: {
                ...formValues.timePeriod[timeSelectNodeId]?.dimensions,
                [dimensionNodeId]: {
                  ...timePeriodDimension,
                  type: timePeriodDimension?.type || 'standard',
                  startDate: dayjs(timePeriodDimension?.startDate),
                  endDate: dayjs(timePeriodDimension?.endDate)
                }
              }
            }
          }
        };
      }
    }

    // location nodes
    const uniqLocations = uniqBy(allLocationDimensions, (item) => `${item.id}-${item.tempId}`).reduce((acc, item) => {
      if (some(acc, (current) => getLocationName(current) === getLocationName(item))) return [...acc];
      else return [...acc, item];
    }, [] as IMDLocation[]);
    const hierarchyLocations = uniqLocations.filter((l) => l?.type == 'hierarchy');
    const discreteLocations = uniqLocations.filter((l) => l?.type == 'discrete');

    const locationHierarchySelectNodeId = `select-${Math.random()}`;
    const locationDiscreteSelectNodeId = `select-${Math.random()}`;
    // const { treeData: locationTreeData, formValues: locationFormValue } = convertHierarchyLocationsTreeData(
    //   hierarchyLocations,
    //   locationHierarchySelectNodeId,
    //   selectionMap,
    //   onDeleteNode,
    //   onDimensionAction
    // );

    const locationTreeData: GraphNodeData[] = [];
    let hLocationFormValue: any = {};
    each(hierarchyLocations, (hLocation) => {
      const nodeId = hLocation.id || `dimension-${Math.random()}`;
      locationTreeData.push({
        name: 'Location',
        disableHover: true,
        data: { id: nodeId, location: hLocation, parentIds: [locationHierarchySelectNodeId] },
        attributes: { entity: 'location', level: 3, ...mapNodeColor['location'] },
        content: (
          <DimensionFieldsRenderer
            id={nodeId}
            parentIds={[locationHierarchySelectNodeId]}
            dimension={'location'}
            type={'hierarchy'}
            selectionMap={selectionMap}
            onAction={() => onDimensionAction('location', nodeId)}
            onDelete={() => onDeleteNode(nodeId)}
          />
        )
      });
      hLocationFormValue = { ...hLocationFormValue, [nodeId]: { ...hLocation } };
    });

    treeData.children = treeData.children?.map((rootDimension: GraphNodeData) => {
      if (rootDimension.data.dimensionName == 'timePeriod') {
        const timePeriodChildren: GraphNodeData[] = [];
        each(allTimeDimensionNodes, (nodes, type) => {
          timePeriodChildren.push(
            generateSelectDimensionNode({
              id: type == 'standard' ? timeSelectTypeStandardNodeId : timeSelectTypeManualNodeId,
              selectionMap,
              dimensionName: 'timePeriod',
              onAdd: onAddDimension,
              // onDelete: onDeleteNode,
              children: nodes
            })
          );
        });

        return { ...rootDimension, children: timePeriodChildren };
      } else {
        return {
          ...rootDimension,
          children: [
            ...(!isEmpty(locationTreeData)
              ? [
                  generateSelectDimensionNode({
                    id: locationHierarchySelectNodeId,
                    selectionMap,
                    dimensionName: 'location',
                    onAdd: onAddDimension,
                    // onDelete: onDeleteNode,
                    children: locationTreeData
                  })
                ]
              : []),
            ...(!isEmpty(discreteLocations)
              ? [
                  generateSelectDimensionNode({
                    id: locationDiscreteSelectNodeId,
                    selectionMap,
                    dimensionName: 'location',
                    onAdd: onAddDimension,
                    // onDelete: onDeleteNode,
                    children: discreteLocations.map((location) => {
                      const dimensionId = location.id as string;
                      const parentIds = [locationDiscreteSelectNodeId];
                      return {
                        name: 'Location',
                        disableHover: true,
                        data: { id: location.id, parentIds, location },
                        attributes: { entity: 'location', level: 3, ...mapNodeColor['location'] },
                        content: (
                          <DimensionFieldsRenderer
                            id={dimensionId}
                            parentIds={parentIds}
                            dimension={'location'}
                            type={'discrete'}
                            selectionMap={selectionMap}
                            onAction={() => onDimensionAction('location', dimensionId)}
                            onDelete={() => onDeleteNode(dimensionId)}
                          />
                        )
                      };
                    })
                  })
                ]
              : [])
          ]
        };
      }
    });

    const discreteLocationsValue: any = {};
    discreteLocations.forEach((location) => {
      discreteLocationsValue[location.id as string] = { ...location, value: location.custom };
    });
    formValues = {
      ...formValues,
      location: {
        [locationHierarchySelectNodeId]: { dimensionType: 'hierarchy', locations: hLocationFormValue },
        [locationDiscreteSelectNodeId]: {
          dimensionType: 'discrete',
          locations: discreteLocationsValue
        }
      }
    };
  }

  // console.log({ treeData, formValues });
  return { treeData, formValues };
};

export const calculateEndDate = (startDate: dayjs.Dayjs, period: string) => {
  switch (period) {
    case 'monthly':
      return startDate.add(1, 'month').subtract(1, 'day');
    case 'yearly':
      return startDate.add(1, 'year').subtract(1, 'day');
    case 'quarterly':
      return startDate.add(3, 'month').subtract(1, 'day');
    default:
      return startDate;
  }
};

export const mapTableRowData = (timeLocationAssocs: IMDTimeLocationAssociation[]) => {
  const tableData: IMultiDimension[] = [];
  // const timeLocationAssocsSorted = timeLocationAssocs?.sort((a: any, b: any) => a.name - b.name);
  each(timeLocationAssocs, (item) => {
    if (item) {
      const { locationDimensions, timePeriodDimension } = item.timeandlocation;
      tableData.push({
        timePeriod: item.name,
        startDate: timePeriodDimension?.startDate,
        endDate: timePeriodDimension?.endDate,
        timePeriodType: timePeriodDimension?.type || 'standard',
        locations: locationDimensions
      });
    }
  });

  return tableData;
};

export const getTimeLocationAssocFromTableForm = (prevAssociations: IMDTimeLocationAssociation[], formValues: any) => {
  const assocs: IMDTimeLocationAssociation[] = [];
  each(formValues, (data, tlId) => {
    const { timePeriodType, startDate, endDate } = data;
    const prev = find(prevAssociations, (a) => a.id == tlId || a.tempId == tlId);

    if (prev)
      assocs.push({
        ...prev,
        timeandlocation: {
          ...prev.timeandlocation,
          timePeriodDimension: {
            ...prev.timeandlocation?.timePeriodDimension,
            type: timePeriodType,
            startDate: new Date(startDate).getTime(),
            endDate: new Date(endDate).getTime(),
            id: prev.timeandlocation?.timePeriodDimension.id ?? null,
            name: prev.timeandlocation?.timePeriodDimension.name,
            frequency: prev.timeandlocation?.timePeriodDimension.frequency
          },
          locationDimensions: data.locations
        }
      });
  });

  return assocs;
};
