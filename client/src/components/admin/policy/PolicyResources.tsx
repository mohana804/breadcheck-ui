'use client';
import React, { useEffect, useState } from 'react';

import { CloseOutlined, DeleteOutlined, PlusCircleOutlined, RightOutlined } from '@ant-design/icons';
import { Button, Col, Collapse, Flex, Form, Row, Space, Tag } from 'antd';
import dayjs from 'dayjs';
import { each, filter, isEmpty, keys, map } from 'lodash';
import styled from 'styled-components';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { getPolicyConditionFields, getPolicyFields } from '@/components/common/metadata/admin/policy';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import {
  useGetAllCrmObjectsQuery,
  useGetAllMetabenchObjectsQuery,
  useGetAllRbacObjectsQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { selection_policy_rsrc_cond, selection_policy_rsrc_regions } from '@/types/admin/policy';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { groupMetadataFields } from '@/utils/form';

const StyledCollapse = styled(Collapse)`
  margin-bottom: 16px;
`;

const defaultCondition = {
  condition: ''
};

const defaultResource = {
  action: '',
  conditions: [defaultCondition],
  description: '',
  effect: '',
  resourceType: '',
  resourceName: ''
};

type Props = {
  editedData: any;
  policyForm: any;
};

const PolicyResources: React.FC<Props> = ({ ...props }) => {
  const { editedData, policyForm } = props;
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [stepNames, setStepNames] = useState<any>({});
  const [counter, setCounter] = useState(0);
  const [conditionOptions, setConditionOptions] = useState<any>([]);
  const [dynamicFields, setDynamicFields] = useState<any>({});
  const [topMenuItems, setTopMenuItems] = useState<any>([]);
  const [leftMenuItems, setLeftMenuItems] = useState<any>([]);

  const { data: allAccountsData } = useGetAllCrmObjectsQuery({
    type: crm_types.accounts,
    page: 0,
    size: 100
  });
  const topMenuQuery = useGetAllRbacObjectsQuery({ pathName: 'menuitems?level=TOP' });
  const leftMenuQuery = useGetAllRbacObjectsQuery({ pathName: 'menuitems?level=LEFT' });

  const allEntityDefsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.entity_definition_all });

  useEffect(() => {
    if (selectOptionsQuery?.isSuccess && !isEmpty(selectOptionsQuery?.data)) {
      setConditionOptions(selectOptionsQuery?.data[SelectionNames.Rbac.Policy.condition] || []);
    }
  }, [selectOptionsQuery]);

  useEffect(() => {
    if (topMenuQuery?.isSuccess && !isEmpty(topMenuQuery?.data)) {
      setTopMenuItems(
        map(topMenuQuery?.data, (item) => ({
          label: item.value,
          value: item.code
        }))
      );
    }
  }, [topMenuQuery]);

  useEffect(() => {
    if (leftMenuQuery?.isSuccess && !isEmpty(leftMenuQuery?.data)) {
      setLeftMenuItems(
        map(leftMenuQuery?.data, (item) => ({
          label: item.value,
          value: item.code
        }))
      );
    }
  }, [leftMenuQuery]);

  useEffect(() => {
    policyForm.setFieldsValue({
      isActive: true,
      resources: [defaultResource]
    });
    if (editedData) {
      const rsrcFlds: Array<any> = [];
      if (!isEmpty(editedData?.associatedResource)) {
        each(editedData.associatedResource, (e) => {
          const condKeys = keys(e?.conditions);
          const conditions: Array<any> = [];
          each(condKeys, (eachKey) => {
            if (eachKey !== 'accountName') {
              if (eachKey !== 'endTime' && eachKey !== 'startTime' && eachKey !== 'time') {
                conditions.push({ condition: eachKey, value: e?.conditions[eachKey] });
              }
              if (eachKey === 'endTime') {
                const timeArray = [
                  dayjs(e?.conditions['startTime'], 'HH:mm'),
                  dayjs(e?.conditions['endTime'], 'HH:mm')
                ];
                conditions.push({ condition: 'time', value: timeArray });
              }
            }
          });

          // Create resource object and preserve any hierarchical menu values
          const resourceObj = {
            ...e,
            conditions,
            // Preserve hierarchical menu values if they exist
            topMenu: e.topMenu || e.top_menu || undefined,
            leftMenu: e.leftMenu || e.left_menu || undefined,
            subMenu: e.subMenu || e.sub_menu || undefined,
            menuItem: e.menuItem || e.menu_item || undefined
          };

          rsrcFlds.push(resourceObj);
        });
      }
      policyForm.setFieldsValue({ ...editedData, resources: rsrcFlds });
      const resources = policyForm.getFieldValue('resources');
      updateNames(resources);

      // Initialize dynamic fields for edit mode with a slight delay to ensure form values are set
      setTimeout(() => {
        resources.forEach((resource: any, index: number) => {
          if (resource.resourceName) {
            setDynamicFields((prev: any) => ({
              ...prev,
              [index]: getDynamicFieldsForResource(resource.resourceName, resource.resourceType, index)
            }));
          }
        });
      }, 100);
    }
  }, [editedData, policyForm, topMenuQuery?.data]);

  const updateNames = (resources: Array<any>) => {
    const stepNames: any = {};
    (resources || []).forEach((item, index) => {
      stepNames[index] = item?.resourceName;
    });
    setStepNames(stepNames);
  };

  // Get submenu options for any parent from topMenuQuery data
  const getSubMenuOptions = (parentCode: string) => {
    if (!topMenuQuery?.data) return [{ label: 'All', value: 'ALL' }];

    const parentItem = filter(topMenuQuery.data, (item) => item.code === parentCode)[0];
    if (parentItem && parentItem.children) {
      return [
        { label: 'All', value: 'ALL' },
        ...map(parentItem.children, (child) => ({
          label: child.value,
          value: child.code
        }))
      ];
    }
    return [{ label: 'All', value: 'ALL' }];
  };

  // Get menu items for a specific submenu
  const getMenuItemsForSubMenu = (parentCode: string, subMenuCode: string) => {
    if (!topMenuQuery?.data) return [{ label: 'All', value: 'ALL' }];

    const parentItem = filter(topMenuQuery.data, (item) => item.code === parentCode)[0];
    if (parentItem && parentItem.children) {
      const subMenuItem = filter(parentItem.children, (child) => child.code === subMenuCode)[0];
      if (subMenuItem && subMenuItem.children) {
        return [
          { label: 'All', value: 'ALL' },
          ...map(subMenuItem.children, (menuItem) => ({
            label: menuItem.value,
            value: menuItem.code
          }))
        ];
      }
    }
    return [{ label: 'All', value: 'ALL' }];
  };

  // Check if a submenu has menu items
  const hasMenuItems = (parentCode: string, subMenuCode: string) => {
    if (!topMenuQuery?.data) return false;

    // Always show menu items dropdown if "All" is selected
    if (subMenuCode === 'ALL') return true;

    const parentItem = filter(topMenuQuery.data, (item) => item.code === parentCode)[0];
    if (parentItem && parentItem.children) {
      const subMenuItem = filter(parentItem.children, (child) => child.code === subMenuCode)[0];
      return subMenuItem && subMenuItem.children && subMenuItem.children.length > 0;
    }
    return false;
  };

  // Define dynamic fields based on resource name selection
  const getDynamicFieldsForResource = (
    resourceName: string,
    resourceType: string,
    resourceIndex: number
  ): IMetadata[] => {
    console.log('getDynamicFieldsForResource:', { resourceName, resourceType, resourceIndex });

    const resources = policyForm.getFieldValue('resources') || [];
    const currentResource = resources[resourceIndex];

    console.log('Current resource:', currentResource);

    const baseFields: IMetadata[] = [];

    // Add menu dropdown based on resource name
    if (resourceName === 'TOP') {
      baseFields.push({
        name: 'topMenu',
        label: 'Menu',
        type: FieldDataTypes.picklist,
        span: 12,
        isEditable: true,
        isViewable: true,
        options: [{ label: 'All', value: 'ALL' }, ...topMenuItems],
        children: [],
        field: 'topMenu'
      } as IMetadata);

      // If SETUP is selected or if we have a topMenu value in edit mode, add submenu dropdown
      if (currentResource?.topMenu === 'SETUP' || (editedData && currentResource?.topMenu)) {
        const subMenuOptions =
          currentResource?.topMenu === 'SETUP' ? getSubMenuOptions('SETUP') : [{ label: 'All', value: 'ALL' }]; // Default for edit mode

        baseFields.push({
          name: 'subMenu',
          isViewable: true,
          label: 'Sub Menu',
          type: FieldDataTypes.picklist,
          span: 12,
          isEditable: true,
          options: subMenuOptions,
          children: [],
          field: 'subMenu'
        } as IMetadata);

        // If a submenu is selected and it has menu items, add menu items dropdown
        if (currentResource?.subMenu && (hasMenuItems('SETUP', currentResource.subMenu) || editedData)) {
          const menuItemOptions =
            currentResource.subMenu === 'ALL'
              ? [{ label: 'All', value: 'ALL' }]
              : currentResource?.topMenu === 'SETUP'
                ? getMenuItemsForSubMenu('SETUP', currentResource.subMenu)
                : [{ label: 'All', value: 'ALL' }]; // Default for edit mode

          baseFields.push({
            name: 'menuItem',
            isViewable: true,
            label: 'Menu Item',
            type: FieldDataTypes.picklist,
            span: 12,
            isEditable: true,
            options: menuItemOptions,
            children: [],
            field: 'menuItem'
          } as IMetadata);
        }
      }
    }

    if (resourceName === 'LEFT') {
      console.log('Creating LEFT menu field with leftMenuItems:', leftMenuItems);
      baseFields.push({
        name: 'topMenu',
        label: 'Left Menu',
        isViewable: true,
        type: FieldDataTypes.picklist,
        span: 12,
        isEditable: true,
        options: [{ label: 'All', value: 'ALL' }, ...leftMenuItems],
        children: [],
        field: 'topMenu'
      } as IMetadata);
    }

    console.log('Generated baseFields:', baseFields);
    return baseFields;
  };

  // eslint-disable-next-line
  const genExtra = (remove: (i: number | number[]) => any, itemIndex: number) => (
    <CloseOutlined
      onClick={(event) => {
        event.stopPropagation();
        if (remove) {
          remove(itemIndex);
        }
      }}
    />
  );

  const stepFieldGroups: IMetadata[][] = groupMetadataFields(
    selectOptionsQuery.isSuccess
      ? getPolicyFields({
          allEntityDefs: filter(allEntityDefsQuery?.data, (i) => !isEmpty(i?.label) && i?.isPermissionAllowed),
          type: 'resourceForm',
          ownerOptions: [],
          selectOptions: selectOptionsQuery?.data
        }).filter((field: any) => field.isEditable)
      : []
  );

  const onNameChange = (value: any, resourceIndex: number) => {
    const resources = policyForm.getFieldValue('resources');

    // Clear dependent fields when resource name changes
    if (resources[resourceIndex]) {
      resources[resourceIndex].topMenu = undefined;
      resources[resourceIndex].leftMenu = undefined;
      resources[resourceIndex].subMenu = undefined;
      resources[resourceIndex].menuItem = undefined;
    }

    policyForm.setFieldsValue({ resources });
    updateNames(resources);

    // Update dynamic fields state
    const resourceType = resources[resourceIndex]?.resourceType;
    const selectedResourceName = resources[resourceIndex]?.resourceName;

    setDynamicFields((prev: any) => ({
      ...prev,
      [resourceIndex]: getDynamicFieldsForResource(selectedResourceName, resourceType, resourceIndex)
    }));
  };

  const onTopMenuChange = (value: any, resourceIndex: number) => {
    const resources = policyForm.getFieldValue('resources');

    // Clear submenu and menu item when top menu changes (only if not in edit mode initialization)
    if (resources[resourceIndex] && !editedData) {
      resources[resourceIndex].subMenu = undefined;
      resources[resourceIndex].menuItem = undefined;
    }

    policyForm.setFieldsValue({ resources });

    // Update dynamic fields to show/hide submenu
    const resourceType = resources[resourceIndex]?.resourceType;
    const selectedResourceName = resources[resourceIndex]?.resourceName;

    setDynamicFields((prev: any) => ({
      ...prev,
      [resourceIndex]: getDynamicFieldsForResource(selectedResourceName, resourceType, resourceIndex)
    }));
  };

  const onSubMenuChange = (value: any, resourceIndex: number) => {
    const resources = policyForm.getFieldValue('resources');

    // Clear menu item when submenu changes (only if not in edit mode initialization)
    if (resources[resourceIndex] && !editedData) {
      resources[resourceIndex].menuItem = undefined;
    }

    policyForm.setFieldsValue({ resources });

    // Update dynamic fields to show/hide menu items
    const resourceType = resources[resourceIndex]?.resourceType;
    const selectedResourceName = resources[resourceIndex]?.resourceName;

    setDynamicFields((prev: any) => ({
      ...prev,
      [resourceIndex]: getDynamicFieldsForResource(selectedResourceName, resourceType, resourceIndex)
    }));
  };

  const onTypeChange = (index: number) => {
    console.log('onTypeChange', index);
    const resources = policyForm.getFieldValue('resources');
    resources[index].resourceName = undefined; // Reset resourceName when type changes
    resources[index].topMenu = undefined;
    resources[index].leftMenu = undefined;
    resources[index].subMenu = undefined;
    resources[index].menuItem = undefined;
    policyForm.setFieldsValue({ resources });

    // Clear dynamic fields when type changes
    setDynamicFields((prev: any) => ({
      ...prev,
      [index]: []
    }));
  };

  const getResourceNameOptions = (index: number) => {
    const resources = policyForm.getFieldValue('resources') || [];
    const resource = resources[index];
    if (resource && resource.resourceType === 'Business Object') {
      return [
        { label: 'All' },
        ...filter(allEntityDefsQuery?.data, (i) => !isEmpty(i?.label) && i?.isPermissionAllowed)
      ];
    } else if (resource.resourceType === 'Module') {
      return map(selectOptionsQuery?.data?.['rbac_resource_module'], (i) => ({ label: i.selectValue }));
    } else if (resource.resourceType === 'UI Menu') {
      return map(selectOptionsQuery?.data?.['rbac_resource_uipage'], (i) => ({ label: i.selectValue }));
    }
  };

  const handleAddStep = (add: any) => {
    add();
    const resources = policyForm.getFieldValue('resources');
    const lastIndex = resources.length - 1;
    if (lastIndex >= 0) {
      resources[lastIndex] = { ...defaultResource, conditions: [defaultCondition] };
    }
    policyForm.setFieldsValue({ resources });
  };

  const getCondType = (condIndex: any, rsrcIndex: any) => {
    const rsrcFields = policyForm.getFieldValue('resources') || [];
    const condField = rsrcFields?.[rsrcIndex]?.conditions?.[condIndex];
    return condField?.condition ? condField?.condition?.toString()?.toLowerCase() : selection_policy_rsrc_cond.none;
  };

  const onConditionChange = (condIndex: number, rsrcIndex: number) => {
    const resources = policyForm.getFieldValue('resources');
    if (resources && resources[rsrcIndex] && resources[rsrcIndex].conditions[condIndex]) {
      resources[rsrcIndex].conditions[condIndex].value = undefined;
      policyForm.setFieldsValue({ resources });
    }
    setCounter(counter + 1);
  };

  return (
    <Form.List name="resources">
      {(resources, { add, remove }) => (
        <>
          <Flex className="w-full items-center justify-between">
            <Title className="mb-2">
              <b>Resources</b>
            </Title>
            <Button type="text" icon={<PlusCircleOutlined />} onClick={() => handleAddStep(add)}>
              Add
            </Button>
          </Flex>
          {resources.map((field, indexParent) => {
            return (
              <StyledCollapse
                key={indexParent}
                expandIcon={({ isActive }) => (
                  <Space>
                    <RightOutlined rotate={isActive ? 90 : 0} />
                  </Space>
                )}
                collapsible="header"
                defaultActiveKey={['1']}
                items={[
                  {
                    key: '1',
                    label: stepNames[indexParent],
                    extra: genExtra(remove, indexParent),
                    children: (
                      <>
                        {stepFieldGroups.map((group, _index) => (
                          <Row key={_index} gutter={24} style={{ marginBottom: 12 }} align="bottom">
                            {group.map((item) =>
                              item.type === FieldDataTypes.empty ? (
                                <Col key={item.label} span={item.span} className="h-full">
                                  <Tag color="gold">{item.name}</Tag>
                                </Col>
                              ) : (
                                <Col key={item.label} span={item.span}>
                                  <GenericFormItem
                                    field={{
                                      ...item,
                                      name: [field.name, item.name as string],
                                      ...(item.name === 'resourceName' && {
                                        options: getResourceNameOptions(indexParent)
                                      })
                                    }}
                                    select={{
                                      ...(item.name === 'resourceName' && {
                                        onChange: (value: any) => onNameChange(value, indexParent)
                                      }),
                                      ...(item.name === 'resourceType' && {
                                        onChange: () => {
                                          onTypeChange(indexParent);
                                          setCounter(counter + 1);
                                        }
                                      }),
                                      mode: item.name === 'action' ? 'multiple' : undefined
                                    }}
                                  />
                                </Col>
                              )
                            )}

                            {/* Add dynamic fields right after resource name in the same row */}
                            {group.some((item) => item.name === 'resourceName') &&
                              dynamicFields[indexParent] &&
                              dynamicFields[indexParent].length > 0 && (
                                <>
                                  {dynamicFields[indexParent].map((dynamicItem: any, dynamicIndex: any) => (
                                    <Col key={`dynamic-inline-${dynamicIndex}`} span={dynamicItem.span}>
                                      <GenericFormItem
                                        field={{
                                          ...dynamicItem,
                                          name: [field.name, dynamicItem.name as string]
                                        }}
                                        select={{
                                          ...(dynamicItem.name === 'topMenu' && {
                                            onChange: (value: any) => onTopMenuChange(value, indexParent)
                                          }),
                                          ...(dynamicItem.name === 'subMenu' && {
                                            onChange: (value: any) => onSubMenuChange(value, indexParent)
                                          })
                                        }}
                                      />
                                    </Col>
                                  ))}
                                </>
                              )}
                          </Row>
                        ))}

                        {/* condition */}
                        <Form.List name={[indexParent, 'conditions']}>
                          {(conditions, { add, remove }) => (
                            <>
                              <Flex className="w-full items-center justify-between">
                                <Title className="mb-2">
                                  <b>Conditions</b>
                                </Title>
                                <Button type="text" icon={<PlusCircleOutlined />} onClick={add}>
                                  Add
                                </Button>
                              </Flex>
                              {conditions.length > 0 && (
                                <Row
                                  style={{
                                    backgroundColor: '#EFEFFF',
                                    padding: '10px',
                                    fontWeight: '700',
                                    marginBottom: '10px'
                                  }}
                                >
                                  <Col span={11}>Condition</Col>
                                  <Col span={12} style={{ marginLeft: '10px' }}>
                                    Value
                                  </Col>
                                </Row>
                              )}

                              {conditions.map((condField, condIndex) => (
                                <div key={condIndex}>
                                  <Row key={condIndex} gutter={24} style={{ marginBottom: 12 }} align="middle">
                                    <Col span={10}>
                                      <GenericFormItem
                                        field={getPolicyConditionFields(
                                          'condition',
                                          'Condition',
                                          FieldDataTypes.picklist,
                                          condIndex,
                                          conditionOptions,
                                          'selectValue',
                                          'displayName'
                                        )}
                                        select={{
                                          onChange: () => onConditionChange(condIndex, indexParent)
                                        }}
                                      />
                                    </Col>
                                    <Col span={10} offset={1}>
                                      {getCondType(condIndex, indexParent) === selection_policy_rsrc_cond.ip && (
                                        <GenericFormItem
                                          field={getPolicyConditionFields(
                                            'value',
                                            'Value',
                                            FieldDataTypes.input,
                                            condIndex
                                          )}
                                        />
                                      )}
                                      {getCondType(condIndex, indexParent) === selection_policy_rsrc_cond.account && (
                                        <GenericFormItem
                                          field={getPolicyConditionFields(
                                            'value',
                                            'Value',
                                            FieldDataTypes.picklist,
                                            condIndex,
                                            allAccountsData?.data,
                                            'id',
                                            'name'
                                          )}
                                        />
                                      )}
                                      {getCondType(condIndex, indexParent) === selection_policy_rsrc_cond.region && (
                                        <GenericFormItem
                                          field={getPolicyConditionFields(
                                            'value',
                                            'Value',
                                            FieldDataTypes.picklist,
                                            condIndex,
                                            selection_policy_rsrc_regions,
                                            'key',
                                            'value'
                                          )}
                                        />
                                      )}
                                      {getCondType(condIndex, indexParent) === selection_policy_rsrc_cond.time && (
                                        <GenericFormItem
                                          field={getPolicyConditionFields(
                                            'value',
                                            'Value',
                                            FieldDataTypes.timeRange,
                                            condIndex
                                          )}
                                          formatRangeTime="HH:mm"
                                        />
                                      )}
                                    </Col>
                                    <Col span={2} offset={1} style={{ marginTop: '25px' }}>
                                      <div className="!flex-none">
                                        <Button
                                          className="!flex-none w-[32px]"
                                          icon={<DeleteOutlined />}
                                          onClick={() => remove(condField?.name)}
                                        />
                                      </div>
                                    </Col>
                                  </Row>
                                </div>
                              ))}
                            </>
                          )}
                        </Form.List>
                      </>
                    )
                  }
                ]}
              />
            );
          })}
        </>
      )}
    </Form.List>
  );
};

export default PolicyResources;
