import React, { useEffect } from 'react';

import { FormInstance } from 'antd';
import { map } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetAllTagsQuery, useUpsertCategoryMutation } from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { ICategory } from '@/types/setup';
import { isKvTagsEmpty, mapFormTags, mapKvTags, mapToFormKvTags } from '@/utils/tag';

type Props = {
  form: FormInstance;
  open: boolean;
  mode?: Mode;
  metadata: IMetadata[];
  nodeAction?: 'add' | 'delete';
  editedData?: ICategory;
  parentNodeData: any;
  onCancel: () => any;
  onRefetch: () => any;
  onSuccess?: (cate: any) => any; // eslint-disable-line no-unused-vars
  listView?: boolean;
};

const CategoryFormModal: React.FC<Props> = ({
  form,
  open,
  mode,
  metadata,
  nodeAction,
  editedData,
  parentNodeData,
  onCancel,
  onRefetch,
  onSuccess,
  listView = false
}) => {
  const allTagsQuery = useGetAllTagsQuery(true);
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const [upsertCategory, { isLoading: upsertingCate }] = useUpsertCategoryMutation();
  // const [deleteProductById, { isLoading: deletingProds }] = useDeleteProductCategoryAsscByIdMutation();
  // const [upsertProductCategoryAssc, { isLoading: upsertingProds }] = useUpsertProductCategoryAsscMutation();

  const setFormValues = (data: ICategory) => {
    const tags = map(editedData?.tags, (e) => e?.name);
    const kvTags = !isKvTagsEmpty(form.getFieldValue('kvTags'))
      ? form.getFieldValue('kvTags')
      : mapToFormKvTags(editedData?.kvTags);
    form.setFieldsValue({
      ...data,
      isActive: data?.isActive ?? true,
      isSearchable: data?.isActive ?? true,
      tags,
      kvTags
    });
  };

  useEffect(() => {
    if (mode === Mode.Edit && editedData && nodeAction !== 'add') {
      setFormValues(editedData);
    } else {
      form.setFieldsValue({
        isActive: true,
        isSearchable: true,
        kvTags: [{ customKey: [], customValues: [] }]
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, form, mode, open]);

  const handleSubmit = async (values: any) => {
    let payload = {
      ...(mode == Mode.Edit && nodeAction !== 'add' ? editedData : {}),
      ...values,
      tags: mapFormTags(allTagsQuery?.data, values?.tags),
      kvTags: mapKvTags(allKvTagsQuery?.data?.content, values.kvTags)
    };
    console.log({ mode });
    if (mode === Mode.Create) {
      payload = {
        ancestor: false,
        primordial: false,
        rootOffering: true,
        ...payload
      };
    } else if (mode === Mode.Edit && parentNodeData) {
      const parentNode: ICategory = parentNodeData?.data || parentNodeData;

      payload = {
        ...(nodeAction && nodeAction === 'add'
          ? {
              newParent: false,
              isNewCategory: true,
              rootOffering: false,
              parentCategory: parentNode,
              rootId: parentNode.rootOffering ? parentNode.id : parentNode.rootId,
              ancestor: parentNode.primordial || false,
              primordial: parentNode.rootOffering,
              primordialId: parentNode.primordial ? parentNode.id : null
            }
          : parentNodeData || editedData),
        ...payload
      };
    }

    const response: any = await upsertCategory(payload);

    const upsertSuccess = dispatchResponseMessage({ response, entity: 'Category', name: payload?.name });
    if (upsertSuccess) {
      if (nodeAction === 'add' || parentNodeData?.rootId) {
        handleRefetch();
      }

      onSuccess?.({ ...response.data?.data });
      handleCancel();
    }
  };

  const handleRefetch = () => {
    onRefetch();
  };

  const handleCancel = () => {
    onCancel();
  };

  return (
    <ModalForm
      zIndex={30000}
      open={open}
      title={generateModalTitle(
        nodeAction == 'add'
          ? ['Category', `Creation (Child of ${parentNodeData?.data?.name || parentNodeData.name})`]
          : ['Category', mode === Mode.Create ? 'Creation' : `Edit ${editedData?.name}`]
      )}
      width={mode == Mode.Create ? 900 : 700}
      mask={mode == Mode.Create}
      style={{ left: mode == Mode.Create || listView ? undefined : '15%' }}
      form={form}
      mode={nodeAction == 'add' ? Mode.Create : mode}
      fields={metadata}
      onCancel={onCancel}
      onSubmit={handleSubmit}
      submitting={upsertingCate}
    >
      {upsertingCate && <Loading />}
      {/* <Form form={form} fields={metadata} hideBtns onFinish={handleSubmit} />

      <Title className="mt-3 mb-2">Associated Products</Title>
      {!some(parentNodeData?.children, (child: GraphNodeData) => child.data.type === 'Category') ||
      nodeAction === 'add' ? (
        <div style={{ width: '100%' }} className="h-[455px]">
          <AssociateProducts
            quote={quote}
            accountId={accountId}
            selectedNode={parentNodeData || editedData}
            refetchTrigger={refetchTrigger}
            selectedProducts={selectedProducts}
            setSelectedProducts={setSelectedProducts}
            setOriginalProducts={setOriginalProducts}
            includeCustomerBundle={includeCustomerBundle}
          />
        </div>
      ) : (
        <Text level={2} mark>
          Products cannot be associated as sub-categories are already there.
        </Text>
      )} */}
    </ModalForm>
  );
};

export default CategoryFormModal;
