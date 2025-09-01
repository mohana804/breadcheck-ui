'use client';
import React, { useEffect, useState } from 'react';

import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import PageHeading from '@/components/common/page/PageHeading';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteSetupObjectByIdsMutation, useUpsertSetupObjectMutation } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IPriceProfile, PriceProfileMode } from '@/types/setup';

import CreatePriceProfileModalForm from './CreatePriceProfileModalForm';
import StepsModalForm from './StepsModalForm';
import ViewPriceNodeModal from './ViewPriceNodeModal';
import ViewScopeModal from './ViewScopeModal';

type IHeadingButton = {
  icon?: React.ReactNode;
  name: React.ReactNode;
  disable?: boolean;
};

type Props = {
  desc?: any;
  mode?: Mode;
  editedData?: any;
  getNodes?: any;
  setNodes?: any;
  onAddNode?: any;
  formType?: PriceProfileMode;
  children: React.ReactNode;
  breadcrumb?: ItemType[];
  detailName?: string;
  priceProfile?: IPriceProfile;
  outlineButton?: IHeadingButton;
  primaryButton?: IHeadingButton;
  resetButton?: IHeadingButton;
  onBack?: () => any;
  onCloseModal: () => any;
  onClickOutline?: () => any;
  onClickPrimary?: () => any;
  onClickReset?: () => any;
};

const PriceProfileLayout: React.FC<Props> = ({ children, ...props }) => {
  const {
    desc,
    mode: modeProp,
    getNodes,
    setNodes,
    onAddNode,
    editedData,
    formType,
    breadcrumb,
    detailName,
    priceProfile,
    primaryButton,
    outlineButton,
    resetButton,
    onBack,
    onCloseModal,
    onClickOutline,
    onClickPrimary,
    onClickReset
  } = props;

  const [mode, setMode] = useState<Mode>();

  const [upsertProfile] = useUpsertSetupObjectMutation();
  const [deleteProfile] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    setMode(modeProp);
  }, [modeProp]);

  const handleCloseModal = () => {
    setMode(undefined);
    onCloseModal();
  };

  const editNode = (values: Object) => {
    return getNodes?.().map((nd: any) => {
      if (nd.id === editedData.id) {
        nd.data = {
          ...nd.data,
          ...values
        };
      }
      return nd;
    });
  };

  const handleStepsSubmit = async (fields: any) => {
    // console.log({ fields });
    setNodes?.(editNode(fields));
    onAddNode?.(editedData);
    dispatchResponseMessage({
      response: '',
      entity: 'Price Profile',
      messageType: 'info',
      name: '',
      infoMessage: <>Submit success!</>
    });
    // dispatch(setIsSaved(false));
    handleCloseModal();
  };

  const handleSubmit = async (payload: any) => {
    const response: any = await upsertProfile({
      getByIdPathName: ApiPathNames.Setup.priceProfile,
      getAllPathName: ApiPathNames.Setup.priceProfile,
      pathName: ApiPathNames.Setup.priceProfile,
      payload
    });
    dispatchResponseMessage({ response, entity: 'Price Profile', name: payload?.name });
    handleCloseModal();
  };

  // const editNodeTrigger = (values: Object) => {
  //   return getNodes?.().map((nd: any) => {
  //     if (nd.data.typeNode === 'StartEvent' && nd.id === editedData.id && editedData.data.typeNode === 'StartEvent') {
  //       nd.data = {
  //         ...nd.data,
  //         ...values,
  //         provider: 'AKKA'
  //       };
  //     }
  //     return nd;
  //   });
  // };

  // const handleTriggerSubmit = async (fields: any) => {
  //   setNodes?.(editNodeTrigger({ ...fields }));
  //   dispatch(setIsSaved(false));
  //   handleCloseModal();
  // };

  const handleConfirmDelete = async () => {
    const response = await deleteProfile({
      payload: [priceProfile?.id],
      pathName: ApiPathNames.Setup.priceProfile,
      getAllPathName: ApiPathNames.Setup.priceProfile
    });
    dispatchResponseMessage({ response, entity: 'Price Profile', type: 'delete', name: priceProfile?.name });

    handleCloseModal();
    if (onBack) onBack();
  };

  return (
    <>
      {mode === Mode.Create && (
        <CreatePriceProfileModalForm
          editedData={priceProfile}
          mode={mode}
          open={!!mode}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
        />
      )}

      {mode === Mode.View && formType === PriceProfileMode.Scope && (
        <ViewScopeModal priceProfile={priceProfile} open={!!mode} onClose={onCloseModal} />
      )}

      {mode === Mode.View && formType === PriceProfileMode.PriceNode && (
        <ViewPriceNodeModal editedData={editedData} priceProfile={priceProfile} open={!!mode} onClose={onCloseModal} />
      )}

      {mode === Mode.Edit && formType === PriceProfileMode.Scope && (
        <CreatePriceProfileModalForm
          editedData={priceProfile}
          mode={mode}
          open={!!mode}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
        />
      )}

      {mode === Mode.Edit && formType === PriceProfileMode.PriceNode && (
        <StepsModalForm
          priceProfile={priceProfile}
          editedData={editedData}
          mode={mode}
          open={!!mode}
          onClose={handleCloseModal}
          onSubmit={handleStepsSubmit}
        />
      )}

      {mode === Mode.Delete && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={priceProfile?.name}
          entity="Price Profile"
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div style={{ overflow: 'hidden', height: '100%' }}>
        {/* <PermissionGuard entityName={EntityNames.Setup.priceProfile}> */}
        <PageHeading
          onBack={onBack}
          breadcrumb={breadcrumb}
          entityName={EntityNames.Setup.priceProfile}
          outlineButton={outlineButton}
          primaryButton={primaryButton}
          resetButton={resetButton}
          title={detailName || 'Price Profile'}
          onClickOutline={onClickOutline}
          onClickPrimary={onClickPrimary}
          onClickReset={onClickReset}
          desc={desc}
        />
        <div style={{ height: `calc(100% - ${breadcrumb ? '68px' : '48px'})` }}>{children}</div>
        {/* </PermissionGuard> */}
      </div>
    </>
  );
};

export default PriceProfileLayout;
