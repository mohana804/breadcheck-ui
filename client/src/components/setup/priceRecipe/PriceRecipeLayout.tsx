'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import PageHeading from '@/components/common/page/PageHeading';
import PermissionGuard from '@/components/guards/PermissionGuard';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteSetupObjectByIdsMutation } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IPriceRecipe } from '@/types/setup';

import PriceRecipeModalForm from './PriceRecipeForm';

type Props = {
  mode?: Mode;
  children: React.ReactNode;
  breadcrumb?: ItemType[];
  detailName?: string;
  priceRecipe?: IPriceRecipe;

  onBack?: () => any;
  onClickEdit?: () => any;
  onCloseModal: () => any;
  onClickDelete?: () => any;
};

const PriceRecipeLayout: React.FC<Props> = ({ children, ...props }) => {
  const {
    mode: modeProp,
    breadcrumb,
    detailName,
    priceRecipe,
    onBack,
    onClickEdit,
    onCloseModal,
    onClickDelete
  } = props;

  const [mode, setMode] = useState<Mode>();

  const [deleteRecipe] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    setMode(modeProp);
  }, [modeProp]);

  const handleCloseModal = () => {
    setMode(undefined);
    onCloseModal();
  };

  const handleAddPriceRecipe = () => {
    setMode(Mode.Create);
  };

  // const handleSubmit = async (payload: any) => {
  //   const pathName = ApiPathNames.Setup.priceRecipe;
  //   const response: any = await upsertRecipe({ pathName, payload });
  //   dispatchResponseMessage({ response, entity: 'Price Recipe', name: payload?.name });
  //   await dispatch(setupAPI.endpoints.getAllSetupObjects.initiate({ pathName }, { forceRefetch: true }));
  //   handleCloseModal();
  // };

  const handleConfirmDelete = async () => {
    const deletePayload = {
      payload: [priceRecipe?.id],
      pathName: ApiPathNames.Setup.priceRecipe,
      getAllPathName: ApiPathNames.Setup.priceRecipe
    };
    // console.log({deletePayload});
    const response = await deleteRecipe(deletePayload);
    dispatchResponseMessage({ response, entity: 'Price Recipe', type: 'delete', name: priceRecipe?.name });

    handleCloseModal();
    if (onBack) onBack();
  };

  return (
    <>
      {mode && (
        <PriceRecipeModalForm
          editedData={mode === Mode.Create ? null : priceRecipe}
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          onClose={handleCloseModal}
          // onSubmit={handleSubmit}
        />
      )}

      {mode === Mode.Delete && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={priceRecipe?.name}
          entity="Price Recipe"
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div style={{ height: '100%' }}>
        <PermissionGuard entityName={EntityNames.Setup.priceRecipe}>
          <PageHeading
            breadcrumb={breadcrumb}
            entityName={EntityNames.Setup.priceRecipe}
            primaryButton={{
              icon: <PlusOutlined />,
              name: 'Price Recipe'
            }}
            title={detailName || 'Price Recipe'}
            onClickDelete={onClickDelete}
            onClickEdit={onClickEdit}
            onClickPrimary={handleAddPriceRecipe}
          />
          <div style={{ height: `calc(100% - ${breadcrumb ? '73px' : '52px'})` }}>{children}</div>
        </PermissionGuard>
      </div>
    </>
  );
};

export default PriceRecipeLayout;
