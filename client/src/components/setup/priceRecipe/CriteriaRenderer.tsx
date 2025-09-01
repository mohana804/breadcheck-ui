import React, { useEffect, useState } from 'react';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, Form, FormInstance, theme, Tooltip } from 'antd';
import { isEmpty, startCase } from 'lodash';

import { Text } from '@/components/custom/Typography';
import { Mode } from '@/types/modal';

import { emptyCondition, emptyGroup } from './constants';
import CriteriaGroup from './CriteriaGroup';

import './treeStructure.css';

type Props = {
  infoForm: FormInstance;
  criteriaName: string;
  mode?: Mode;
  isWorkflow?: boolean;
  isApprovalMatrix?: boolean;
  label?: string;
};

const CriteriaRenderer: React.FC<Props> = (props) => {
  const { infoForm, criteriaName, mode, isWorkflow = false, isApprovalMatrix = false, label } = props;
  const { token } = theme.useToken();
  const watched = Form.useWatch([criteriaName], infoForm);
  const [isExpand, setIsExpand] = useState<boolean>(true);

  useEffect(() => {
    if (mode === Mode.Edit) {
      setIsExpand(false);
    }
  }, [mode]);

  const handleAddCondition = () => {
    setIsExpand(true);
    const conditions = infoForm.getFieldValue(criteriaName);
    if (conditions) infoForm.setFieldValue(criteriaName, [...conditions, emptyCondition()]);
    else infoForm.setFieldValue(criteriaName, [emptyCondition()]);
  };

  const handleAddGroup = () => {
    setIsExpand(true);
    const conditions = infoForm.getFieldValue(criteriaName);

    if (conditions) {
      infoForm.setFieldValue(criteriaName, [...conditions, emptyGroup()]);
    } else {
      infoForm.setFieldValue(criteriaName, [emptyGroup()]);
    }
  };

  const handleAddConditionToGroup = (groupIndex: number) => {
    setIsExpand(true);
    const conditions = infoForm.getFieldValue(criteriaName);

    if (conditions[groupIndex] && conditions[groupIndex].type === 'group') {
      const updatedGroup = {
        ...conditions[groupIndex],
        conditions: [...conditions[groupIndex].conditions, emptyCondition()]
      };

      const updatedConditions = [...conditions];
      updatedConditions[groupIndex] = updatedGroup;
      infoForm.setFieldValue(criteriaName, updatedConditions);
    }
  };

  const handleDeleteCondition = () => {
    infoForm.setFieldsValue({ [criteriaName]: undefined });
  };

  return (
    <Form.List name={criteriaName}>
      {(fields, { remove }) => (
        <Flex vertical gap={8} style={{ backgroundColor: token.colorBgContainer }} className="rounded-md p-3">
          <Flex justify="space-between" align="center">
            <Text level={2} style={{ color: token.colorPrimary }}>
              {label ? label : startCase(criteriaName)}
            </Text>
            {!isEmpty(fields) && (
              <Tooltip title={`Delete ${startCase(criteriaName)}`}>
                <Button type="text" shape="circle" icon={<DeleteOutlined />} onClick={handleDeleteCondition} />
              </Tooltip>
            )}
          </Flex>

          {isEmpty(watched) || isEmpty(fields) ? (
            <Button className="w-full" type="primary" icon={<PlusOutlined />} onClick={handleAddCondition}>
              Add
            </Button>
          ) : (
            <CriteriaGroup
              infoForm={infoForm}
              criteriaName={criteriaName}
              isExpand={isExpand}
              watched={watched}
              fields={fields}
              token={token}
              remove={remove}
              onAddCondition={handleAddCondition}
              onAddGroup={handleAddGroup}
              onAddConditionToGroup={handleAddConditionToGroup}
              isWorkflow={isWorkflow}
              isApprovalMatrix={isApprovalMatrix}
            />
          )}
        </Flex>
      )}
    </Form.List>
  );
};

export default CriteriaRenderer;
