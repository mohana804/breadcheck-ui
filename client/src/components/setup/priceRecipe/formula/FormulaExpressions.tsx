import React, { useCallback } from 'react';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, Form, FormInstance, theme } from 'antd';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import DraggableCard from '@/components/common/DraggaleCard';
import CollapseBox from '@/components/common/form/CollapseBox';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { Text } from '@/components/custom/Typography';
import { useGetPricingFieldsByObjectQuery, useGetSelectOptionsQuery } from '@/redux/actions';

import { getFormulaExpressionsMetadata } from './metadata';

export type IFormulaExpression = {
  sequence: number;
  componentType: string;
  referenceObject: string;
  referenceField: string;
  operator: string;
  numericValue: number;
  parenthesisType: string;
};

const FormulaExpressions: React.FC<{ form: FormInstance }> = ({ form }) => {
  const { token } = theme.useToken();

  // QUERIES
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  // const productFieldsQuery = useGetPricingFieldsByObjectQuery('Product');
  const lineItemFieldsQuery = useGetPricingFieldsByObjectQuery('LineItem');
  // const priceListItemFieldsQuery = useGetPricingFieldsByObjectQuery('PriceListItem');

  const getExpressMetadata = (idx: number) => {
    const componentType = form.getFieldValue(['formulaExpressions', idx, 'componentType']);
    const referenceObject = form.getFieldValue(['formulaExpressions', idx, 'referenceObject']);
    // console.log({ componentType, referenceObject });

    const referenceFieldsMap: Record<string, string[]> = {
      product: [],
      lineItem: lineItemFieldsQuery.data ?? [],
      priceListItem: []
    };

    const metadata = getFormulaExpressionsMetadata({
      referenceFields: referenceFieldsMap[referenceObject] ?? [],
      selectionOptions: selectOptionsQuery.data ?? {}
    });
    const fieldsMap: Record<string, string[]> = {
      OPERATOR: ['operator'],
      VALUE: ['numericValue'],
      FIELD: ['referenceObject', 'referenceField'],
      PARENTHESIS: ['parenthesisType']
    };
    return metadata
      .filter((item) => ['componentType'].concat(fieldsMap[componentType] ?? []).includes(item.name as string))
      .map((f) => ({ ...f, name: [idx, f.name as string] }));
  };

  // eslint-disable-next-line no-unused-vars
  const handleMove = useCallback((from: number, to: number, move: (from: number, to: number) => void) => {
    // eslint-disable-line
    move(from, to);
  }, []);

  return (
    <div style={{ backgroundColor: token.colorBgContainer }} className="rounded-md p-3">
      <Form.List name="formulaExpressions" initialValue={[{}]}>
        {(expressions, { add, remove, move }) => (
          <React.Fragment>
            <Text level={2} style={{ color: token.colorPrimary }} className="block mb-4">
              Formula Expressions
            </Text>
            <DndProvider backend={HTML5Backend}>
              <Flex className="flex-col gap-3">
                {expressions.map((expression, idx) => {
                  const expressionKey = `expression-${idx}`;
                  return (
                    <DraggableCard
                      id={expression.name}
                      key={expressionKey}
                      index={idx}
                      onMove={(from, to) => handleMove(from, to, move)}
                    >
                      <CollapseBox
                        title={`Expression ${idx + 1}`}
                        primaryBtn={
                          <Button
                            shape="circle"
                            type="text"
                            icon={<DeleteOutlined />}
                            onClick={(event) => {
                              event.stopPropagation();
                              remove(idx);
                            }}
                          />
                        }
                      >
                        <FormItemsRenderer fields={getExpressMetadata(idx)} />
                      </CollapseBox>
                    </DraggableCard>
                  );
                })}
              </Flex>
            </DndProvider>

            <Button type="primary" className="w-full mt-3" onClick={() => add()} icon={<PlusOutlined />}>
              Add
            </Button>
          </React.Fragment>
        )}
      </Form.List>
    </div>
  );
};

export default FormulaExpressions;
