'use client';
import React, { useState, useEffect } from 'react';

import { DragOutlined, PlusCircleOutlined, RightOutlined } from '@ant-design/icons';
import { Button, Col, Collapse, Form, Row, Space, theme } from 'antd';
import { filter, find, isEmpty, map } from 'lodash';
import { usePathname } from 'next/navigation';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import styled from 'styled-components';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import StepButtons from '@/components/common/StepButtons';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useUpsertProductKitMutation, useGetProductKitByIdQuery, useGetAllSetupObjectsQuery } from '@/redux/actions';
import { IProduct } from '@/types/setup/product';

const StyledCollapse = styled(Collapse)`
  margin-bottom: 16px;
`;

type Props = {
  product: IProduct;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  onCancel: () => any;
};

const KitGroupStep: React.FC<Props> = ({ onCancel, product, setStep }) => {
  const pathname = usePathname();
  const { token } = theme.useToken();
  const [kitGroupsForm] = Form.useForm();
  const [kitProducts, setKitProducts] = useState<any>([]);
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const productKitByIdQuery = useGetProductKitByIdQuery(product?.id, {
    skip: !product?.id,
    refetchOnMountOrArgChange: true
  });
  const [upsertKit] = useUpsertProductKitMutation();

  useEffect(() => {
    if (allProductsQuery?.data) {
      setKitProducts(filter(allProductsQuery.data, (productItem) => productItem.type?.toLowerCase() === 'salesitem'));
    }
  }, [allProductsQuery]);

  useEffect(() => {
    if (!isEmpty(productKitByIdQuery?.data?.optionGroups)) {
      kitGroupsForm.setFieldValue(
        'ogs',
        map(productKitByIdQuery?.data?.optionGroups, (og) => ({
          name: og.name,
          productId: map(og.options, (option) => option.id)
        }))
      );
    }
  }, [kitGroupsForm, productKitByIdQuery]);

  // eslint-disable-next-line
  const handleAddStep = (add: (defaultValue?: any, insertIndex?: number | undefined) => void) => {
    console.log(add);

    //add({ object: targetObjFormVal });
    add();
  };

  const handleSubmit = async () => {
    console.log(kitGroupsForm.getFieldValue('ogs'));
    const payload = {
      id: product.id,
      name: product.name,
      type: 'Kit',
      optionGroups: map(kitGroupsForm.getFieldValue('ogs'), (og) => {
        return {
          name: og.name,
          type: 'OptionGroup',
          options: map(og?.productId, (productId) => {
            return find(allProductsQuery?.data, (product) => product.id === productId);
          })
        };
      })
    };
    await upsertKit(payload);
    dispatchResponseMessage({
      response: '',
      entity: 'Kit',
      messageType: 'info',
      name: '',
      infoMessage: <>Product kit upserted!</>
    });
    allProductsQuery.refetch();
    if (pathname === RouteNames.Setup.product) {
      onCancel();
    } else {
      setStep((prev) => prev + 1);
    }
  };

  // eslint-disable-next-line no-unused-vars
  const genExtra = (_remove: any, _name: number) => {
    return null;
  };

  return (
    <>
      <DndProvider backend={HTML5Backend}>
        <Form form={kitGroupsForm} fields={[]} onFinish={handleSubmit}>
          <Form.List name="ogs">
            {(ogs, { add, remove }) => (
              <>
                {ogs.map((field, index) => (
                  <>
                    <StyledCollapse
                      expandIcon={({ isActive }) => (
                        <Space>
                          <DragOutlined />
                          <RightOutlined rotate={isActive ? 90 : 0} />
                        </Space>
                      )}
                      collapsible="header"
                      defaultActiveKey={['1']}
                      items={[
                        {
                          key: '1',
                          label: `Group ${index + 1}`,
                          extra: genExtra(remove, field.name),
                          children: (
                            <>
                              <>
                                <Row key={index}>
                                  <Col span={6}>
                                    <GenericFormItem
                                      hideLabel
                                      field={{
                                        cellClass: 'name-cell',
                                        name: [index, 'name'],
                                        type: FieldDataTypes.input,
                                        hide: false,
                                        isEditable: true,
                                        rules: [{ required: true }],
                                        isViewable: true,
                                        label: 'Name',
                                        placeholder: 'Enter Group Name',
                                        minWidth: 260,
                                        span: 12
                                      }}
                                      index={index}
                                    />
                                  </Col>
                                  <Col span={12} offset={1}>
                                    <GenericFormItem
                                      field={{
                                        cellClass: 'name',
                                        name: [index, 'productId'],
                                        type: FieldDataTypes.picklist,
                                        hide: true,
                                        isEditable: true,
                                        isViewable: true,
                                        label: 'Products',
                                        options: kitProducts,
                                        optionsKeyField: 'id',
                                        optionsNameField: 'name',
                                        span: 12,
                                        size: 'large'
                                      }}
                                      select={{
                                        mode: 'multiple'
                                      }}
                                    />
                                  </Col>
                                </Row>
                              </>
                            </>
                          )
                        }
                      ]}
                    />
                  </>
                ))}
                <Button
                  block
                  type="dashed"
                  icon={<PlusCircleOutlined />}
                  onClick={add}
                  style={{ color: token.colorPrimary, background: token.colorPrimaryBg }}
                  className="mt-3"
                >
                  Add Group
                </Button>
              </>
            )}
          </Form.List>
        </Form>
        <StepButtons
          onBack={() => setStep((prev) => prev - 1)}
          //onNext={() => setStep((prev) => prev + 1)}
          onNext={handleSubmit}
          onCancel={onCancel}
        />
      </DndProvider>
    </>
  );
};

export default KitGroupStep;
