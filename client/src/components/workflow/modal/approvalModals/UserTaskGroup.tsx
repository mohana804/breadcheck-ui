import React from 'react';

import { CopyOutlined, DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button, Dropdown, Form, FormInstance, Select, Tooltip } from 'antd';
import { isEmpty } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import CriteriaFields from '@/components/setup/priceRecipe/CriteriaFields';
import { formatConditionForUser, emptyCondition, generateConditionTitle } from '@/components/setup/priceRecipe/helper';

type Props = {
  infoForm: FormInstance;
  criteriaName: any;
  isExpand: boolean;
  watched: any;
  fields: any[];
  token: any;
  remove: (name: number) => void; // eslint-disable-line
  onAddGroup: () => void;
  onAddCondition: () => void;
  onAddConditionToGroup: (groupIndex: number) => void; // eslint-disable-line
  isWorkflow?: boolean;
};

const UserTaskGroup: React.FC<Props> = ({
  infoForm,
  criteriaName,
  isExpand,
  watched,
  fields,
  token,
  remove,
  onAddGroup,
  onAddCondition,
  onAddConditionToGroup,
  isWorkflow = false
}) => {
  const criteriaNameArr = (fieldName: any) => criteriaName.concat(fieldName);
  const resetCondition = (fieldName: number) => {
    infoForm.setFieldValue(criteriaNameArr(fieldName), emptyCondition());
  };

  const resetConditionFromGroup = (groupIndex: number, conditionIndex: number) => {
    const groups = infoForm.getFieldValue(criteriaName);

    if (groups && groups[groupIndex]?.type === 'group') {
      const updatedConditions = [...groups[groupIndex].conditions];

      updatedConditions[conditionIndex] = emptyCondition();

      const updatedGroup = { ...groups[groupIndex], conditions: updatedConditions };
      const updatedGroups = [...groups];
      updatedGroups[groupIndex] = updatedGroup;

      infoForm.setFieldValue(criteriaName, updatedGroups);
    }
  };

  const copyCondition = (fieldName: number) => {
    const fieldValues = infoForm.getFieldValue(criteriaNameArr(fieldName));
    const conditions = infoForm.getFieldValue(criteriaName);
    infoForm.setFieldValue(criteriaName, [
      ...conditions,
      fieldName !== 0 ? fieldValues : { ...fieldValues, combination: 'and' }
    ]);
  };

  const copyConditionInGroup = (groupIndex: number, conditionIndex: number) => {
    const groups = infoForm.getFieldValue(criteriaName);

    if (groups && groups[groupIndex]?.type === 'group') {
      const updatedConditions = [...groups[groupIndex].conditions];
      updatedConditions.splice(
        conditionIndex + 1,
        0,
        conditionIndex !== 0
          ? { ...updatedConditions[conditionIndex] }
          : { ...updatedConditions[conditionIndex], combination: 'and' }
      );

      const updatedGroup = { ...groups[groupIndex], conditions: updatedConditions };
      const updatedGroups = [...groups];
      updatedGroups[groupIndex] = updatedGroup;

      infoForm.setFieldValue(criteriaName, updatedGroups);
    }
  };

  const removeConditionFromGroup = (groupIndex: number, conditionIndex: number) => {
    const groups = infoForm.getFieldValue(criteriaName);

    if (groups && groups[groupIndex]?.type === 'group') {
      const updatedConditions = groups[groupIndex].conditions.filter((_: any, index: any) => index !== conditionIndex);

      if (updatedConditions.length === 0) {
        const updatedGroups = groups.filter((_: any, index: any) => index !== groupIndex);
        infoForm.setFieldValue(criteriaName, updatedGroups);
      } else {
        const updatedGroup = { ...groups[groupIndex], conditions: updatedConditions };
        const updatedGroups = [...groups];
        updatedGroups[groupIndex] = updatedGroup;

        infoForm.setFieldValue(criteriaName, updatedGroups);
      }
    }
  };

  const handleMenuClick = (e: any, groupIndex?: number) => {
    if (e.key === 'addCondition') {
      onAddCondition();
    } else if (e.key === 'addGroup') {
      onAddGroup();
    } else if (e.key === 'addConditionForGroup' && groupIndex) {
      onAddConditionToGroup(groupIndex);
    }
  };

  const renderConditionItem = (
    fieldData: any,
    fields: any[],
    field: any,
    conditionIndex: number,
    groupIndex?: number
  ) => {
    const fieldName = field.name;

    const title =
      groupIndex !== undefined
        ? generateConditionTitle(fieldData?.conditions?.[conditionIndex])
        : generateConditionTitle(fieldData);

    return (
      <>
        <CollapseBox
          title={<span className="text-sm leading-[200%]">{isEmpty(title) ? 'Condition' : title}</span>}
          showOnLeft={true}
          defaultValue={isExpand}
          icon={
            <>
              <Tooltip title="Copy">
                <Button
                  shape="circle"
                  type="text"
                  icon={<CopyOutlined />}
                  onClick={(event) => {
                    event.stopPropagation();
                    groupIndex !== undefined
                      ? copyConditionInGroup(groupIndex, conditionIndex)
                      : copyCondition(fieldName);
                  }}
                />
              </Tooltip>
              <Tooltip title="Reset">
                <Button
                  shape="circle"
                  type="text"
                  icon={<ReloadOutlined />}
                  onClick={(event) => {
                    event.stopPropagation();
                    groupIndex !== undefined
                      ? resetConditionFromGroup(groupIndex, conditionIndex)
                      : resetCondition(fieldName);
                  }}
                />
              </Tooltip>
              <Tooltip title="Delete">
                <Button
                  shape="circle"
                  type="text"
                  icon={<DeleteOutlined />}
                  onClick={(event) => {
                    event.stopPropagation();
                    groupIndex !== undefined ? removeConditionFromGroup(groupIndex, conditionIndex) : remove(fieldName);
                  }}
                />
              </Tooltip>
            </>
          }
          primaryBtn={
            <Dropdown
              menu={{
                items: [
                  { label: 'Add group', key: 'addGroup', icon: <PlusOutlined /> },
                  {
                    label: 'Add condition',
                    key: groupIndex !== undefined ? 'addConditionForGroup' : 'addCondition',
                    icon: <PlusOutlined />
                  }
                ],
                onClick: (e) => handleMenuClick(e, groupIndex)
              }}
              placement="bottomRight"
            >
              <Button shape="circle" size="small" type="primary" icon={<PlusOutlined />} />
            </Dropdown>
          }
        >
          <CriteriaFields
            fieldName={fieldName}
            criteriaName={criteriaName}
            conditionIndex={conditionIndex}
            groupIndex={groupIndex}
            infoForm={infoForm}
            isWorkflow={isWorkflow}
          />
        </CollapseBox>
        {fields.length > 1 && conditionIndex > 0 && (
          <Form.Item name={[fieldName, 'combination']} className="combination">
            <Select
              size="small"
              defaultValue={'and'}
              className="w-max rounded"
              style={
                groupIndex !== undefined
                  ? { backgroundColor: token.orange2, border: '2px solid ' + token.orange5 }
                  : { backgroundColor: token.purple1, border: '2px solid ' + token.purple3 }
              }
              popupClassName="w-max"
              options={[
                { label: 'AND', value: 'and' },
                { label: 'OR', value: 'or' }
              ]}
            />
          </Form.Item>
        )}
      </>
    );
  };

  return (
    <div id="tree">
      <div className={`branch${fields.length > 1 ? ' has-entry' : ''}`}>
        <div className="mb-4 text-sm bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
          {formatConditionForUser(watched)}
        </div>
        {fields.map((field, index) => {
          const fieldData: any = watched[index];
          const isGroup = fieldData?.type === 'group';

          if (isGroup) {
            return (
              <div
                key={`condition-group-${index}`}
                className="entry condition-group p-4 rounded-lg"
                style={{
                  border: `1px solid ${token.colorBorder}`,
                  background: token.colorBgBase
                }}
              >
                <div className={`branch${fieldData.conditions.length > 1 ? ' has-entry' : ''}`}>
                  <Form.List name={[field.name, 'conditions']}>
                    {(conditions) =>
                      conditions.map((condition: any, conditionIndex: number) => (
                        <div key={`group-${index}-condition-${conditionIndex}`} className="entry">
                          {renderConditionItem(fieldData, conditions, condition, conditionIndex, index)}
                        </div>
                      ))
                    }
                  </Form.List>
                </div>
                {fields.length > 1 && index > 0 && (
                  <Form.Item name={[field.name, 'combination']} className={`combination${isGroup ? ' is-group' : ''}`}>
                    <Select
                      size="small"
                      defaultValue={'and'}
                      className="w-max rounded"
                      style={{ backgroundColor: token.purple1, border: '2px solid ' + token.purple3 }}
                      popupClassName="w-max"
                      options={[
                        { label: 'AND', value: 'and' },
                        { label: 'OR', value: 'or' }
                      ]}
                    />
                  </Form.Item>
                )}
              </div>
            );
          }
          return (
            <div key={`condition-${index}`} className={fields.length === 1 ? '' : 'entry'}>
              {renderConditionItem(fieldData, fields, field, index)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UserTaskGroup;
