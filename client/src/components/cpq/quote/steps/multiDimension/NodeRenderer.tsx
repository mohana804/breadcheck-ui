import React, { useState } from 'react';

import { CopyOutlined, DeleteOutlined, LinkOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Col, Flex, Row, Tag, theme, Tooltip } from 'antd';
import { flatMap, flatMapDeep, map, uniqBy } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { SelectionNames } from '@/constants/selection';
import { IMDLocation } from '@/types/cpq/multiDimension';
import regionData from '@/utils/region_data.json';

import { getLocationName } from './helper';
import {
  getLocationDiscreteFields,
  getLocationHierarchyFields,
  getSelectDimensionFields,
  getStandardTimePeriodFields
} from './metadata';

export const SelectDimensionFieldsRenderer: React.FC<{
  id: string;
  selectionMap: any;
  onAdd?: () => any;
  dimensionName: 'timePeriod' | 'location';
  onDelete: () => any;
}> = ({ id, selectionMap, dimensionName, onAdd, onDelete }) => {
  // const { bagData } = useCatalog();

  // Disable Adding Time Dimensions when bag already has products
  // const disableAddTimeDimension = !isEmpty(bagData?.tlLineItems) && dimensionName == 'timePeriod';

  return (
    <>
      <div>
        <FormItemsRenderer
          rowGutter={8}
          fields={getSelectDimensionFields({
            id,
            selectionMap,
            dimensionName,
            dimensionTypeOptions:
              dimensionName == 'location'
                ? [
                    { selectValue: 'hierarchy', displayName: 'Hierarchy' },
                    { selectValue: 'discrete', displayName: 'Discrete' }
                  ]
                : selectionMap?.[SelectionNames.Cpq.Quote.quote_dimension_type]
          })}
        />
      </div>
      <Flex className="absolute -bottom-10 right-0 gap-2">
        {onAdd && (
          <Tooltip color="black" title="Add Dimension">
            <Button shape="circle" type="text" icon={<PlusCircleOutlined style={{ fontSize: 22 }} />} onClick={onAdd} />
          </Tooltip>
        )}
        <Tooltip color="black" title="Delete">
          <Button shape="circle" type="text" icon={<DeleteOutlined style={{ fontSize: 22 }} />} onClick={onDelete} />
        </Tooltip>
      </Flex>
    </>
  );
};

export const regionDataMap: Record<string, { selectValue: string; displayName: string }[]> = {
  country: uniqBy(
    map(regionData, (states, country) => ({ selectValue: country, displayName: country })),
    'selectValue'
  ),
  state: uniqBy(
    flatMap(regionData, (states) => map(states, (cities, state) => ({ selectValue: state, displayName: state }))),
    'selectValue'
  ),
  city: uniqBy(
    flatMapDeep(regionData, (states) =>
      map(states, (cities: string[]) => map(cities, (city) => ({ selectValue: city, displayName: city })))
    ),
    'selectValue'
  )
};

export const DimensionFieldsRenderer: React.FC<{
  id: string;
  parentIds: string[];
  dimension: string;
  type: string;
  selectionMap: any;
  onAction?: () => any;
  onDelete: () => any;
  onClone?: () => any;
}> = ({ id, parentIds, type, dimension, selectionMap, onAction, onDelete, onClone }) => {
  // const [locationNames, setLocationNames] = useState<{ selectValue: string; displayName: string }[]>([]);
  const [openPicklistDropdown, setOpenPicklistDropdown] = useState<Record<string, boolean>>({
    frequency: false,
    city: false,
    state: false,
    country: false
  });

  // const onLocationTypeChange = (value: string) => {
  //   setLocationNames(regionDataMap[value]);
  // };

  const getFields = () => {
    if (dimension == 'timePeriod') {
      return type == 'standard' ? getStandardTimePeriodFields(id, parentIds[0], selectionMap) : [];
    }
    if (dimension == 'location') {
      return type == 'hierarchy'
        ? getLocationHierarchyFields({
            parentIds: [...parentIds, id],
            cityOptions: regionDataMap['city'],
            stateOptions: regionDataMap['state'],
            countryOptions: regionDataMap['country']
            // typeOptions: map(['country', 'state', 'city'], (t) => ({ selectValue: t, displayName: startCase(t) }))
            // nameOptions: locationNames,
            // onLocationTypeChange
          })
        : getLocationDiscreteFields({
            parentIds: [...parentIds, id]
          });
    }
    return [];
  };

  const handleShowDropdown = (name: string, open: boolean) => {
    setOpenPicklistDropdown((prev) => ({ ...prev, [name]: open }));
  };

  return (
    <>
      <div>
        {/* {dimension == 'location' && <FormItemsRenderer rowGutter={8} fields={getFields()} />} */}
        {/* {dimension == 'timePeriod' && ( */}
        <Row gutter={[12, 12]} align="top">
          {getFields().map((field) => (
            <Col key={field.label} span={field.span}>
              <GenericFormItem
                field={{ ...field }}
                select={{
                  open: openPicklistDropdown[(field.name as string[]).slice(-1)[0]],
                  onBlur: () => handleShowDropdown((field.name as string[]).slice(-1)[0], false),
                  onFocus: () => handleShowDropdown((field.name as string[]).slice(-1)[0], true)
                }}
              />
            </Col>
          ))}
        </Row>
        {/* )} */}
      </div>
      <Flex className="absolute -top-10 right-0 gap-2">
        {onClone && (
          <Button shape="circle" type="text" icon={<CopyOutlined style={{ fontSize: 22 }} />} onClick={onClone} />
        )}
        {/* {onAction && type !== 'discrete' && ( */}
        {onAction && type !== 'discrete' && dimension == 'timePeriod' && (
          <Button
            shape="circle"
            type="text"
            icon={
              dimension == 'timePeriod' ? (
                <LinkOutlined style={{ fontSize: 22 }} />
              ) : (
                <PlusCircleOutlined style={{ fontSize: 22 }} />
              )
            }
            onClick={onAction}
          />
        )}
        <Button shape="circle" type="text" icon={<DeleteOutlined style={{ fontSize: 22 }} />} onClick={onDelete} />
      </Flex>
    </>
  );
};

export const LinkLocationNode: React.FC<{ location: IMDLocation; onDelete: () => any }> = ({ location, onDelete }) => {
  const { token } = theme.useToken();
  return (
    <>
      <Flex justify="center">
        <Tag>
          <span style={{ color: token.cyan6 }}>{location?.type}</span>: {getLocationName(location)}
        </Tag>
      </Flex>
      <Flex className="absolute -bottom-10 right-0 gap-2">
        <Tooltip color="black" title="Delete">
          <Button shape="circle" type="text" icon={<DeleteOutlined style={{ fontSize: 22 }} />} onClick={onDelete} />
        </Tooltip>
      </Flex>
    </>
  );
};
