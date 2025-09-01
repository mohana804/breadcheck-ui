'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Form as AntForm, Flex, Table } from 'antd';
import { filter, find, isEmpty, map, startCase, uniqBy } from 'lodash';
import { Edge, getOutgoers, Node, NodeMouseHandler } from 'reactflow';

import { getListPriceMetadata, getVariableOrUsageMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import ConditionFlow, { ConditionFlowRef } from '@/components/common/reactFlow/conditionFlow/ConditionFlow';
import { AddConditionClickHandler } from '@/components/common/reactFlow/conditionFlow/type';
import { ApiPathNames } from '@/constants/entity';
import {
  useGetAllContractsQuery,
  useGetAllCrmObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { Mode } from '@/types/modal';

import ActionModal from './ActionModal';
import ConditionModal from './ConditionModal';

type Props = {
  mode?: Mode;
  editedData?: any;
  priceProfile?: any;
  open: boolean;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const StepsModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmit, priceProfile } = props;
  const isVariableOrUsage = React.useMemo(
    () => priceProfile.data.type === 'cost' && priceProfile.data.subType === 'variable/Usage',
    [priceProfile]
  );

  const [form] = AntForm.useForm<any>();
  const pricingMethod = AntForm.useWatch('pricingMethod', form);
  const conditionFlowRef = useRef<ConditionFlowRef>(null);

  const [formItems, setFormItems] = useState<any[]>([]);
  const [openActionModal, setOpenActionModal] = useState<Node>();
  const [openConditionModal, setOpenConditionModal] = useState<any>();
  const [currentNodeState, setCurrentNodeState] = useState<{
    node: Node;
    sourceNode: Node;
    edge: Edge;
  }>();

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  const allAccountsQuery: any = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allProfilesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.priceProfile });
  const allProductFamilyQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productFamily });

  const getScopeValues = (scope: string) => {
    switch (scope) {
      case 'contract':
        return allContractsQuery;
      case 'account':
        return allAccountsQuery;
    }
  };

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue({
        ...editedData?.data
      });
    }
  }, [editedData, form]);

  useEffect(() => {
    if (!isVariableOrUsage && (allContractsQuery.isSuccess || selectOptionsQuery.isSuccess)) {
      const metadata = getListPriceMetadata(
        editedData?.data,
        selectOptionsQuery.data,
        getScopeValues(editedData?.data?.scope),
        priceProfile?.data?.type,
        filter(allProfilesQuery.data, (p: any) => p.isStandard && p.type === 'price')?.[0]
        // editedData?.data?.sequence
      );
      const editFields = filter(metadata, (e: any) => e?.isEditable && e?.isViewable);
      setFormItems(editFields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allContractsQuery, editedData, selectOptionsQuery, isVariableOrUsage]);

  useEffect(() => {
    if (isVariableOrUsage) {
      setFormItems(getVariableOrUsageMetadata(uniqBy(allProductFamilyQuery.data, 'name'), pricingMethod));
    }
  }, [isVariableOrUsage, allProductFamilyQuery, pricingMethod]);

  const handleSubmit = (values: any) => {
    let payload = {
      ...values,
      productFamily:
        values.pricingMethod === 'productFamily'
          ? find(allProductFamilyQuery.data, (family) => family.id === values.scopeValue)?.name
          : null,
      conditionFlow: { nodes: conditionFlowRef.current?.nodes, edges: conditionFlowRef.current?.edges },
      priceProfileSettings: map(values.priceProfileSettings, (m, idx) => ({
        ...m,
        sequence: idx + 1,
        priceProfileRecipes: map(m.priceProfileRecipes, (i, rIdx) => ({ ...i, sequence: rIdx + 1 }))
      }))
    };
    console.log({ values, payload });
    onSubmit(payload);
    form.resetFields();
  };

  const onValuesChange = (changedValues: any, values: any) => {
    if (!isVariableOrUsage) {
      const metadata = getListPriceMetadata(
        values,
        selectOptionsQuery.data,
        getScopeValues(values.scope),
        priceProfile?.data?.type,
        filter(allProfilesQuery.data, (p: any) => p.isStandard && p.type === 'price')?.[0]
        // editedData?.data?.sequence
      );
      const editFields = filter(metadata, (e: any) => e?.isEditable && e?.isViewable);
      if (changedValues.scope) form.setFieldValue('scopeValue', null);
      setFormItems(editFields);
    }
  };

  const handleAddConditionClick: AddConditionClickHandler = (params) => {
    setCurrentNodeState(params);
    setOpenConditionModal({});
  };

  const handleCloseActionModal = () => setOpenActionModal(undefined);
  const handleCloseConditionModal = () => setOpenConditionModal(false);

  const renderPriceRecipeConfigurationTable = (configurations: any[]) => (
    <div className="flex-1">
      <Table
        pagination={false}
        dataSource={map(configurations, (item) => ({ ...item, key: item.priceSetting }))}
        columns={[
          {
            title: 'Price Setting',
            dataIndex: 'priceSetting',
            key: 'priceSetting'
          },
          {
            title: 'Price Type',
            dataIndex: 'priceType',
            key: 'priceType'
          }
        ]}
      />
    </div>
  );

  const handleAddCondition = (vals: any) => {
    if (currentNodeState) {
      console.log({ vals });
      const conditionObject = {
        object: `${startCase(vals.pricingSetting)} ${vals.pliValue ? `.${vals.pliValue}` : ''}`,
        operator: vals.operator,
        value: vals.value
      };
      const resultString = `Use ${startCase(vals.pricingSetting)} ${vals.pliValue ? `.${vals.pliValue}` : ''}`;

      if (openConditionModal.node && conditionFlowRef.current) {
        const outgoers = getOutgoers(
          openConditionModal.node,
          conditionFlowRef.current.nodes || [],
          conditionFlowRef.current.edges || []
        );
        const resultNode = outgoers.find((n) => n.type == 'result');
        if (resultNode) {
          resultNode.data.label =
            vals.pricingSetting === 'price_recipe' && !isEmpty(vals.configurations)
              ? renderPriceRecipeConfigurationTable(vals.configurations)
              : resultString;

          conditionFlowRef.current.setNodes((prev) =>
            prev.map((n) => {
              if (n.id === resultNode.id) return { ...resultNode };
              if (n.id === openConditionModal.node.id)
                return {
                  ...openConditionModal.node,
                  data: {
                    ...openConditionModal.node.data,
                    data: { ...vals, nodeId: currentNodeState.node.id },
                    label: { ...conditionObject }
                  }
                };
              return n;
            })
          );
        }
      } else
        conditionFlowRef.current?.onAddCondition({
          condition: {
            data: {
              ...vals,
              nodeId: currentNodeState.node.id
            },
            if: conditionObject,
            then:
              vals.pricingSetting === 'price_recipe' && !isEmpty(vals.configurations)
                ? renderPriceRecipeConfigurationTable(vals.configurations)
                : resultString
            // false:
            //   vals.pricingSetting == 'PLI' && vals.pliValue !== 'listPrice' ? 'Use Previous Price Point' : undefined
          },
          ...currentNodeState
        });
      handleCloseConditionModal();
    }
  };

  const handleNodeClick: NodeMouseHandler = (event, node) => {
    if (node.type === 'condition') {
      console.log(node);
      setOpenConditionModal({ ...node.data.data, node });
    } else if (node.type == 'result') {
      setOpenActionModal(node);
    }
  };

  const renderResultLabel = (node: Node) => {
    const data = node.data.data;
    const actions = data?.actions ?? [{ pricingSetting: data?.pricingSetting, pliValue: data?.pliValue }];
    return (
      <Flex vertical>
        {map(actions, (action) =>
          action.pricingSetting === 'price_recipe' && !isEmpty(action.configurations) ? (
            <div>
              <span className="mb-2">● Price Recipe Configurations</span>
              {renderPriceRecipeConfigurationTable(action.configurations)}
            </div>
          ) : (
            <span>● {`Use ${startCase(action.pricingSetting)} ${action.pliValue ? `.${action.pliValue}` : ''}`}</span>
          )
        )}
      </Flex>
    );
  };

  const handleEditActions = ({ actions }: any) => {
    console.log({ actions });
    if (conditionFlowRef.current && openActionModal) {
      const { nodes, setNodes } = conditionFlowRef.current;
      const resultNode = find(nodes, (n) => n.id == openActionModal.id);
      if (resultNode) {
        resultNode.data = {
          ...resultNode.data,
          data: { ...resultNode.data.data, actions }
        };
        resultNode.data.label = renderResultLabel(resultNode);

        console.log({ resultNode });
        setNodes((prev) => prev.map((n) => (n.id == resultNode.id ? { ...resultNode } : n)));
        handleCloseActionModal();
      }
    }
  };

  return (
    <ModalForm
      title={generateModalTitle([editedData?.data.pricePoint, 'Edit'])}
      width={isVariableOrUsage ? 500 : undefined}
      fields={formItems}
      form={form}
      mode={mode}
      open={open}
      onCancel={onClose}
      onSubmit={handleSubmit}
      onValuesChange={onValuesChange}
      // style={modalStyle}
      // mask={false}
      maskClosable={true}
      {...(editedData?.data.pricePoint !== 'Net Price' && { primaryActionLabel: 'Next' })}
    >
      {!isVariableOrUsage && (
        <div className="w-full mt-3 relative rounded-lg overflow-hidden" style={{ height: 'calc(100vh - 330px)' }}>
          {openConditionModal && (
            <ConditionModal
              initialVals={openConditionModal}
              priceProfileType={priceProfile?.data?.type}
              onCancel={handleCloseConditionModal}
              onAdd={handleAddCondition}
            />
          )}
          {openActionModal && (
            <ActionModal
              node={openActionModal}
              priceProfileType={priceProfile?.data?.type}
              onCancel={handleCloseActionModal}
              onAdd={handleEditActions}
            />
          )}
          <ConditionFlow
            ref={conditionFlowRef}
            initialNodes={map(editedData.data?.conditionFlow?.nodes, (n) => {
              if (n.type === 'result') {
                return {
                  ...n,
                  data: { ...n.data, label: renderResultLabel(n) }
                };
              }

              return n;
            })}
            initialEdges={editedData.data?.conditionFlow?.edges}
            onClickNode={handleNodeClick}
            onAddConditionClick={handleAddConditionClick}
          />
        </div>
      )}
      {/* <AntForm.List name={'priceProfileSettings'}>
        {(fields, { remove, add, move }) => (
          <Flex vertical gap={8} style={{ backgroundColor: token.colorBgContainer }} className="rounded-md p-3">
            <Flex justify="space-between" align="center">
              <Text level={2} style={{ color: token.colorPrimary }}>
                Settings
              </Text>
            </Flex>
            <DndProvider backend={HTML5Backend}>
              {fields.map((field, index) => (
                <DraggableCard key={field.key} index={index} id={field.name} onMove={(from, to) => move(from, to)}>
                  <CollapseBox
                    title={
                      <span className="text-sm leading-[200%]">
                        {startCase(form.getFieldValue(['priceProfileSettings', field.name, 'pricingSetting'])) ||
                          `Setting ${field.name + 1}`}
                      </span>
                    }
                    showOnLeft={true}
                    defaultValue={true}
                    icon={
                      <Tooltip title="Delete">
                        <Button
                          shape="circle"
                          type="text"
                          icon={<DeleteOutlined />}
                          onClick={(event) => {
                            event.stopPropagation();
                            remove(field.name);
                          }}
                        />
                      </Tooltip>
                    }
                  >
                    <ProfileMethod
                      infoForm={form}
                      fieldName={field.name}
                      criteriaName={'priceProfileSettings'}
                      priceProfileType={priceProfile?.data?.type}
                    />
                  </CollapseBox>
                </DraggableCard>
              ))}
            </DndProvider>
            <Button
              icon={<PlusCircleOutlined />}
              className="w-full"
              type="primary"
              disabled={false}
              onClick={() => add()}
            >
              Add Setting
            </Button>
          </Flex>
        )}
      </AntForm.List> */}
    </ModalForm>
  );
};

export default StepsModalForm;
