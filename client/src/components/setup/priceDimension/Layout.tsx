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

import PriceDimensionFormModal from './FormModal';

type Props = {
  mode?: Mode;
  children: React.ReactNode;
  editedData: any;
  breadcrumb?: ItemType[];
  detailName?: string;

  onBack?: () => any;
  onClickEdit?: () => any;
  onCloseModal: () => any;
  onClickDelete?: () => any;
  onRefetchData?: () => any;
};

const PriceDimensionLayout: React.FC<Props> = ({ children, ...props }) => {
  const {
    mode: modeProp,
    editedData,
    breadcrumb,
    detailName,
    onBack,
    onClickEdit,
    onCloseModal,
    onClickDelete
  } = props;

  const [mode, setMode] = useState<Mode>();
  const [deleteDim] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    setMode(modeProp);
  }, [modeProp]);

  const handleCloseModal = () => {
    setMode(undefined);
    onCloseModal();
  };

  const handleAddDimension = () => {
    setMode(Mode.Create);
  };

  // const handleSubmit = async () => {
  //   if (onCloseModal) onCloseModal();
  // };

  const handleConfirmDelete = async () => {
    const response = await deleteDim({
      payload: [editedData?.id],
      pathName: ApiPathNames.Setup.dimension,
      getAllPathName: `${ApiPathNames.Setup.dimension}/all`
    });
    dispatchResponseMessage({ response, entity: 'Price Dimension', name: editedData?.name, type: 'delete' });
    if (onCloseModal) onCloseModal();
    if (onBack) onBack();
  };

  return (
    <>
      {!!mode && (
        <PriceDimensionFormModal
          mode={mode}
          open={!!(mode && mode !== Mode.Delete)}
          editedData={mode === Mode.Create ? null : editedData}
          onClose={handleCloseModal}
        />
      )}

      {editedData && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={editedData.name}
          entity={'Price Dimension'}
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div style={{ overflow: 'hidden', height: '100%' }}>
        <PermissionGuard entityName={EntityNames.Setup.dimension}>
          <PageHeading
            breadcrumb={breadcrumb}
            entityName={EntityNames.Setup.dimension}
            primaryButton={{
              icon: <PlusOutlined />,
              name: ' Price Dimension '
            }}
            title={detailName || 'Price Dimension'}
            onClickPrimary={handleAddDimension}
            onClickEdit={onClickEdit}
            onClickDelete={onClickDelete}
          />
          <div style={{ height: `calc(100% - ${breadcrumb ? '120px' : '65px'})` }}>{children}</div>
        </PermissionGuard>
      </div>
    </>
  );
};

export default PriceDimensionLayout;
