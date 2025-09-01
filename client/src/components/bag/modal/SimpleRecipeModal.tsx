'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button, Flex, Space, theme, Tooltip } from 'antd';
import { filter, find } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { getPriceRecipeMetadata } from '@/components/common/metadata/setup';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { LineItem } from '@/contexts/bag/type';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import { useDeleteSetupObjectByIdsMutation, useGetBagByConfigIdQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { ILineItem } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IPriceRecipe } from '@/types/setup';
import { getFlatLineItems } from '@/utils/bagUtils';

import SimpleRecipeForm from './SimpleRecipeForm';

export type SimpleRecipeProps = {
  parentDetail: { id: string; isMultiDimension?: boolean; name: string; type: 'quote' | 'entitlement' };
  openRecipeModal: boolean;
  lineItem?: ILineItem | LineItem;
  onClose: () => any;
  onRefetch: () => any;
};

const SimpleRecipeModal: React.FC<SimpleRecipeProps> = ({ parentDetail, openRecipeModal, lineItem, onClose }) => {
  const { token } = theme.useToken();

  const [currentLineItem, setCurrentLineItem] = useState<any>(null);
  const [simpleRecipes, setSimpleRecipes] = useState<IPriceRecipe[]>([]);
  const [fields, setFields] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();

  const allRecipesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.priceRecipe });

  const { data: bagData, isSuccess } = useGetBagByConfigIdQuery(lineItem?.parentConfigurationId, {
    skip: !lineItem?.parentConfigurationId
  });
  const { repriceLineItems, fetching } = useCatalog();
  const [deleteRecipe, { isLoading: deletingRecipe }] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    if (allRecipesQuery.isSuccess) {
      const _filter = filter(allRecipesQuery.data, (e) => e.lineItemId === lineItem?.id);
      setSimpleRecipes(_filter);

      const flds = getPriceRecipeMetadata({})
        .filter(
          (f) =>
            f.isEditable &&
            ['name', 'pricingStrategy', 'applicationType', 'applicationValue', 'calculatedOn'].includes(
              f.name as string
            )
        )
        ?.map((f) => ({ ...f, span: 12 }));
      setFields(flds);
    }
  }, [allRecipesQuery, lineItem]);

  useEffect(() => {
    if (isSuccess) {
      const _lineItems = getFlatLineItems({ bagData, isMDQ: parentDetail?.isMultiDimension || false });
      const foundLI = find(_lineItems, (e) => e?.id === lineItem?.id);
      setCurrentLineItem(foundLI);
    }
  }, [bagData, lineItem, parentDetail, isSuccess]);

  const handleCloseModal = () => {
    onClose?.();
  };

  const handleRefetch = async () => {
    const lineItems = getFlatLineItems({ bagData, isMDQ: parentDetail?.isMultiDimension || false });
    await allRecipesQuery.refetch();
    await repriceLineItems({ lineItems, currencyIsoCode: currentLineItem?.currencyIsoCode });
    setModalState(undefined);
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({
      mode,
      data: {
        recipe: id ? find(allRecipesQuery.data, (item) => item.id === id) : undefined,
        currentLineItem,
        parentId: parentDetail.id
      }
    });
  };

  const handleConfirmDelete = async () => {
    const response = await deleteRecipe({
      pathName: `${ApiPathNames.Setup.priceRecipe}`,
      payload: [modalState?.data?.recipe?.id]
    });
    dispatchResponseMessage({ response, entity: 'Price Recipe', name: 'Price Recipe', type: 'delete' });
    handleRefetch();
    handleCloseModal();
  };

  return (
    <Modal
      maskClosable={false}
      open={!!openRecipeModal}
      title="Adjustments"
      onCancel={handleCloseModal}
      footer={null}
      width="75%"
    >
      {(allRecipesQuery.isFetching || fetching) && <Loading />}
      {(modalState?.mode === Mode.Create || modalState?.mode === Mode.Edit) && parentDetail && (
        <SimpleRecipeForm
          parentDetail={parentDetail}
          modalState={modalState}
          onClose={() => setModalState(undefined)}
          onRefetch={handleRefetch}
        />
      )}
      {modalState?.mode === Mode.Delete && (
        <ModalConfirm
          key="confirm-delete-recipe"
          loading={deletingRecipe}
          type="Delete"
          open={modalState?.mode === Mode.Delete}
          name={modalState?.data?.name}
          entity="Recipe"
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div className="mt-4">
        <Flex className="justify-between">
          <Space size="middle">
            <Title>Associated Recipes</Title>
            <Tooltip title="Refresh Adjustments">
              <ReloadOutlined
                className="text-sm mr-2"
                onClick={allRecipesQuery.refetch}
                style={{ color: token.colorPrimaryActive }}
              />
            </Tooltip>
          </Space>
          <div>
            <Button icon={<PlusOutlined />} onClick={() => handleOpenModal(Mode.Create, undefined)}>
              Add
            </Button>
          </div>
        </Flex>
        <div className="h-full mt-2 overflow-hidden">
          <Table
            loading={allRecipesQuery.isLoading}
            table={{
              rowData: simpleRecipes,
              columnDefs: mapTableColumns({
                fields: fields,
                onEdit: (id: string) => handleOpenModal(Mode.Edit, id),
                onDelete: (id: string) => handleOpenModal(Mode.Delete, id)
              })
            }}
          />
        </div>
      </div>
    </Modal>
  );
};

export default SimpleRecipeModal;
