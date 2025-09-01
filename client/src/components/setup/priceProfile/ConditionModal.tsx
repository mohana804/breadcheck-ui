import React, { useEffect } from 'react';

import { Button, Flex, Form, theme } from 'antd';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { getPriceProfileCriteriaMetaData } from '@/components/common/metadata/setup';
import { Title } from '@/components/custom/Typography';
import { useGetSelectOptionsQuery } from '@/redux/actions';

type Props = {
  initialVals?: any;
  priceProfileType: string;
  onCancel: () => void;
  // eslint-disable-next-line no-unused-vars
  onAdd: (vals: any) => void;
};
const ConditionModal: React.FC<Props> = ({ initialVals, priceProfileType, onCancel, onAdd }) => {
  const { token } = theme.useToken();
  const [form] = Form.useForm();

  const currentPriceSetting = Form.useWatch('pricingSetting', form);
  // const currentConfigurations = Form.useWatch('configurations', form);

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    form.setFieldsValue(initialVals);
  }, [initialVals, form]);

  return (
    <Flex className="absolute inset-0 bg-black/5 z-10 items-center justify-center">
      <div
        className="p-4 rounded-lg w-[500px]"
        style={{ background: token.colorBgBase, maxHeight: 'calc(100% - 10px)', overflowY: 'auto' }}
      >
        <Title level={4} className="mb-3">
          Condition
        </Title>
        <Form layout="vertical" form={form} onFinish={onAdd} initialValues={{ operator: '>', value: 0 }}>
          <FormItemsRenderer
            fields={getPriceProfileCriteriaMetaData({
              selectionMap: selectOptionsQuery.data,
              priceProfileType,
              pricingSetting: currentPriceSetting
            }).filter((f) => f.isEditable)}
          />

          {/* {currentPriceSetting === 'price_recipe' && (
            <div className="mt-3">
              <DndProvider backend={HTML5Backend}>
                <Form.List name="configurations" initialValue={[{}]}>
                  {(fields, { add, remove, move }) => {
                    return (
                      <>
                        <Flex className="justify-between items-center">
                          <Title className="mb-2">Price Recipe Configuration</Title>
                          <Button icon={<PlusOutlined />} onClick={() => add()} type="text">
                            Add
                          </Button>
                        </Flex>
                        <div style={{ maxHeight: 'inherit' }}>
                          {map(fields, (field, index) => (
                            <div className="mb-3" key={field.key}>
                              <DraggableCard index={index} id={field.name} onMove={(from, to) => move(from, to)}>
                                <Flex
                                  className="gap-2 items-center rounded-lg p-2"
                                  style={{ border: `1px solid ${token.colorBorder}` }}
                                >
                                  <div className="flex-1">
                                    <FormItemsRenderer
                                      colGutter={6}
                                      fields={[
                                        {
                                          name: [field.name, 'priceSetting'],
                                          type: FieldDataTypes.picklist,
                                          isEditable: true,
                                          isViewable: true,
                                          label: 'Price Setting',
                                          options:
                                            selectOptionsQuery.data?.[SelectionNames.Setup.PriceRecipe.priceSetting] ||
                                            [],
                                          optionsKeyField: 'selectValue',
                                          optionsNameField: 'displayName',
                                          span: 12
                                        },
                                        {
                                          name: [field.name, 'priceType'],
                                          type: FieldDataTypes.picklist,
                                          isEditable: true,
                                          isViewable: true,
                                          options: filter(
                                            selectOptionsQuery.data?.[
                                              SelectionNames.Setup.PriceRecipe.priceSetting_type
                                            ],
                                            (item: any) =>
                                              item?.selectId?.startsWith(
                                                currentConfigurations?.[index]?.priceSetting + '_'
                                              )
                                          ),
                                          optionsKeyField: 'selectValue',
                                          optionsNameField: 'displayName',
                                          span: 12
                                        }
                                      ]}
                                    />
                                  </div>
                                  <Button
                                    icon={<DeleteOutlined />}
                                    onClick={() => remove(field.name)}
                                    className="translate-y-[10px]"
                                  />
                                </Flex>
                              </DraggableCard>
                            </div>
                          ))}
                        </div>
                      </>
                    );
                  }}
                </Form.List>
              </DndProvider>
            </div>
          )} */}
        </Form>

        <Flex className="justify-end gap-1 mt-3">
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={form.submit}>
            Ok
          </Button>
        </Flex>
      </div>
    </Flex>
  );
};

export default ConditionModal;
