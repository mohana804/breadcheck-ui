'use client';
import React, { useEffect, useState } from 'react';

import { MinusSquareFilled, PlusSquareFilled } from '@ant-design/icons';
import { Alert, Col, Flex, Form, Row, theme } from 'antd';
import { filter, find, flatMap, includes, isEmpty, map, some, startCase, sum, uniqBy } from 'lodash';
import styled from 'styled-components';

import Loading from '@/components/common/loading/Loading';
import StepButtons from '@/components/common/StepButtons';
import { Text } from '@/components/custom/Typography';
import { mapEntityIcon } from '@/helpers/common/icon';
import useCatalog from '@/hooks/useCatalog';
import { ILineItem } from '@/types/catalog';
import { ISubscriptionPLI } from '@/types/setup/priceListItem';

import FeatureXAttributeItems from './FeatureXAttributeItems';
import { mapSelectedOptions } from '../helper';

const QuantityIcon = styled('div')`
  font-size: 18px;
  cursor: pointer;

  svg {
    color: ${(props) => props.theme.antd.colorIcon};
  }
`;

const SiderBox = styled('div')`
  padding-block: 12px;
  border-bottom: 1px dashed ${(props) => props.theme.antd.colorBorderSecondary};
`;

type Props = {
  addedLineItems: ILineItem[];
  addedFeatureGroup: any;
  allFeaturesByFeatureGroup: any;
  onCancel: () => any;
};

