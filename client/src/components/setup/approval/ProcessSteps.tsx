'use client';
import React, { useEffect, useState } from 'react';

import { CloseOutlined, DragOutlined, PlusCircleOutlined, RightOutlined } from '@ant-design/icons';
import { Button, Col, Collapse, Flex, Form, FormInstance, Row, Space, Tag, theme } from 'antd';
import { each, isEmpty, map } from 'lodash';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import styled from 'styled-components';

import DraggableCard from '@/components/common/DraggaleCard';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { getProcessStepMetadata } from '@/components/common/metadata/setup';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetAllRbacObjectsQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { groupMetadataFields } from '@/utils/form';

import { bagFinalizedDateOption, sentForApprovalOption } from './helper';

const StyledCollapse = styled(Collapse)`
  margin-bottom: 16px;
`;

const ProcessSteps: React.FC<{ processForm: FormInstance }> = ({ processForm }) => {
  const { token } = theme.useToken();

  const entityDef = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.approvalProcess,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const allRolesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.role });

  const targetObjFormVal = Form.useWatch(['entryCriteria', 'object'], processForm) ?? null;
  const processStepFieldsVal = Form.useWatch('processStepFields', processForm) ?? null;
  const [mappedUsers, setMappedUsers] = useState<Map<any, any>>();
  const [mappedRoles, setMappedRoles] = useState<any[]>([]);

  useEffect(() => {
    if (allUsersQuery?.isSuccess) {
      const map = new Map();
      each(allUsersQuery?.data, (user) => {
        each(user?.roles, (roleId) => {
          if (map?.has(roleId)) {
            const roleUsers = map?.get(roleId);
            const updated = [
              ...roleUsers,
              ...[{ key: user?.id, value: `${user?.firstName || ''} ${user?.lastName || ''}` }]
            ];
            map?.delete(roleId);
            map?.set(roleId, updated);
          } else {
            map?.set(roleId, [{ key: user?.id, value: `${user?.firstName || ''} ${user?.lastName || ''}` }]);
          }
        });
      });
      // console.log('map:: ', map);
      setMappedUsers(map);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allUsersQuery]);

  useEffect(() => {
    if (allRolesQuery?.isSuccess) {
      const mapped = map(allRolesQuery?.data, (e) => {
        return { key: e?.id, value: e?.name };
      });
      // console.log('roles', mapped);
      setMappedRoles(mapped);
    }
  }, [allRolesQuery]);

  useEffect(() => {
    if (targetObjFormVal) {
      const stepsFromForm = processForm.getFieldValue('processStepFields') || [];
      processForm.setFieldValue(
        'processStepFields',
        stepsFromForm.map((step: any) => ({ ...step, object: targetObjFormVal }))
      );
    }
    // eslint-disable-next-line
  }, [targetObjFormVal]);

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

  const onRoleChange = (index: number, value: string) => {
    console.log(value);
    // clear userId on role change
    const copy = [...processStepFieldsVal];
    copy[index] = { ...copy[index], roleId: value, userId: undefined };
    processForm.setFieldValue('processStepFields', copy);
  };

  const getUserOptions = (fieldIndex: number) => {
    const stepsFromForm = processForm.getFieldValue('processStepFields') || [];
    const roleAtIndex = stepsFromForm[fieldIndex]?.roleId;
    const users = !isEmpty(mappedUsers) && mappedUsers?.get(roleAtIndex);
    const updated = users === undefined ? [] : users;
    return updated;
  };

  const getDueDateOptions = (fieldIndex: number) => {
    const options = [];
    options.push(bagFinalizedDateOption);
    options.push(sentForApprovalOption);
    each(processStepFieldsVal, (field, index: number) => {
      const value = `${field?.name}`;
      if (fieldIndex !== index) {
        options.push({
          key: value,
          value
        });
      }
    });
    // processForm.setFieldValue('field', null);
    return options;
  };

  const getDependencyStepOptions = (fieldIndex: number) => {
    const options: any[] = [];
    const stepsFromForm = processForm.getFieldValue('processStepFields') || [];
    stepsFromForm.forEach((item: any, index: number) => {
      if (fieldIndex !== index) {
        options.push({
          key: item?.name,
          value: item?.name
        });
      }
    });
    return options;
  };

  // eslint-disable-next-line
  const handleAddStep = (add: (defaultValue?: any, insertIndex?: number | undefined) => void) => {
    add({ object: targetObjFormVal });
  };

  const stepFieldGroups = groupMetadataFields(
    selectOptionsQuery.isSuccess
      ? getProcessStepMetadata({ entityDef: entityDef.data, selectionMap: selectOptionsQuery.data }).filter(
          (field) => field.isEditable
        )
      : []
  );

  return (
    <DndProvider backend={HTML5Backend}>
      <Form.List name="processStepFields">
        {(processStepFields, { add, remove, move }) => (
          <>
            <Flex className="w-full items-center justify-between">
              <Title className="mb-2">
                <b>Resources</b>
              </Title>
              <Button type="text" icon={<PlusCircleOutlined />} onClick={() => handleAddStep(add)}>
                Add
              </Button>
            </Flex>
            {processStepFields.map((field, index) => {
              // console.log(processStepFields[index], index);
              return (
                <DraggableCard key={field.key} index={index} id={field.name} onMove={move}>
                  <StyledCollapse
                    expandIcon={({ isActive }) => (
                      <Space>
                        <DragOutlined />
                        <RightOutlined rotate={isActive ? 90 : 0} />
                      </Space>
                    )}
                    collapsible="header"
                    defaultActiveKey={['1']}
                    items={[
                      {
                        key: '1',
                        label: processStepFieldsVal?.[index].name || 'Step ' + (index + 1),
                        extra: genExtra(remove, field.name),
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
                                          options: (() => {
                                            if (item.name === 'roleId') return mappedRoles;
                                            else if (item.name === 'userId') return getUserOptions(index);
                                            else if (item.name === 'dueDateCondition') return getDueDateOptions(index);
                                            else if (item.name === 'dependentStepId')
                                              return getDependencyStepOptions(index);
                                            else return item.options;
                                          })()
                                        }}
                                        // input={{ ...(item.name === 'object' ? { value: targetObjFormVal } : {}) }}
                                        select={{
                                          onChange:
                                            item.name === 'roleId' ? (value) => onRoleChange(index, value) : undefined
                                        }}
                                      />
                                    </Col>
                                  )
                                )}
                              </Row>
                            ))}
                          </>
                        )
                      }
                    ]}
                  />
                </DraggableCard>
              );
            })}
            <Button
              block
              type="dashed"
              icon={<PlusCircleOutlined />}
              onClick={() => handleAddStep(add)}
              style={{ color: token.colorPrimary, background: token.colorPrimaryBg }}
              className="mt-3"
            >
              Add Step
            </Button>
          </>
        )}
      </Form.List>
    </DndProvider>
  );
};

export default ProcessSteps;
