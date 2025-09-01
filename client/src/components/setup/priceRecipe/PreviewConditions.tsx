import React from 'react';

import { EyeFilled } from '@ant-design/icons';
import { Flex, Form, FormInstance, Tree, TreeDataNode } from 'antd';
import { filter, isArray, isEmpty, isObject, map, upperCase } from 'lodash';
import styled from 'styled-components';

import { Text } from '@/components/custom/Typography';
import { TreeNode } from '@/types/setup';

import ConditionRenderer from './ConditionRenderer';
import { groupConditionsByTitle } from './helper';

const StyledTree = styled(Tree)`
  .ant-tree-treenode {
    min-height: 30px;
  }
`;

type Props = {
  infoForm: FormInstance;
  token: any;
};

const PreviewConditions: React.FC<Props> = (props) => {
  const { infoForm, token: themeToken } = props;

  const pricingCondition = Form.useWatch('pricingCondition', infoForm);
  const appliedOn = Form.useWatch('appliesOn', infoForm);
  const buySection = Form.useWatch('buySection', infoForm);

  const buildChildren = (data: TreeNode[]) => {
    const grouped = groupConditionsByTitle(data);
    return grouped.map((node, idx) => ({
      title: (
        <Text
          level={2}
          className="font-normal text-primary-light px-2 py-1 rounded"
          style={{ border: `1px solid ${themeToken.colorBorder}` }}
        >
          {node.title}
        </Text>
      ),
      key: `${idx}-0`,
      children: node.children?.map((child: any, index: number) => ({
        title: isArray(child) ? (
          <Flex gap={8}>
            {child.map((c: any) => (
              <ConditionRenderer
                key={c.object}
                combination={index == 0 ? undefined : c.combination}
                title={c.titobjectle}
                object={c.field}
                operation={c.operator || 'contains'}
                value={isObject(c.value) ? `${c.value.key} - ${c.value.value}` : c.value}
                isGroup={node.title.includes('Group')}
              />
            ))}
          </Flex>
        ) : (
          <ConditionRenderer
            combination={index == 0 ? undefined : child.combination}
            title={child.object}
            object={child.field}
            operation={child.operator || 'contains'}
            value={isObject(child.value) ? `${child.value.key} - ${child.value.value}` : child.value}
            isGroup={node.title.includes('Group')}
          />
        ),
        key: `${idx}-0-${index}`
      }))
    }));
  };

  const treeCondition: TreeDataNode[] = [
    {
      title: (
        <Text level={2} className="font-normal text-primary-light">
          Pricing Condition
        </Text>
      ),
      key: 'Pricing Condition',
      children: buildChildren(pricingCondition)
    }
  ];

  const treeAppliesOn: TreeDataNode[] = [
    {
      title: (
        <Text level={2} className="font-normal text-primary-light">
          Applies On
        </Text>
      ),
      key: 'Applies On',
      children: buildChildren(appliedOn)
    }
  ];

  const treeBuySection: TreeDataNode[] = [
    {
      title: (
        <Text level={2} className="font-normal text-primary-light">
          Buy Section
        </Text>
      ),
      key: 'Buy Section',
      children: map(buySection, (rC, index: number) => {
        const conditions = filter(rC.conditions, (cond) => !!cond);

        return {
          key: `section-${index}`,
          title: (
            <Flex vertical>
              <Text level={2} className="font-normal min-w-max" style={{ color: themeToken.orange }}>
                {index == 0 ? 'IF' : upperCase(buySection?.combination || rC.combination)}
              </Text>
              <Flex className="ml-5" wrap>
                {map(conditions, (cond, condIdx) => (
                  <div className="">
                    <Flex>
                      {condIdx != 0 && (
                        <Text level={2} className="font-normal min-w-max mx-2" style={{ color: themeToken.orange }}>
                          {cond.combination || 'OR'}
                        </Text>
                      )}
                      (
                      <div className="mr-2">
                        <ConditionRenderer
                          key={Math.random()}
                          title="ProductLine"
                          object={cond.field}
                          operation="=="
                          value={cond.value}
                        />
                      </div>
                      <ConditionRenderer
                        key={Math.random()}
                        combination={'AND'}
                        title="ProductLine"
                        object="quantity"
                        operation="=="
                        value={cond.quantity}
                      />
                      )
                    </Flex>
                  </div>
                ))}
              </Flex>
            </Flex>
          )
        };
      })
    }
  ];

  return (
    <div className="mt-3">
      {!isEmpty(pricingCondition) && !!pricingCondition[0].object && (
        <div className="rounded-md p-3" style={{ backgroundColor: themeToken.colorBgContainer }}>
          <Flex style={{ gap: '8px' }}>
            <EyeFilled size={20} />
            <Text>Preview</Text>
          </Flex>
          <StyledTree showLine={true} defaultExpandAll={true} treeData={treeCondition} />
        </div>
      )}
      {!isEmpty(appliedOn) && (
        <div className="rounded-md p-3" style={{ backgroundColor: themeToken.colorBgContainer }}>
          <Flex style={{ gap: '8px' }}>
            <EyeFilled size={20} />
            <Text>Preview</Text>
          </Flex>
          <StyledTree showLine={true} defaultExpandAll={true} treeData={treeAppliesOn} />
        </div>
      )}

      {!isEmpty(buySection) && (
        <>
          <div className="rounded-md p-3" style={{ backgroundColor: themeToken.colorBgContainer }}>
            <Flex style={{ gap: '8px' }}>
              <EyeFilled size={20} />
              <Text>Preview</Text>
            </Flex>
            <StyledTree showLine={true} defaultExpandAll={true} treeData={treeBuySection} />
          </div>
        </>
      )}
    </div>
  );
};

export default PreviewConditions;
