import React, { useEffect } from 'react';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, Form, theme } from 'antd';
import { filter, map } from 'lodash';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Node } from 'reactflow';

import DraggableCard from '@/components/common/DraggaleCard';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { getPriceProfileCriteriaMetaData } from '@/components/common/metadata/setup';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { useGetSelectOptionsQuery } from '@/redux/actions';

type Props = {
  node: Node;
  priceProfileType: string;
  onCancel: () => void;
  // eslint-disable-next-line no-unused-vars
  onAdd: (vals: any) => void;
};
const ActionModal: React.FC<Props> = ({ node, priceProfileType, onCancel, onAdd }) => {
  const { token } = theme.useToken();
  const [form] = Form.useForm();

  const currentActions = Form.useWatch('actions', form);
  // const currentConfigurations = Form.useWatch('configurations', form);

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    console.log({ node });
    const data = node.data.data;
    form.setFieldValue(
      'actions',
      data?.actions ?? [{ pricingSetting: data?.pricingSetting, pliValue: data?.pliValue }]
    );
  }, [node, form]);

  return (
    <Flex className="absolute inset-0 bg-black/5 z-10 items-center justify-center">
      <div
        className="p-4 rounded-lg w-[600px]"
        style={{ background: token.colorBgBase, maxHeight: 'calc(100% - 10px)', overflowY: 'auto' }}
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={onAdd}
          // initialValues={{ actions: [{ pricingSetting: node.data.data.pricingSetting }] }}
        >
          <Form.List name="actions">
            {(actions, { add: addAction, remove }) => (
              <>
                <Flex className="items-center justify-between mb-3">
                  <Title level={4}>Actions</Title>

                  <Button type="text" icon={<PlusOutlined />} onClick={() => addAction()}>
                    Add
                  </Button>
                </Flex>
                <Flex
                  vertical
                  gap={12}
                  className="pr-2"
                  style={{ maxHeight: 'calc(100vh - 330px - 64px - 64px)', overflow: 'auto' }}
                >
                  {map(actions, (act, actIdx) => (
                    <div key={`actions-${act.name}`} style={{ border: '1px solid #ccc' }} className="rounded-lg p-2">
                      <Flex className="justify-between items-center mb-2">
                        <Title>Action {actIdx + 1}</Title>
                        <Button
                          disabled={actIdx == 0}
                          type="text"
                          icon={<DeleteOutlined />}
                          onClick={() => remove(actIdx)}
                        />
                      </Flex>
                      <FormItemsRenderer
                        fields={getPriceProfileCriteriaMetaData({
                          selectionMap: selectOptionsQuery.data,
                          priceProfileType,
                          pricingSetting: currentActions[actIdx]?.pricingSetting
                        })
                          .filter((f) => f.isEditable && !['operator', 'value'].includes(f.name as string))
                          .map((f) => ({ ...f, name: [actIdx, f.name as string], span: 12 }))}
                      />

                      {currentActions[actIdx]?.pricingSetting === 'price_recipe' && (
                        <div className="mt-3 ">
                          <DndProvider backend={HTML5Backend}>
                            <Form.List name={[act.name, 'configurations']}>
                              {(fields, configOpt) => {
                                return (
                                  <>
                                    <Flex className="justify-between items-center">
                                      <Title className="mb-2">Price Recipe Configuration</Title>
                                      <Button icon={<PlusOutlined />} onClick={() => configOpt.add()} type="text">
                                        Add
                                      </Button>
                                    </Flex>
                                    {map(fields, (field, index) => (
                                      <div className="mb-3" key={field.key}>
                                        <DraggableCard
                                          index={index}
                                          id={field.name}
                                          onMove={(from, to) => configOpt.move(from, to)}
                                        >
                                          <Flex
                                            className="gap-2 items-center rounded-lg p-2 bg-slate-100"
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
                                                      selectOptionsQuery.data?.[
                                                        SelectionNames.Setup.PriceRecipe.category
                                                      ] || [],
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
                                                        SelectionNames.Setup.PriceRecipe.category_type
                                                      ],
                                                      (item: any) =>
                                                        item?.selectId?.startsWith(
                                                          currentActions[actIdx]?.configurations?.[index]
                                                            ?.priceSetting + '_'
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
                                              onClick={() => configOpt.remove(field.name)}
                                              className="translate-y-[10px]"
                                            />
                                          </Flex>
                                        </DraggableCard>
                                      </div>
                                    ))}
                                  </>
                                );
                              }}
                            </Form.List>
                          </DndProvider>
                        </div>
                      )}
                    </div>
                  ))}
                </Flex>
              </>
            )}
          </Form.List>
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

export default ActionModal;
