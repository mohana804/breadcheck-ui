import React, { useEffect } from 'react';

import { DeleteOutlined, DragOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Form } from 'antd';
import { map } from 'lodash';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import DraggableCard from '@/components/common/DraggaleCard';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { Mode } from '@/types/modal';

type Props = {
  open: boolean;
  mode?: Mode;
  editedData: any;
  onClose: () => any;
};
const ConnectorMapperConfigModal: React.FC<Props> = ({ open, mode, editedData, onClose }) => {
  const [groupForm] = Form.useForm();

  useEffect(() => {
    groupForm.setFieldsValue({
      groups: [
        { name: 'model', displayName: 'Model', sequence: 1 },
        { name: 'sellingFrequency', displayName: 'Selling Frequency', sequence: 2 },
        { name: 'tags', displayName: 'Tags', sequence: 3 }
      ]
    });
  }, [groupForm]);

  const handleSubmit = ({ groups }: any) => {
    console.log({ groups });
  };

  return (
    <Modal
      title={generateModalTitle(['Price Group', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
      open={open}
      okText="Save"
      onCancel={onClose}
      onOk={groupForm.submit}
    >
      <Title className="mb-3">Price Groups</Title>
      <DndProvider backend={HTML5Backend}>
        <Form layout="vertical" form={groupForm} onFinish={handleSubmit}>
          <Form.List name="groups">
            {(fields, { add, remove, move }) => {
              return (
                <>
                  {map(fields, (field, index) => (
                    <div className="mb-3" key={field.key}>
                      <DraggableCard index={index} id={field.name} onMove={(from, to) => move(from, to)}>
                        <Flex className="items-center gap-3 rounded p-3 border border-solid border-neutral-200">
                          <div className="flex-1">
                            <FormItemsRenderer
                              fields={[
                                {
                                  label: 'Name',
                                  name: [field.name, 'name'],
                                  type: FieldDataTypes.input,
                                  isEditable: true,
                                  isViewable: true,
                                  span: 8
                                },
                                {
                                  label: 'Display Name',
                                  name: [field.name, 'displayName'],
                                  type: FieldDataTypes.input,
                                  isEditable: true,
                                  isViewable: true,
                                  span: 8
                                },
                                {
                                  label: 'Sequence',
                                  name: [field.name, 'sequence'],
                                  type: FieldDataTypes.inputNumber,
                                  isEditable: true,
                                  isViewable: true,
                                  span: 8
                                }
                              ]}
                            />
                          </div>
                          <Button icon={<DragOutlined />} type="text" />
                          <Button icon={<DeleteOutlined />} onClick={() => remove(field.name)} type="text" />
                        </Flex>
                      </DraggableCard>
                    </div>
                  ))}
                  <Button icon={<PlusCircleOutlined />} onClick={() => add()} className="w-full">
                    Add new
                  </Button>
                </>
              );
            }}
          </Form.List>
        </Form>
      </DndProvider>
    </Modal>
  );
};

export default ConnectorMapperConfigModal;
