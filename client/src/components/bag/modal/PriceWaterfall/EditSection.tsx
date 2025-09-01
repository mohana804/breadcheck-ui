'use client';
import React, { forwardRef } from 'react';

import { HolderOutlined } from '@ant-design/icons';
import { Col, Divider, Flex, Form, Row, Tag } from 'antd';
import { find, map } from 'lodash';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import StepButtons from '@/components/common/StepButtons';
import RelatedEntityIcon from '@/components/common/table/RelatedEntityIcon';
import { Text, Title } from '@/components/custom/Typography';
import { AdjustmentType, FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { useGetSetupObjectQuery } from '@/redux/actions';
import { IPriceRecipe } from '@/types/setup';

const allowDragAndDrop = (adjustmentType: any, recipeData: any) => {
  return (
    adjustmentType !== AdjustmentType.pricePoint &&
    !(
      recipeData?.type == SelectionNames.Setup.PriceRecipe.price_type.phase_recurrent &&
      recipeData?.dimensionType == 'volume'
    )
  );
};

// eslint-disable-next-line react/display-name
const DraggableRow = forwardRef(({ field, index, moveRow, adjustmentType, children, recipeData }: any, ref: any) => {
  const [, dragRef] = useDrag({
    type: 'row',
    item: { index },
    canDrag: () => allowDragAndDrop(adjustmentType, recipeData)
  });

  const [, dropRef] = useDrop({
    accept: 'row',
    hover(item: any) {
      if (item.index !== index) {
        moveRow(item.index, index);
        item.index = index;
      }
    },
    canDrop: () => allowDragAndDrop(adjustmentType, recipeData)
  });

  const combinedRef = (node: any) => {
    dragRef(node);
    dropRef(node);
    if (ref) ref(node);
  };

  return (
    <div ref={combinedRef} key={field.key}>
      {children}
    </div>
  );
});

type Props = {
  adjustmentForm: any;
  fetching?: boolean;
  handleReprice?: () => void;
  // eslint-disable-next-line no-unused-vars
  setIsEditField: (flag: any) => void;
  // eslint-disable-next-line no-unused-vars
  setIsEdit: (flag: any) => void;
};

const EditSection: React.FC<Props> = ({ adjustmentForm, fetching, handleReprice, setIsEditField, setIsEdit }) => {
  const allRecipesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.priceRecipe });

  const mapColor = (type: string) => {
    switch (type) {
      case AdjustmentType.recipe:
        return '#722ED1';
      case AdjustmentType.pricePoint:
        return '#1677FF';
      default:
        return 'orange';
    }
  };

  const handleFinish = async () => {
    handleReprice?.();
    setIsEdit(false);
  };

  const getBackgroundColor = (type: string) => {
    switch (type) {
      case AdjustmentType.pricePoint:
        return 'price-point-row';
      case AdjustmentType.recipe:
        return 'recipe-row';
      case AdjustmentType.discountPercentage:
        return 'discount-row';
      default:
        return 'discount-row';
    }
  };

  const moveRow = (fromIndex: any, toIndex: any) => {
    const fieldsCopy = [...adjustmentForm.getFieldValue(['adjFields'])];

    const movedField = fieldsCopy[fromIndex];
    const targetField = fieldsCopy[toIndex];
    movedField.isDirty = true;

    if (movedField?.adjustmentType !== AdjustmentType.pricePoint) {
      if (movedField?.adjustmentType === AdjustmentType.recipe) {
        const movedFieldGroup = movedField.group;
        const targetFieldGroup = targetField.group;

        if (movedFieldGroup === targetFieldGroup || (movedFieldGroup == null && targetFieldGroup == null)) {
          fieldsCopy.splice(fromIndex, 1);
          fieldsCopy.splice(toIndex, 0, movedField);
          adjustmentForm.setFieldsValue({ adjFields: fieldsCopy });
        }
      } else {
        fieldsCopy.splice(fromIndex, 1);
        fieldsCopy.splice(toIndex, 0, movedField);
        adjustmentForm.setFieldsValue({ adjFields: fieldsCopy });
      }
    }
  };

  return (
    <div className="mt-4">
      <Divider />
      <Flex className="mb-3 items-center" justify={'space-between'}>
        <Flex gap={8}>
          <Title level={5} className="mb-2" style={{ fontSize: 18 }}>
            Adjustments
          </Title>
        </Flex>
        {/* <Flex gap={8}>
          <Tooltip title="+ Adjustment">
            <Button size="middle" icon={<PlusOutlined />} onClick={onAddAdjClick} type="primary">
              Adjustment
            </Button>
          </Tooltip>
        </Flex> */}
      </Flex>
      <Row gutter={16}>
        <Col span={9}>
          <Title level={5} style={{ fontSize: 14 }}>
            Name
          </Title>
        </Col>
        <Col span={7}>
          <Title level={5} style={{ fontSize: 14 }}>
            Adjustment Type
          </Title>
        </Col>
        <Col span={6}>
          <Title level={5} style={{ fontSize: 14 }}>
            Adjustment Value *
          </Title>
        </Col>
        <Col span={2}>
          <Title level={5} style={{ fontSize: 14 }}>
            Enable
          </Title>
        </Col>
      </Row>
      <Divider className="my-1 border-neutral-200" />
      <DndProvider backend={HTML5Backend}>
        <Form layout="vertical" form={adjustmentForm}>
          <Form.List name="adjFields">
            {(fields) => {
              return (
                <>
                  {map(fields, (field: any, index: number) => {
                    const adjustmentType = adjustmentForm.getFieldValue(['adjFields', field.name, 'adjustmentType']);
                    const recipeName = adjustmentForm.getFieldValue(['adjFields', field.name, 'name']);
                    const adjustmentValue = adjustmentForm.getFieldValue(['adjFields', field.name, 'adjustmentValue']);
                    // const lineItemId = adjustmentForm.getFieldValue(['adjFields', field.name, 'lineItemId']);
                    // const isEditable = adjustmentType === AdjustmentType.recipe && !!lineItemId;

                    const recipeData = find(allRecipesQuery.data, (recipe: IPriceRecipe) => recipe.name === recipeName);
                    return (
                      <DraggableRow
                        key={field.key}
                        field={field}
                        adjustmentType={adjustmentType}
                        index={index}
                        moveRow={moveRow}
                        recipeData={recipeData}
                      >
                        <Row gutter={16} className={getBackgroundColor(adjustmentType) + ' p-3'}>
                          {adjustmentType !== AdjustmentType.pricePoint && (
                            <Col span={1} className="w-full text-center content-center">
                              <HolderOutlined
                                style={{
                                  fontSize: 16,
                                  paddingLeft: '7px',
                                  cursor: allowDragAndDrop(adjustmentType, recipeData) ? 'pointer' : 'not-allowed'
                                }}
                                onClick={() => {}}
                              />
                            </Col>
                          )}
                          <Col span={adjustmentType !== AdjustmentType.pricePoint ? 8 : 9}>
                            {adjustmentType === AdjustmentType.recipe ||
                            adjustmentType === AdjustmentType.pricePoint ? (
                              <RelatedEntityIcon
                                name={recipeName}
                                type={adjustmentType}
                                tagIcon={true}
                                size={16}
                                padding="px-1 py-1"
                              />
                            ) : (
                              recipeName
                            )}
                          </Col>
                          <Col span={7} className="w-full content-center">
                            <Tag color={mapColor(adjustmentType)} className="text-xs">
                              {adjustmentType}
                            </Tag>
                          </Col>
                          <Col span={6} className="w-full content-center">
                            <Text>{adjustmentValue}</Text>
                          </Col>
                          <Col span={2} className="w-full text-center content-center">
                            {adjustmentType === AdjustmentType.recipe ? (
                              <GenericFormItem
                                field={{
                                  label: '',
                                  name: [field.name, 'isEnabled'],
                                  type: FieldDataTypes.checkbox,
                                  isEditable: true,
                                  isViewable: true
                                }}
                              />
                            ) : null}
                          </Col>
                        </Row>
                        <Divider className="my-0 border-neutral-200" />
                      </DraggableRow>
                    );
                  })}
                  {/* <Button icon={<PlusCircleOutlined />} onClick={() => add()}>
                          Add new step
                        </Button> */}
                </>
              );
            }}
          </Form.List>
        </Form>
      </DndProvider>
      <StepButtons
        onNext={handleFinish}
        loading={fetching}
        nextText="Save"
        onCancel={() => {
          setIsEditField(undefined);
          setIsEdit(false);
        }}
      />
    </div>
  );
};

export default EditSection;
