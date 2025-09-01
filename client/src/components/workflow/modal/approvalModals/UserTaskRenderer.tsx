import React, { useEffect, useState } from 'react';

import { Flex, Form, FormInstance, theme } from 'antd';
import { isEmpty, startCase } from 'lodash';

import { Text } from '@/components/custom/Typography';
import { emptyCondition, emptyGroup } from '@/components/setup/priceRecipe/helper';
import { Mode } from '@/types/modal';

import UserTaskGroup from './UserTaskGroup';

import './treeStructure.css';

type Props = {
  infoForm: FormInstance;
  criteriaName: any;
  mode?: Mode;
  isWorkflow?: boolean;
};

const UserTaskRenderer: React.FC<Props> = (props) => {
  const { infoForm, criteriaName, mode, isWorkflow = false } = props;
  const fieldName = criteriaName.split(', ');
  const { token } = theme.useToken();
  const watched = Form.useWatch(fieldName, infoForm);
  const [isExpand, setIsExpand] = useState<boolean>(true);

  useEffect(() => {
    if (mode === Mode.Edit) {
      setIsExpand(false);
    }
  }, [mode]);

  const handleAddCondition = () => {
    setIsExpand(true);
    const conditions = infoForm.getFieldValue(fieldName);
    if (conditions) infoForm.setFieldValue(fieldName, [...conditions, emptyCondition()]);
    else infoForm.setFieldValue(fieldName, [emptyCondition()]);
  };

  const handleAddGroup = () => {
    setIsExpand(true);
    const conditions = infoForm.getFieldValue(fieldName);

    if (conditions) {
      infoForm.setFieldValue(fieldName, [...conditions, emptyGroup()]);
    } else {
      infoForm.setFieldValue(fieldName, [emptyGroup()]);
    }
  };

  const handleAddConditionToGroup = (groupIndex: number) => {
    setIsExpand(true);
    const conditions = infoForm.getFieldValue(fieldName);

    if (conditions[groupIndex] && conditions[groupIndex].type === 'group') {
      const updatedGroup = {
        ...conditions[groupIndex],
        conditions: [...conditions[groupIndex].conditions, emptyCondition()]
      };

      const updatedConditions = [...conditions];
      updatedConditions[groupIndex] = updatedGroup;
      infoForm.setFieldValue(fieldName, updatedConditions);
    }
  };

  return (
    <Form form={infoForm} autoComplete="off" layout="vertical" style={{ maxHeight: '100%' }} scrollToFirstError>
      <Form.List name={fieldName}>
        {(fields, { remove }) => (
          <>
            {isEmpty(watched) ? (
              <></>
            ) : (
              <>
                <Flex vertical gap={8} style={{ backgroundColor: token.colorBgContainer }} className="rounded-md p-3">
                  <Flex justify="space-between" align="center">
                    <Text level={2} style={{ color: token.colorPrimary }}>
                      {startCase(fieldName[fieldName.length - 1])}
                    </Text>
                  </Flex>
                  <UserTaskGroup
                    infoForm={infoForm}
                    criteriaName={fieldName}
                    isExpand={isExpand}
                    watched={watched}
                    fields={fields}
                    token={token}
                    remove={remove}
                    onAddCondition={handleAddCondition}
                    onAddGroup={handleAddGroup}
                    onAddConditionToGroup={handleAddConditionToGroup}
                    isWorkflow={isWorkflow}
                  />
                </Flex>
                {/* <Button shape="circle" size="small" type="primary" icon={<PlusOutlined />} onClick={handleAddCondition} /> */}
              </>
            )}
          </>
        )}
      </Form.List>
    </Form>
  );
};

export default UserTaskRenderer;
