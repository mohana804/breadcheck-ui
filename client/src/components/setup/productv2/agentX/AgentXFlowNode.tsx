/* eslint-disable no-unused-vars */
import React from 'react';

import { Button, Flex, Tooltip } from 'antd';
import { find } from 'lodash';
import { TbEdit, TbLetterA, TbLetterM, TbLink } from 'react-icons/tb';
import { getOutgoers, Handle, NodeProps, Position, useReactFlow } from 'reactflow';

import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetAllMetabenchObjectsQuery, usePostSetupObjectMutation } from '@/redux/actions';
import { IPriceProduct, ProductModelType, ProductType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

import { AddAgentXFlowNodeParams } from './AgentXFlowModal';
import { NODE_WIDTH } from './constants';
import { MinimalProductModalProps } from '../../productv2';
import { isProductType } from '../../productv2/helper';

export type AgentXFlowNodeData = IPriceProduct & { template?: IGroupTemplate };
export type AgentXFlowNodeProps = (AgentXFlowNodeData | { name: string; nonProduct: boolean }) & {
  addNode: (params: AddAgentXFlowNodeParams) => void;
  openModal: (params: { product?: MinimalProductModalProps }) => void;
  updateNode: (id: string, data: AgentXFlowNodeData) => void;
};
export const AgentXFlowNode: React.FC<NodeProps<AgentXFlowNodeProps>> = ({ data, ...nodeProps }) => {
  const { getNode, getNodes, getEdges } = useReactFlow<AgentXFlowNodeData>();
  // STATES
  const isNonProduct = 'nonProduct' in data;

  // QUERIES
  const currenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const [postSetupObject] = usePostSetupObjectMutation();

  // EFFECTS
  // METHODS
  const onEdit = () => {
    data.openModal({
      product: {
        data: isNonProduct ? undefined : data,
        hiddenFields:
          isNonProduct || data.priceListItem.priceType === ProductType.AgentX
            ? ['productType']
            : ['model', 'currencyId', 'sellingFrequency'],
        productTypes: isNonProduct ? [{ selectValue: ProductType.AgentX, displayName: ProductType.AgentX }] : undefined,
        initialValues: isNonProduct
          ? {
              hasPricing: true,
              model: ProductModelType.Consumption,
              hasattributes: true,
              productType: ProductType.AgentX,
              sellingFrequency: 'oneTime',
              currencyId: find(currenciesQuery.data, ({ currencyIsoCode }) => currencyIsoCode === 'USD')?.id
            }
          : undefined,
        onDataChange: ({ product, priceListItem, template }) => {
          if (!product || !priceListItem) return;

          const mustHaveTemplate =
            ![ProductType.AgentX, ProductType.AgentOffering].includes(priceListItem.productType as ProductType) ||
            !!template;
          if (mustHaveTemplate) {
            data.updateNode(nodeProps.id, { product, priceListItem, template });
          }
        }
      }
    });
  };

  const onAssociate = () => {
    console.log({ data });
    if (isNonProduct || !data.template) return;

    const isAgentX = isProductType(data.priceListItem.productType, ProductType.AgentX);

    data.openModal({
      product: {
        hiddenFields: ['model', 'currencyId', 'sellingFrequency'],
        productTypes: isAgentX
          ? [
              { selectValue: ProductType.AgentOffering, displayName: 'Agent Offering' },
              { selectValue: ProductType.AgentAction, displayName: 'Agent Action' }
            ]
          : [{ selectValue: ProductType.AgentAction, displayName: 'Agent Action' }],
        initialValues: {
          hasPricing: true,
          model: ProductModelType.Consumption,
          productType: isAgentX ? ProductType.AgentOffering : ProductType.AgentAction
        },
        onCancel: async (params) => {
          const { product, priceListItem, template } = params;
          if (!product || !priceListItem) return data.openModal({});
          const childIsAgentOffering = isProductType(priceListItem.productType, ProductType.AgentOffering);
          let response: any;
          console.log({ childIsAgentOffering });
          if (childIsAgentOffering) {
            console.log({
              parentId: data.template!.id,
              childId: template!.id,
              parentObject: ProductType.AgentX,
              childObject: ProductType.AgentOffering
            });
            response = await postSetupObject({
              pathName: ApiPathNames.Setup.groupAssociation,
              payload: [
                {
                  parentId: data.template!.id,
                  childId: template!.id,
                  parentObject: ProductType.AgentX,
                  childObject: ProductType.AgentOffering
                }
              ]
            });
          } else {
            const sourceNode = getNode(nodeProps.id);
            const nodes = getNodes();
            const edges = getEdges();
            if (!sourceNode) return;
            const outgoers = getOutgoers(sourceNode, nodes, edges);
            response = await postSetupObject({
              pathName: ApiPathNames.Setup.featureOffering,
              payload: {
                name: data.template!.name,
                groupTemplateId: data.template!.id,
                featureIds: [product.id, ...outgoers.map((n) => n.data.product.id)]
              }
            });
          }
          const associateSuccess = dispatchResponseMessage({ response, entity: 'Associations' });
          if (associateSuccess) data.addNode({ source: data, target: { product, priceListItem, template } });
          data.openModal({});
        }
      }
    });
  };

  return (
    <React.Fragment>
      {/* {modalState.attributes && <ProductAtrributesModal {...modalState.attributes} onCancel={onCloseModal} />} */}

      <div
        className={`relative p-3 w-[${NODE_WIDTH}px] bg-white shadow-lg rounded-lg`}
        style={{ border: '1px solid #cccc' }}
      >
        {isNonProduct ? data.name : data.product.name}
        <Buttons
          onEdit={onEdit}
          // onMatrix={!isNonProduct && data.priceListItem.rateMatrixEnabled ? onMatrix : undefined}
          // onAttribute={!isNonProduct && data.product.hasattributes ? onAttribute : undefined}
          onAssociate={
            !isNonProduct &&
            [ProductType.AgentX, ProductType.AgentOffering].includes(data.priceListItem.productType as ProductType)
              ? onAssociate
              : undefined
          }
        />
      </div>

      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </React.Fragment>
  );
};

const Buttons: React.FC<{
  onEdit?: () => void;
  onMatrix?: () => void;
  onAttribute?: () => void;
  onAssociate?: () => void;
}> = ({ onEdit, onMatrix, onAttribute, onAssociate }) => {
  const iconSize = 14;

  const getButtons = () => {
    const btns: { name: string; icon: React.ReactNode; onClick: () => void }[] = [];
    if (onMatrix) btns.push({ name: 'Matrices', icon: <TbLetterM size={iconSize} />, onClick: onMatrix });
    if (onAttribute) btns.push({ name: 'Attributes', icon: <TbLetterA size={iconSize} />, onClick: onAttribute });
    if (onEdit) btns.push({ name: 'Edit', icon: <TbEdit size={iconSize} />, onClick: onEdit });
    if (onAssociate) btns.push({ name: 'Associate', icon: <TbLink size={iconSize} />, onClick: onAssociate });
    return btns;
  };

  return (
    <Flex className="absolute right-0 top-[-26px] gap-1">
      {getButtons().map(({ icon, name, onClick }) => (
        <Tooltip key={Math.random()} title={name}>
          <Button
            icon={icon}
            type="text"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          />
        </Tooltip>
      ))}
    </Flex>
  );
};
