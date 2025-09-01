'use client';
import React, { useEffect, useState } from 'react';

import { Button } from 'antd';
import { isEmpty } from 'lodash';
import { useRouter } from 'next/navigation';

import InlineEditModal from '@/components/clm/contract/InlineEditModal';
import PreviewFileModal from '@/components/clm/contract/PreviewFileModal';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import { CommonPageHeadingProps } from '@/components/common/page/CommonPageHeading';
import CommonPageLayout, { CommonPageLayoutProps } from '@/components/common/page/CommonPageLayout';
import { LabelNames } from '@/constants/app';
import { QuoteRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetContractAndQuoteActions } from '@/hooks/useContractAndQuoteActions';
import { useDeleteQuoteMutation, useGetQuoteLineItemByQuoteIdQuery } from '@/redux/actions';
import { IQuote } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';

import { getQuoteActionByStatus } from './helper';
import QuoteFormModal from './modal/QuoteFormModal';

type Props = {
  error?: any;
  quote?: IQuote;
  entilData?: any;
  agreements?: any[]; // Added to pass docRows
  children: React.ReactNode;
  modalState?: { entity?: QuoteRenderType; mode: Mode; data?: any };
  headingProps: CommonPageHeadingProps;
  layoutProps?: Omit<CommonPageLayoutProps, 'children'>;
  onCloseModal: () => any;
  onRefetchData?: () => any;
};

const QuoteLayout: React.FC<Props> = ({ children, ...props }) => {
  const router = useRouter();
  const { actions: quoteActions } = useGetContractAndQuoteActions('quote');

  const { error, quote, entilData, agreements, modalState, headingProps, layoutProps, onCloseModal, onRefetchData } =
    props;

  const [headerAction, setHeaderAction] = useState<{ actionKey: string; hasPrimary: boolean; label: string }>();
  const [deleteQuote, { isLoading: deletingQuote }] = useDeleteQuoteMutation();

  const quoteLineItemsQuery = useGetQuoteLineItemByQuoteIdQuery(quote?.id, {
    skip: !quote?.id
  });

  // Debugging: Log query status and data
  // console.log('QuoteLayout - QuoteLineItemsQuery Status:', {
  //   quoteId: quote?.id,
  //   isLoading: quoteLineItemsQuery.isLoading,
  //   isSuccess: quoteLineItemsQuery.isSuccess,
  //   isError: quoteLineItemsQuery.isError,
  //   error: quoteLineItemsQuery.error,
  //   data: quoteLineItemsQuery?.data
  // });

  const hasLineItems = quoteLineItemsQuery?.isSuccess && !isEmpty(quoteLineItemsQuery?.data);

  // Debugging: Log hasLineItems
  // console.log('QuoteLayout - Has Line Items:', hasLineItems, 'Quote Status:', quote?.status);

  useEffect(() => {
    if (quote && quote.status) {
      const action = getQuoteActionByStatus(quote.status);
      setHeaderAction(action);
      // console.log('QuoteLayout - Quote Status:', quote.status, 'Header Action:', action);
    }
  }, [quote]);

  const handleConfirmDelete = async () => {
    if (modalState) {
      const response: any = await deleteQuote(modalState.data?.id);
      dispatchResponseMessage({ response, entity: LabelNames.offer_quote, type: 'delete', name: modalState.data.name });
      onRefetchData?.();
      onCloseModal();
      headingProps.onBack?.();
    }
  };

  const handleQuoteActions = async () => {
    if (headerAction && quote) {
      await quoteActions[headerAction.actionKey as keyof typeof quoteActions](quote);
      onRefetchData?.();
    }
  };

  // ✅ Final logic to disable Generate Contract when status is "Accepted" and no line items
  const isButtonDisabled = () => {
    if (!headerAction || !quote) {
      // console.log('QuoteLayout - Button disabled: No headerAction or quote');
      return true;
    }

    const actionKey = headerAction.actionKey?.toLowerCase();
    const status = quote.status?.toLowerCase();

    if (actionKey === 'generatecontract' && status === 'accepted' && !hasLineItems) {
      // console.log('QuoteLayout - Button disabled: Accepted quote with no line items');
      return true;
    }

    // console.log('QuoteLayout - Button disabled check: hasPrimary =', headerAction.hasPrimary);
    return !headerAction.hasPrimary;
  };

  return (
    <CommonPageLayout
      error={error}
      {...layoutProps}
      headingProps={{
        ...headingProps,
        buttons: [
          <>
            {headerAction && (
              <Button size="large" disabled={isButtonDisabled()} onClick={handleQuoteActions}>
                {headerAction.label}
              </Button>
            )}
          </>,
          <>
            {!isEmpty(entilData) && (
              <Button
                size="large"
                disabled={!hasLineItems}
                onClick={() => router.replace(`/dashboard/revenueEntitlement/${entilData?.[0]?.id}`)}
              >
                Go To Entitlement
              </Button>
            )}
          </>,
          ...(headingProps?.buttons || [])
        ]
      }}
      modals={[
        <QuoteFormModal
          key={'Quote-modal'}
          mode={modalState?.mode}
          editedData={modalState?.data}
          // open={!!(modalState && modalState.mode !== Mode.Delete)}
          onClose={onCloseModal}
          onRefetchData={onRefetchData}
          open={
            modalState?.mode === Mode.Create ||
            (modalState?.mode === Mode.Edit &&
              modalState?.entity !== QuoteRenderType.Preview &&
              modalState?.entity !== QuoteRenderType.InlineEdit)
          }
        />,
        <ModalConfirm
          key={'Modal-confirm-delete-quote'}
          type="Delete"
          open={modalState?.mode === Mode.Delete && modalState.data}
          name={modalState?.data?.name}
          loading={deletingQuote}
          entity={LabelNames.offer_quote}
          onCancel={onCloseModal}
          onConfirm={handleConfirmDelete}
        />,
        <InlineEditModal
          key={'Modal-inline-edit'}
          editedData={modalState?.data}
          open={modalState?.entity === QuoteRenderType.InlineEdit}
          onClose={() => {
            if (modalState?.data?.url) {
              URL.revokeObjectURL(modalState.data.url);
            }
            onCloseModal();
          }}
          onRefetchData={onRefetchData}
          agreements={agreements} // Use agreements prop instead of docRows
        />,
        <PreviewFileModal
          key={'Modal-preview-file'}
          editedData={modalState?.data}
          open={modalState?.entity === QuoteRenderType.Preview}
          onClose={() => {
            if (modalState?.data?.url) {
              URL.revokeObjectURL(modalState.data.url);
            }
            onCloseModal();
          }}
          onRefetchData={onRefetchData}
        />
      ]}
    >
      {children}
    </CommonPageLayout>
  );
};

export default QuoteLayout;
