import React from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { startCase } from 'lodash';

import { MetabenchRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteMetabenchObjectsMutation } from '@/redux/actions';
import { Mode } from '@/types/modal';

import CurrencyFormModal from './currency/CurrencyFormModal';
import ExchangeRateFormModal from './currencyExchangeRate/ExchangeRateFormModal';
import SelectionMetadataModal from './selectionMetadata/SelectionMetadataModal';
import StandardModalForm from './standard/StandardModalForm';
import ModalConfirm from '../common/modal/ModalConfirm';
import { CommonPageHeadingProps } from '../common/page/CommonPageHeading';
import CommonPageLayout from '../common/page/CommonPageLayout';

type Props = {
  error: any;
  children: React.ReactNode;
  modalState?: { mode: Mode; data?: any; entity: MetabenchRenderType };
  headingProps: CommonPageHeadingProps;
  onReload: () => any;
  onCloseModal: () => any;
  onAddMetabenchEntity?: () => any;

  pathName: string;
  getAllPathName: string;
};

const MetabenchLayout: React.FC<Props> = ({
  error,
  pathName,
  children,
  onReload,
  modalState,
  onCloseModal,
  headingProps,
  onAddMetabenchEntity
}) => {
  const [deleteMetabenchObject, { isLoading: deletingMetabenchObject }] = useDeleteMetabenchObjectsMutation();

  const handleConfirmDelete = async () => {
    if (modalState) {
      let response: any = await deleteMetabenchObject({ requestBody: [modalState.data?.id], pathName });

      dispatchResponseMessage({
        response,
        entity: startCase(modalState.entity),
        name: modalState.data.name,
        type: 'delete'
      });
      onCloseModal();
      onReload();
      headingProps.onBack?.();
    }
  };

  const commonProps = (entity: MetabenchRenderType) => ({
    mode: modalState?.mode as Mode,
    open: !!modalState && modalState.mode !== Mode.Delete && modalState.entity === entity,
    onClose: onCloseModal,
    editedData: modalState?.data,
    onReload: onReload
  });

  const getModalConfirmName: () => string = () => {
    if (modalState?.entity == MetabenchRenderType.Currency) return modalState?.data?.currencyIsoCode;
    else if (modalState?.entity == MetabenchRenderType.CurrencyExchangeRate)
      return `${modalState.data?.baseCurrencyIsoCode}-${modalState.data?.targetCurrencyIsoCode}`;
    return modalState?.data?.name || 'Unknown';
  };

  return (
    <CommonPageLayout
      error={error}
      headingProps={{
        ...(onAddMetabenchEntity
          ? {
              buttons: [
                <Button
                  key="addCrmEntityButton"
                  size="large"
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={onAddMetabenchEntity}
                >
                  {startCase(headingProps.entityName)}
                </Button>
              ]
            }
          : {}),
        ...headingProps
      }}
      modals={[
        <CurrencyFormModal key={'modal-confirm-delete-crm-entity'} {...commonProps(MetabenchRenderType.Currency)} />,
        <ExchangeRateFormModal
          key={'modal-exchange-rate'}
          {...commonProps(MetabenchRenderType.CurrencyExchangeRate)}
        />,
        <SelectionMetadataModal
          key="selection-metadata-modal"
          {...commonProps(MetabenchRenderType.SelectionMetadata)}
        />,
        <StandardModalForm key="standard-modal" {...commonProps(MetabenchRenderType.Standard)} />,
        <ModalConfirm
          key={'modal-confirm-delete-metabench-entity'}
          type="Delete"
          open={modalState?.mode === Mode.Delete}
          name={getModalConfirmName()}
          entity={modalState?.entity || MetabenchRenderType.Currency}
          onCancel={onCloseModal}
          onConfirm={handleConfirmDelete}
          loading={deletingMetabenchObject}
        />
      ]}
    >
      {children}
    </CommonPageLayout>
  );
};

export default MetabenchLayout;