const FeatureXAttributesConfig: React.FC<Props> = ({
  addedLineItems,
  addedFeatureGroup,
  allFeaturesByFeatureGroup,
  onCancel
}) => {
  const [form] = Form.useForm();
  const { token } = theme.useToken();
  const { repriceLineItems, deleteBagItems, deleting, fetching, configedLineItem } = useCatalog();

  const formValues = Form.useWatch([], form);

  const [addons, setAddons] = useState<any[]>([]);
  const [features, setFeatures] = useState<any[]>([]);
  const [selectedAddons, setSelectedADdons] = useState<any[]>([]);
  const [orders, setOrders] = useState<{ attributes: any[]; addons: any[] }>({ attributes: [], addons: [] });
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (configedLineItem) setQuantity(configedLineItem.quantity);
  }, [configedLineItem]);

  useEffect(() => {
    // console.log(allFeaturesByFeatureGroup);
    if (allFeaturesByFeatureGroup) {
      const { rows, addOnRows, addOnPLIs } = allFeaturesByFeatureGroup;
      const includedAddons = filter(addOnRows, (addon) =>
        includes(addon.associatedFGIds, addedFeatureGroup.featureGroupId)
      ).map((addon) => ({
        ...addon,
        pli: find(addOnPLIs, (pli: ISubscriptionPLI) => pli.productId === addon.featureId)
      }));
      const includedFeatures: any[] = filter(rows, (feature) =>
        includes(feature.associatedFGIds, addedFeatureGroup.featureGroupId)
      );
      setAddons(includedAddons);
      setFeatures(includedFeatures);
      setSelectedADdons(includedAddons);
    }
    // console.log({ _featuresAttributeMapping });
  }, [allFeaturesByFeatureGroup, addedFeatureGroup]);

  useEffect(() => {
    if (allFeaturesByFeatureGroup) {
      const { rows, addOnRows, addOnPLIs } = allFeaturesByFeatureGroup;
      let allAGs = uniqBy(flatMap(map(allFeaturesByFeatureGroup.customizableAGs, (e) => e.attributeGroups)), 'id');

      const _orders: { attributes: any[]; addons: any[] } = { attributes: [], addons: [] };
      map(formValues, (e, featureId) => {
        const findFeature = find(rows, (row) => row.featureId === featureId);
        const findAddon = find(addOnRows, (row) => row.featureId === featureId);
        const attributeMapping = mapSelectedOptions(e, allAGs);
        if (findFeature) {
          _orders.attributes.push({
            ...findFeature,
            attributeMapping: isEmpty(attributeMapping) ? null : attributeMapping
          });
        } else if (findAddon && some(selectedAddons, (_f) => _f.featureId === findAddon.featureId)) {
          _orders.addons.push({
            ...findAddon,
            pli: find(addOnPLIs, (pli: ISubscriptionPLI) => pli.productId === findAddon.featureId),
            attributeMapping: isEmpty(attributeMapping) ? null : attributeMapping
          });
        }
      });

      setOrders({ ..._orders });
    }
  }, [formValues, allFeaturesByFeatureGroup, selectedAddons]);

  const handleSubmit = async () => {
    const allOrders = flatMap(orders);

    const deletedAddons = filter(
      addedLineItems,
      (item) => item.isAddOn && !some(selectedAddons, (selected) => selected.featureId === item.productId)
    );

    const repricedLineItems: ILineItem[] = map(addedLineItems, (item) => {
      if (item.parentProductId) {
        const attributeGroupMap: any = find(allOrders, (order) => order.featureId === item.productId)?.attributeMapping;
        return { ...item, attributeGroupMap: JSON.stringify(attributeGroupMap) };
      } else {
        console.log({ item, quantity });
        return { ...item, quantity };
      }
    });

    console.log({ repricedLineItems, deletedAddons });
    if (!isEmpty(deletedAddons)) {
      await deleteBagItems(deletedAddons);
    }
    const lineItems = filter(
      repricedLineItems,
      (repricedItem) => !some(deletedAddons, (deleted) => deleted.id === repricedItem.id)
    );
    await repriceLineItems({ lineItems });
    onCancel();
  };

  return (
    <div className="w-full">
      <Row gutter={12} className="mb-6">
        <Col span={16}>
          {addedFeatureGroup?.featureGroupName && (
            <Alert
              type="success"
              showIcon
              className="mb-4"
              message={`${addedFeatureGroup.featureGroupName} is added to your bag`}
            />
          )}

          {(deleting || fetching) && <Loading />}
          <Form form={form} onFinish={handleSubmit} layout="vertical">
            {!isEmpty(features) && (
              <FeatureXAttributeItems
                form={form}
                featureGroupId={addedFeatureGroup.featureGroupId}
                features={features}
              />
            )}
            {!isEmpty(addons) && (
              <FeatureXAttributeItems
                form={form}
                selection
                features={addons}
                selectedAddons={selectedAddons}
                featureGroupId={addedFeatureGroup.featureGroupId}
                setSelectedAddons={setSelectedADdons}
              />
            )}
          </Form>
        </Col>

        <Col span={8}>
          <Flex vertical gap={16}>
            <div
              className="px-3 py-2"
              style={{
                color: token.colorPrimary,
                background: token.colorPrimaryBg,
                borderBottom: `1px solid ${token.colorBorder}`
              }}
            >
              <Text level={2}>Your orders</Text>
            </div>

            <Flex vertical className="px-3 bg-white">
              <Flex
                gap={12}
                className="py-3 items-center"
                style={{ borderBottom: `1px dashed ${token.colorBorderSecondary}` }}
              >
                {mapEntityIcon({ entity: 'featureX', size: 20, token })}
                <Flex flex={1} className="justify-between">
                  <Flex vertical>
                    <Text>{addedFeatureGroup.featureGroupName}</Text>
                    <Text style={{ color: token.colorTextDescription }}>
                      ${addedFeatureGroup.featureGroupPLI?.listPrice}/
                      {addedFeatureGroup.featureGroupPLI?.sellingFrequency}
                    </Text>
                  </Flex>
                  <Flex vertical align="end">
                    ${addedFeatureGroup.featureGroupPLI?.listPrice}
                    <Flex gap={8}>
                      <QuantityIcon onClick={() => setQuantity((prev) => (prev > 0 ? prev - 1 : prev))}>
                        <MinusSquareFilled />
                      </QuantityIcon>
                      <Flex className="w-5 justify-center items-center">{quantity}</Flex>
                      <QuantityIcon onClick={() => setQuantity((prev) => prev + 1)}>
                        <PlusSquareFilled />
                      </QuantityIcon>
                    </Flex>
                  </Flex>
                </Flex>
              </Flex>
              {map(orders, (group, name) =>
                !isEmpty(group) ? (
                  <SiderBox key={name}>
                    <Text>{startCase(name)}</Text>
                    {group.map((feature) => (
                      <Flex
                        key={feature.featureId}
                        justify="space-between"
                        style={{ color: token.colorTextDescription }}
                      >
                        <Flex vertical>
                          <Text>{feature.featureName}</Text>
                          {feature?.pli && (
                            <Text>
                              (${feature?.pli?.listPrice}/{feature?.pli?.sellingFrequency})
                            </Text>
                          )}
                        </Flex>
                        <Text>
                          {feature.attributeMapping
                            ? feature?.attributeMapping[0]?.attributes[0]?.attributeValues[0]?.name
                            : 'True'}
                        </Text>
                      </Flex>
                    ))}
                  </SiderBox>
                ) : (
                  <></>
                )
              )}
              <SiderBox className="py-3">
                <Flex justify="space-between">
                  <Text>Total Selected Items</Text>
                  <Text>{quantity}</Text>
                </Flex>
                <Flex justify="space-between">
                  <Text>Sub-total</Text>
                  <Text>${quantity * addedFeatureGroup.featureGroupPLI?.listPrice}</Text>
                </Flex>
              </SiderBox>
              {!isEmpty(selectedAddons) && (
                <SiderBox className="py-3">
                  <Flex justify="space-between">
                    <Text>Total Selected Addons</Text>
                    <Text>{selectedAddons.length}</Text>
                  </Flex>
                  <Flex justify="space-between">
                    <Text>Total Addons Fee</Text>
                    <Text>${sum(selectedAddons.map((addon: any) => addon?.pli?.listPrice))}</Text>
                  </Flex>
                </SiderBox>
              )}
            </Flex>
          </Flex>
        </Col>
      </Row>
      <StepButtons onCancel={onCancel} onNext={form.submit} nextText="Save" loading={deleting || fetching} />
    </div>
  );
};

export default FeatureXAttributesConfig;
