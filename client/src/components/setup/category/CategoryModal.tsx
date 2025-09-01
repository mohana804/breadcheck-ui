import React, { useEffect, useState } from 'react';

import { ReloadOutlined } from '@ant-design/icons';
import { Form as AntForm, Button, Flex, theme } from 'antd';
import { each, filter, map } from 'lodash';

import Graph from '@/components/common/graph/Graph';
import { getCategoryMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import Modal from '@/components/custom/Modal';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteSetupObjectByIdMutation,
  useGetAllProductCategoryAsscsQuery,
  useGetAllSetupObjectsQuery,
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { IMetadata } from '@/types/common';
import { IQuote } from '@/types/cpq/quote';
import { GraphNodeData } from '@/types/graph';
import { Mode } from '@/types/modal';
import { ICategory } from '@/types/setup/category';

import AssociateProducts from './AssociateProducts';
import CategoryFormModal from './CategoryFormModal';
import { buildCategoryTree, transformCategoryGraphData } from './helper';

type Props = {
  editedData?: ICategory;
  mode?: Mode;
  open: boolean;
  quote?: IQuote;
  catalog?: any;
  accountId?: string;
  includeCustomerBundle?: boolean;
  onClose: () => any;
  onBack?: () => any;
  // eslint-disable-next-line no-unused-vars
  onSubmitSuccess?: (category: any) => any;
};

// const dateFields: string[] = [];

const CategoryModal: React.FC<Props> = ({ ...props }) => {
  const { token } = theme.useToken();
  const { catalog, editedData, quote, mode, open, accountId, onClose, onSubmitSuccess, includeCustomerBundle } = props;

  const [treeData, setTreeData] = useState<GraphNodeData>();
  const [nodeAction, setNodeAction] = useState<'add' | 'delete'>();
  const [selectedNode, setSelectedNode] = useState<any>();
  const [updateEditedData, setUpdateEditedData] = useState<ICategory | undefined>(editedData);
  const [openEditModal, setOpenEditModal] = useState<boolean>(false);
  // const [originalProducts, setOriginalProducts] = useState<IProduct[]>([]);
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [categoryAssociate, setCategoryAssociate] = useState<any>();

  const [form] = AntForm.useForm<any>();
  const currentKVTags = AntForm.useWatch('kvTags', form);

  const entityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.category, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: mode === undefined }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: mode === undefined });
  const allCategoriesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.category });
  const allTagsQuery = useGetAllTagsQuery(true);
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allProductCategoryAsscsQuery = useGetAllProductCategoryAsscsQuery(true);
  const [deleteCategory, { isLoading: deletingCate }] = useDeleteSetupObjectByIdMutation();

  useEffect(() => {
    if (allCategoriesQuery.data && updateEditedData) {
      // console.log({ catalogProducts, editedData });
      let prodTree = buildCategoryTree(updateEditedData, allCategoriesQuery.data, allProductCategoryAsscsQuery.data);

      // console.log(prodTree);

      let transformedTree: GraphNodeData = transformCategoryGraphData(
        prodTree,
        handleAddCategory,
        handleEditCategory,
        handleDeleteCategory,
        (node) => setCategoryAssociate(node.data)
      );

      setTreeData(transformedTree);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allCategoriesQuery, updateEditedData, allProductCategoryAsscsQuery]);

  useEffect(() => {
    if (selectedNode?.id) {
      const data = allCategoriesQuery?.data.find((item: ICategory) => item.id === selectedNode.id);
      setUpdateEditedData(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNode, allCategoriesQuery]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      let editFields = [];
      const tagOptions = allTagsQuery?.data;
      const kvKeyOptions = allKvTagsQuery.data?.content;
      const kvValuesOptions: any = {};
      each(kvKeyOptions, (option) => {
        kvValuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });
      const metadata = getCategoryMetadata({
        entityDef: entityDefQuery?.data,
        tagOptions,
        kvKeyOptions,
        kvValuesOptions
      });
      editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
  }, [
    mode,
    form,
    editedData,
    allTagsQuery,
    currentKVTags,
    allKvTagsQuery,
    entityDefQuery,
    selectOptionsQuery,
    includeCustomerBundle
  ]);

  const handleAddCategory = (node: GraphNodeData) => {
    form.resetFields();
    // form.setFieldsValue({ isActive: true, isSearchable: true });
    setFormItems((prev) => map(prev, (field) => field));
    setNodeAction('add');
    setOpenEditModal(true);
    setSelectedNode({ ...node.data, children: node.children });
  };

  const handleDeleteCategory = (node: GraphNodeData) => {
    setNodeAction('delete');
    setSelectedNode({ ...node.data, children: node.children });
  };

  const handleEditCategory = (node: GraphNodeData) => {
    const data = node.data?.data || node.data;
    setNodeAction(undefined);
    setSelectedNode({ ...data, children: node.children });
    setOpenEditModal(true);
  };

  const handleDeleteNode = async () => {
    const response = await deleteCategory({
      id: selectedNode?.id,
      pathName: ApiPathNames.Setup.category,
      getAllPathName: ApiPathNames.Setup.category
    });
    dispatchResponseMessage({
      response,
      entity: 'Category',
      name: selectedNode.name ?? selectedNode.data.name,
      type: 'delete'
    });

    setNodeAction(undefined);
    if (selectedNode.data?.rootId || selectedNode?.rootId) handleClose();
    else handleRefetch();
  };

  const handleRefetch = () => {
    allCategoriesQuery.refetch();
    allProductCategoryAsscsQuery.refetch();
  };

  const handleClose = () => {
    if (openEditModal) {
      setOpenEditModal(false);
      form.resetFields();
    } else {
      onClose();
      if (selectedNode) setSelectedNode(undefined);
      if (nodeAction) setNodeAction(undefined);
      setTreeData(undefined);
      setOpenEditModal(false);
    }
  };

  return (
    <>
      <Modal
        width={1200}
        open={open && mode == Mode.Edit}
        title={generateModalTitle(['Category', mode === Mode.Create ? 'Creation' : `Edit ${updateEditedData?.name}`])}
        onCancel={handleClose}
        footer={null}
      >
        {/* {isRefetchData && <Loading />} */}
        <div className="w-full" style={{ height: 'calc(100vh - 190px)' }}>
          {mode === Mode.Edit && (
            <>
              <Flex align="center" justify="space-between" className="mb-2">
                <Title className="mb-2">Tree</Title>
                <Button icon={<ReloadOutlined />} onClick={handleRefetch}>
                  Refresh
                </Button>
              </Flex>
              <div
                className="mt-2 relative"
                style={{
                  border: `1px dashed ${token.colorPrimaryBorder}`,
                  background: token.colorBgBase,
                  height: 'calc(100% - 45px)'
                }}
              >
                <Graph
                  loading={allCategoriesQuery.isFetching}
                  treeData={treeData}
                  nodeSize={{ x: 300, y: 300 }}
                  separation={{ siblings: 1.8, nonSiblings: 1.8 }}
                />

                {categoryAssociate && (
                  <div
                    style={{ background: token.colorBgBase, height: 'calc(100% - 20px)' }}
                    className="absolute top-1/2 right-0 -translate-y-1/2 w-[860px] shadow-lg p-3"
                  >
                    <AssociateProducts
                      catalog={catalog}
                      quote={quote}
                      category={categoryAssociate.data || categoryAssociate}
                      onCancel={() => setCategoryAssociate(undefined)}
                      onRefetch={handleRefetch}
                      accountId={accountId}
                      includeCustomerBundle={includeCustomerBundle}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </Modal>
      <ModalConfirm
        type="Delete"
        open={selectedNode && nodeAction === 'delete'}
        name={selectedNode?.data?.name}
        entity={'Category'}
        loading={deletingCate}
        onCancel={() => setNodeAction(undefined)}
        onConfirm={handleDeleteNode}
      />

      <CategoryFormModal
        form={form}
        mode={mode}
        open={openEditModal || (open && mode == Mode.Create)}
        onCancel={handleClose}
        metadata={formItems}
        onSuccess={(cate: any) => {
          setUpdateEditedData(cate);
          onSubmitSuccess?.(cate);
          allKvTagsQuery.refetch();
        }}
        editedData={updateEditedData}
        nodeAction={nodeAction}
        onRefetch={handleRefetch}
        parentNodeData={selectedNode}
      />
    </>
  );
};

export default CategoryModal;
