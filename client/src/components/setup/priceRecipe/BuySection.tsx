import React from 'react';

import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Form, FormInstance, Select, theme, Tooltip } from 'antd';

import CollapseBox from '@/components/common/form/CollapseBox';
import { Title } from '@/components/custom/Typography';

import BuySectionGroup from './BuySectionGroup';
import { emptyCondition, emptyGroup } from './constants';

type Props = {
  infoForm: FormInstance;
};

const BuySection: React.FC<Props> = (props) => {
  const { infoForm } = props;
  const { token } = theme.useToken();

  const handleAddGroup = (sectionFieldName: number) => {
    const conditions = infoForm.getFieldValue(['buySection', sectionFieldName, 'conditions']);

    if (conditions) {
      infoForm.setFieldValue(['buySection', sectionFieldName, 'conditions'], [...conditions, emptyGroup()]);
    } else {
      infoForm.setFieldValue(['buySection', sectionFieldName, 'conditions'], [emptyGroup()]);
    }
  };

  const handleAddConditionToGroup = (sectionFieldName: number, groupIndex: number) => {
    const conditions = infoForm.getFieldValue(['buySection', sectionFieldName, 'conditions', groupIndex]);

    if (conditions[groupIndex] && conditions[groupIndex].type === 'group') {
      const updatedGroup = {
        ...conditions[groupIndex],
        conditions: [...conditions[groupIndex].conditions, emptyCondition()]
      };

      const updatedConditions = [...conditions];
      updatedConditions[groupIndex] = updatedGroup;
      infoForm.setFieldValue(['buySection', sectionFieldName, 'conditions', groupIndex], updatedConditions);
    }
  };

  return (
    <Form.List name="buySection">
      {(fields, { remove: removeSection, add: addSection }) => (
        <Flex vertical style={{ backgroundColor: token.colorBorderBg }} className="rounded-md p-3 gap-2">
          <Title>Buy Section</Title>

          <div id="tree">
            <div className={`branch${fields.length > 1 ? ' has-entry' : ''}`}>
              {/* EACH SECTION */}
              {fields.map((field, index) => (
                <div key={'buySection' + field.name} className="entry">
                  <CollapseBox
                    title={`Section ${index + 1}`}
                    showOnLeft={true}
                    defaultValue={infoForm.getFieldValue(['buySection']).length == 1}
                    icon={
                      <Tooltip title={`Delete Section ${index + 1}`}>
                        <Button
                          type="text"
                          shape="circle"
                          icon={<DeleteOutlined />}
                          onClick={() => removeSection(field.name)}
                        />
                      </Tooltip>
                    }
                  >
                    <Form.List name={[field.name, 'conditions']}>
                      {(conditionsFields, { remove: removeCondition, add: addCondition }) => (
                        <Flex
                          vertical
                          gap={8}
                          style={{ backgroundColor: token.colorBgContainer }}
                          className="rounded-md p-3"
                        >
                          <BuySectionGroup
                            infoForm={infoForm}
                            criteriaName={['buySection', field.name, 'conditions']}
                            sectionFieldName={field.name}
                            fields={conditionsFields}
                            token={token}
                            remove={removeCondition}
                            onAddCondition={addCondition}
                            onAddGroup={handleAddGroup}
                            onAddConditionToGroup={handleAddConditionToGroup}
                          />
                        </Flex>
                      )}
                    </Form.List>
                  </CollapseBox>
                  {infoForm.getFieldValue(['buySection']).length > index + 1 && (
                    <Form.Item name={[index, 'combination']} className={`combination`}>
                      <Select
                        defaultValue={'or'}
                        className="w-max rounded"
                        style={{ backgroundColor: token.orange1 }}
                        popupClassName="w-max"
                        options={[
                          { label: 'AND', value: 'and' },
                          { label: 'OR', value: 'or' }
                        ]}
                      />
                    </Form.Item>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Button
            icon={<PlusCircleOutlined />}
            className="w-full"
            type="primary"
            onClick={() => addSection({ conditions: [{}] })}
            // onClick={() => handleAddCondition(field.name)}
          >
            Add Section
          </Button>
        </Flex>
      )}
    </Form.List>
  );
};

export default BuySection;
