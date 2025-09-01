import React, { useEffect, useState } from 'react';

import { Form as AntForm, Flex, theme } from 'antd';
import { filter, isEmpty, map } from 'lodash';

import Graph from '@/components/common/graph/Graph';
import { getCategoryMetadata } from '@/components/common/metadata/setup';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import Empty from '@/components/custom/Empty';
import { Text } from '@/components/custom/Typography';
import AssociateProducts from '@/components/setup/category/AssociateProducts';
import CategoryFormModal from '@/components/setup/category/CategoryFormModal';
import { transformCategoryGraphData } from '@/components/setup/category/helper';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import { useDeleteSetupObjectByIdMutation, useGetAllTagsQuery, useGetMetabenchObjByNameQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { IQuote } from '@/types/cpq/quote';
import { GraphNodeData } from '@/types/graph';
import { Mode } from '@/types/modal';
import { mapCategoryTree } from '@/utils/commonUtils';

import { mapCatalogViewTreeNode } from '../../helper';
import { CollapsibleSidebar, LeftSideItem } from '../CatalogProductsList';

type CategoryModalState = {
  mode: Mode;
  data?: any;
  parentData?: any;
  action?: 'add' | 'delete';
};
type Props = {
  quote?: IQuote;
  // eslint-disable-next-line no-unused-vars
  onSubmitSuccess: (category: any) => any;
  customerCatalogs: any[];
  onRefetchCustomerCatalogs: () => any;
  onDeleteNewAssociatedCategories?: (id: any) => any; // eslint-disable-line
};
const ChartView: React.FC<Props> = ({
  quote,
  onSubmitSuccess,
  customerCatalogs,
  onRefetchCustomerCatalogs,
  onDeleteNewAssociatedCategories
}) => {
  const { token } = theme.useToken();
  const [categoryForm] = AntForm.useForm();
  const { bagData, setConfigedLineItem, setConfigedProduct, setConfigedFeatureX, addProdsToBag } = useCatalog();

  const allTagsQuery = useGetAllTagsQuery(true);
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.category,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  // const [refetchCategory] = useRefreshCategoryAssociationsMutation();
  const [deleteCategory, { isLoading: deletingCate }] = useDeleteSetupObjectByIdMutation();

  const [treeData, setTreeData] = useState<GraphNodeData>();
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [selectedRootIndex, setSelectedRootIndex] = useState(0);
  const [categoryModalState, setCategoryModalState] = useState<CategoryModalState>();
  const [categoryAssociate, setCategoryAssociate] = useState<any>();

  useEffect(() => {
    if (!isEmpty(customerCatalogs)) {
      const categoryData = customerCatalogs[selectedRootIndex];
      let categoryTree: GraphNodeData | undefined;
      if (categoryData && categoryData.isNewCategory) {
        // const rootId = categoryData.isRootOffering ? categoryData.id : categoryData.rootId;
        // categoryTree = {};

        // // Find Primordial/Ancestor 's tree from root tree
        // if (categoryData.isPrimordial) {
        //   categoryTree = find(categoryTree?.children, (child) => child.data.id == categoryData.id);
        // } else if (categoryData.isAncestor) {
        //   const primordialTree = find(categoryTree?.children, (child) => child.data.id == categoryData.primordialId);
        //   categoryTree = find(primordialTree?.children, (child) => child.data.id == categoryData.id);
        // }

        // Dont have categoryTree in catalogProducts
        if (!categoryTree) {
          categoryTree = mapCategoryTree({
            ...categoryData,
            title: categoryData.name,
            type: 'category',
            data: { ...categoryData },
            child: map(categoryData.associatedProducts, (prod) => ({ ...prod, data: prod, type: 'product' }))
          });
        }
      } else {
        categoryTree = mapCategoryTree(customerCatalogs[selectedRootIndex]);
      }

      const categoryEditTree = transformCategoryGraphData(
        categoryTree ?? {
          name: categoryData.name,
          data: categoryData,
          attributes: { level: 1, entity: 'category', id: categoryData.id },
          children: []
        },
        handleAddCategory,
        handleEditCategory,
        handleDeleteCategory,
        (node) => setCategoryAssociate(node.data)
      );
      const addToBagTree = mapCatalogViewTreeNode({
        treeData: categoryEditTree,
        bagItems: bagData?.bagItems || [],
        addProdsToBag,
        setConfigedLineItem,
        setConfigedProduct,
        setConfigedFeatureX
      });
      // console.log({ addToBagTree });
      setTreeData(addToBagTree);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRootIndex, customerCatalogs]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      let editFields = [];
      const tagOptions = allTagsQuery?.data;
      const metadata = getCategoryMetadata({
        entityDef: entityDefQuery?.data,
        tagOptions
      });

      editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
  }, [entityDefQuery, categoryModalState, allTagsQuery]);

  const handleAddCategory = (node: GraphNodeData) => {
    const data = node.data?.data || node.data;
    setCategoryModalState({ mode: Mode.Edit, action: 'add', parentData: data });
    setFormItems((prev) => map(prev, (field) => field));
  };

  const handleDeleteCategory = (node: GraphNodeData) => {
    setCategoryModalState({
      mode: Mode.Edit,
      action: 'delete',
      parentData: { ...node.data, children: node.children },
      data: { ...node.data, children: node.children }
    });
  };

  const handleEditCategory = (node: GraphNodeData) => {
    const data = node.data?.data || node.data;
    setCategoryModalState({
      mode: Mode.Edit,
      data: { ...data, children: node.children },
      parentData: { ...data, children: node.children }
    });
  };

  const handleConfirmDelete = async () => {
    if (categoryModalState) {
      if (categoryModalState.data?.isNewCategory) {
        onDeleteNewAssociatedCategories?.(categoryModalState.data?.id);
        setSelectedRootIndex(0);
        setCategoryModalState(undefined);
      } else {
        const response = await deleteCategory({
          id: categoryModalState.data?.id,
          pathName: ApiPathNames.Setup.category,
          getAllPathName: ApiPathNames.Setup.category
        });
        dispatchResponseMessage({
          response,
          entity: 'Category',
          name: categoryModalState.data.name,
          type: 'delete'
        });
      }
    }
  };

  const handleCancel = () => {
    setCategoryModalState(undefined);
    onRefetchCustomerCatalogs();
    categoryForm.resetFields();
  };

  const handleRefetch = () => {
    // refetch();
    // refetchOrgPls();
  };
  return (
    <>
      {isEmpty(customerCatalogs) ? (
        <Flex className="size-full items-center justify-center">
          <Empty />
        </Flex>
      ) : (
        <Flex gap={32} className="size-full overflow-hidden">
          <CollapsibleSidebar>
            {customerCatalogs.map((cc, index) => (
              <LeftSideItem
                key={cc.title}
                onClick={() => setSelectedRootIndex(index)}
                style={{ backgroundColor: selectedRootIndex === index ? token.colorPrimaryBg : undefined }}
              >
                <Text level={2}>{cc.title}</Text>
              </LeftSideItem>
            ))}
          </CollapsibleSidebar>
          <div className="relative h-full flex-1">
            <Graph
              loading={false}
              treeData={treeData}
              nodeSize={{ x: 350, y: 300 }}
              separation={{ siblings: 1.8, nonSiblings: 1.8 }}
            />

            {categoryAssociate && (
              <div
                style={{ background: token.colorBgBase, height: 'calc(100% - 20px)' }}
                className="absolute top-1/2 right-0 -translate-y-1/2 w-[700px] shadow-lg p-3"
              >
                <AssociateProducts
                  quote={quote}
                  category={categoryAssociate.data || categoryAssociate}
                  onCancel={() => setCategoryAssociate(undefined)}
                  onRefetch={handleRefetch}
                  includeCustomerBundle={true}
                />
              </div>
            )}
          </div>

          <ModalConfirm
            type="Delete"
            open={!!categoryModalState && categoryModalState.action === 'delete'}
            name={categoryModalState?.data?.name}
            entity={'Category'}
            loading={deletingCate}
            onCancel={handleCancel}
            onConfirm={handleConfirmDelete}
          />
          <CategoryFormModal
            form={categoryForm}
            mode={categoryModalState?.mode}
            open={!!categoryModalState && categoryModalState.action !== 'delete'}
            onCancel={handleCancel}
            metadata={formItems}
            onSuccess={onSubmitSuccess}
            editedData={categoryModalState?.data}
            nodeAction={categoryModalState?.action}
            onRefetch={handleRefetch}
            parentNodeData={categoryModalState?.parentData}
          />
        </Flex>
      )}
    </>
  );
};

export default ChartView;
