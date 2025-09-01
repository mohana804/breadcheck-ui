'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import PageHeading from '@/components/common/page/PageHeading';
import PermissionGuard from '@/components/guards/PermissionGuard';
import { EntityNames } from '@/constants/entity';
import { useDeleteApprovalProcessByIdMutation } from '@/redux/actions';
import { Mode } from '@/types/modal';

import ApprovalProcessModalForm from './ApprovalModalForm';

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

const ApprovalLayout: React.FC<Props> = ({ children, ...props }) => {
  const [deleteReq] = useDeleteApprovalProcessByIdMutation();
  const {
    mode: modeProp,
    editedData,
    breadcrumb,
    detailName,
    onBack,
    onClickEdit,
    onCloseModal,
    onClickDelete,
    onRefetchData
  } = props;

  const [mode, setMode] = useState<Mode>();
  const [approval, setApproval] = useState<any>(null);

  useEffect(() => {
    if (editedData) {
      setApproval(editedData);
    }
  }, [editedData]);

  useEffect(() => {
    setMode(modeProp);
  }, [modeProp]);

  const handleCloseModal = () => {
    setMode(undefined);
    onCloseModal();
  };

  const handleAddApproval = () => {
    setMode(Mode.Create);
    setApproval(null);
  };

  const handleConfirmDelete = async () => {
    await deleteReq(editedData.id);
    handleCloseModal();
    if (onBack) onBack();
    if (onRefetchData) onRefetchData();
  };

  return (
    <>
      <ApprovalProcessModalForm
        open={!!(mode && mode !== Mode.Delete)}
        onClose={handleCloseModal}
        mode={mode}
        editedData={mode === Mode.Edit ? editedData : undefined}
      />

      {approval && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={approval.name}
          entity={'approval'}
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div style={{ overflow: 'hidden', height: '100%' }}>
        <PermissionGuard entityName={EntityNames.Setup.approvalProcess}>
          <PageHeading
            breadcrumb={breadcrumb}
            entityName={EntityNames.Setup.approvalProcess}
            primaryButton={{
              icon: <PlusOutlined />,
              name: 'Approval'
            }}
            title={detailName || 'Approval Process'}
            onClickPrimary={handleAddApproval}
            onClickEdit={onClickEdit}
            onClickDelete={onClickDelete}
          />
          <div style={{ height: `calc(100% - ${breadcrumb ? '140px' : '65px'})` }}>{children}</div>
        </PermissionGuard>
      </div>
    </>
  );
};

export default ApprovalLayout;
