'use client';
import React from 'react';

import { find } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { ConfirmModal, DetailRenderer, Table } from '@/components/common2';
import { getWalletMetadata, getWalletTransactionMetadata } from '@/components/crm/wallet/wallet.metadata';
import { Wallet, WalletTransaction } from '@/components/crm/wallet/wallet.type';
import WalletModal from '@/components/crm/wallet/WalletModal';
import WalletTransactionModal from '@/components/crm/wallet/WalletTransactionModal';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteCrmObjectMutation,
  useGetAllCrmObjectsQuery,
  useGetCrmObjectQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';

export type WalletDetailProps = { params: Params };
const WalletDetail: React.FC<WalletDetailProps> = ({ params }) => {
  const router = useRouter();

  // STATES
  const [modalState, setModalState] = React.useState<{
    entity: 'wallets' | 'wallet-transactions';
    data?: Wallet | WalletTransaction;
    type: 'delete' | 'save';
  }>();

  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const walletQuery = useGetCrmObjectQuery(
    { pathName: `${ApiPathNames.Crm.wallets}/${params.walletId}` },
    { skip: !params.walletId }
  );
  const accountsQuery = useGetAllCrmObjectsQuery({ type: 'accounts', page: 0, size: 999 });
  const walletTransactionsQuery = useGetCrmObjectQuery(
    { pathName: `${ApiPathNames.Crm.wallet_transactions_by_walletId}/${walletQuery.data?.id}` },
    { skip: !walletQuery.data }
  );
  const [deleteCrm] = useDeleteCrmObjectMutation();

  // EFFECTS
  // METHODS

  const closeModal = () => {
    setModalState(undefined);
  };

  const deleteEntity = async () => {
    if (!modalState || !modalState.data) return;
    const response: any = await deleteCrm({ pathName: `${modalState.entity}/${modalState.data.id}` });
    dispatchResponseMessage({ response, entity: modalState.entity, type: 'delete' });
    if (modalState.entity === 'wallets') router.back();
    closeModal();
  };

  return (
    <CommonPageLayout
      headingProps={{
        title: 'Wallet Detail',
        onBack: router.back,
        iconButtons: (cc) => [
          cc.onEdit(() => setModalState({ type: 'save', entity: 'wallets' })),
          cc.onDelete(() => setModalState({ type: 'delete', entity: 'wallets', data: walletQuery.data }))
        ]
      }}
    >
      <ConfirmModal
        open={modalState?.type === 'delete'}
        action={`delete this ${modalState?.entity}`}
        onOk={deleteEntity}
        onCancel={closeModal}
      />
      <WalletModal
        open={modalState?.type !== 'delete' && modalState?.entity === 'wallets'}
        wallet={walletQuery.data}
        account={find(accountsQuery.data?.data, { id: walletQuery.data?.accountId })}
        onCancel={closeModal}
        onSuccess={walletQuery.refetch}
      />
      <WalletTransactionModal
        open={modalState?.type !== 'delete' && modalState?.entity === 'wallet-transactions'}
        wallet={params.data}
        onCancel={closeModal}
        onSuccess={walletTransactionsQuery.refetch}
        walletTransaction={modalState?.data as WalletTransaction}
      />

      <Title className="mb-3" level={4}>
        Details
      </Title>
      <DetailRenderer span={8} data={walletQuery.data ?? {}} metadata={getWalletMetadata({ uoms: uomsQuery.data })} />

      <Title className="mb-3 mt-4" level={4}>
        Transactions
      </Title>
      <Table
        large
        rowData={walletTransactionsQuery.data}
        loading={walletTransactionsQuery.isFetching}
        metadata={{
          metadata: getWalletTransactionMetadata({ uoms: uomsQuery.data ?? [] }),
          rowActions: (cc) => [
            cc.edit((data) => setModalState({ entity: 'wallet-transactions', type: 'save', data })),
            cc.delete((data) => setModalState({ entity: 'wallet-transactions', type: 'delete', data }))
          ]
        }}
        customBar={{
          right: (cc) => [
            cc.add({
              children: 'Wallet transaction',
              onClick: () => setModalState({ entity: 'wallet-transactions', type: 'save' })
            })
          ]
        }}
      />
    </CommonPageLayout>
  );
};

export default WalletDetail;
