import React from 'react';

import { DeleteOutlined, EditOutlined, LinkOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Tooltip, Flex } from 'antd';
import { filter, isEmpty, some, uniqBy } from 'lodash';

import { GraphNodeData } from '@/types/graph';
import { ICategory } from '@/types/setup';

const NodeContent = ({
  node,
  onClickAdd,
  onAssociate,
  onClickEdit,
  onClickDelete
}: {
  node: GraphNodeData;
  onClickAdd?: (item: GraphNodeData) => any; // eslint-disable-line
  onAssociate?: (item: GraphNodeData) => any; // eslint-disable-line
  onClickEdit?: (item: GraphNodeData) => any; // eslint-disable-line
  onClickDelete?: (item: GraphNodeData) => any; // eslint-disable-line
}) => (
  <Flex className="absolute -top-10 right-0 gap-2" onClick={(e) => e.stopPropagation()}>
    {onClickAdd && (
      <Tooltip color="black" title="Add Child">
        <Button
          shape="circle"
          type="text"
          icon={<PlusCircleOutlined style={{ fontSize: 26 }} />}
          onClick={() => onClickAdd(node)}
        />
      </Tooltip>
    )}
    {onClickEdit && (
      <Tooltip color="black" title="Edit Category">
        <Button
          shape="circle"
          type="text"
          icon={<EditOutlined style={{ fontSize: 26 }} />}
          onClick={() => onClickEdit(node)}
        />
      </Tooltip>
    )}
    {onAssociate && (
      <Tooltip color="black" title="Edit Category">
        <Button
          shape="circle"
          type="text"
          icon={<LinkOutlined style={{ fontSize: 26 }} />}
          onClick={() => onAssociate(node)}
        />
      </Tooltip>
    )}
    {onClickDelete && (
      <Tooltip color="black" title="Delete Category">
        <Button
          shape="circle"
          type="text"
          icon={<DeleteOutlined style={{ fontSize: 26 }} />}
          onClick={() => onClickDelete(node)}
        />
      </Tooltip>
    )}
  </Flex>
);

export const transformCategoryGraphData = (
  treeData: GraphNodeData,
  onClickAdd: (item: GraphNodeData) => any, // eslint-disable-line
  onClickEdit: (item: GraphNodeData) => any, // eslint-disable-line
  onClickDelete: (item: GraphNodeData) => any, // eslint-disable-line
  onAssociate?: (item: GraphNodeData) => any // eslint-disable-line
) => {
  const addContent = (node: GraphNodeData): GraphNodeData => {
    const children: GraphNodeData[] =
      filter(node?.children, (child) => child.attributes?.entity !== 'priceListItem')?.map((child) =>
        addContent(child)
      ) || [];

    return {
      ...node,
      children,
      content:
        node.attributes?.entity === 'category' ? (
          <NodeContent
            node={node}
            onClickAdd={
              !some(node?.children, (child) => child.attributes?.entity !== 'category') &&
              !node.attributes?.disableAdd &&
              (node.attributes.level as number) < 3 &&
              !node.data?.multiCateRoot
                ? onClickAdd
                : undefined
            }
            onAssociate={
              !some(node?.children, (child) => child.attributes?.entity === 'category') ? onAssociate : undefined
            }
            onClickEdit={!node.attributes?.disableDelete ? onClickEdit : undefined}
            onClickDelete={
              !node.attributes?.disableDelete &&
              !some(node.children, (child) => child.attributes?.entity === 'category')
                ? onClickDelete
                : undefined
            }
          />
        ) : undefined
    };
  };
  console.log('treeData', treeData);
  return addContent(treeData);
};

export const buildCategoryTree = (
  cate: ICategory,
  allCategories: ICategory[],
  allProductCategoryAsscs: any[]
): GraphNodeData => {
  const _buildTree = (category: ICategory, level: number): GraphNodeData => {
    const children = filter(
      allCategories,
      (c) =>
        c.id !== category.id &&
        ((category.rootOffering && c.rootId == category.id && c.primordial) ||
          (category.primordial && category.id == c.primordialId && c.ancestor))
    );

    const productChildren: GraphNodeData[] = [];
    if (isEmpty(children)) {
      let allproducts = filter(allProductCategoryAsscs, (pc) => pc.categoryId == category.id);
      console.log('allproducts', allproducts);
      allproducts = uniqBy(allproducts, 'productId');
      productChildren.push(
        ...allproducts.map((p) => ({
          name: p.productName,
          data: p,
          attributes: { level: 3, entity: 'product', id: p.id }
        }))
      );
    }

    return {
      name: category.name,
      data: category,
      attributes: { level, entity: 'category', id: category.id },
      children: isEmpty(children) ? productChildren : children.map((child) => _buildTree(child, level + 1))
    };
  };

  return _buildTree(cate, 1);
};
