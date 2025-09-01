import React from 'react';

import { ICellRendererParams } from 'ag-grid-community';

import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useDeleteCrmObjectMutation, useGetCrmObjectQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { IAccount } from '@/types/crm/account';

import { ConfirmModal, Table } from '../common2';
import { getWalletMetadata, getWalletTransactionMetadata } from './wallet/wallet.metadata';
import { Wallet, WalletTransaction } from './wallet/wallet.type';
import WalletModal from './wallet/WalletModal';
import WalletTransactionModal from './wallet/WalletTransactionModal';

export type AccountWalletProps = {
  account: IAccount;
};
export const AccountWallet: React.FC<AccountWalletProps> = ({ account }) => {
  // STATES
  const [walletModal, setWalletModal] = React.useState<Wallet | boolean>(false);
  const [deletedWallet, setDeletedWallet] = React.useState<Wallet>();

  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const walletsQuey = useGetCrmObjectQuery({ pathName: `${ApiPathNames.Crm.wallets_by_accountId}/${account.id}` });
  const [deleteCrm] = useDeleteCrmObjectMutation();

  // EFFECTS
  // METHODS
  const deleteWallet = async () => {
    if (!deletedWallet) return;
    const response: any = await deleteCrm({ pathName: `${ApiPathNames.Crm.wallets}/${deletedWallet.id}` });
    dispatchResponseMessage({ response, entity: 'wallet', type: 'delete' });
    closeConfirmModal();
  };

  const closeConfirmModal = () => {
    setDeletedWallet(undefined);
  };

  return (
    <React.Fragment>
      <ConfirmModal open={!!deletedWallet} action="delete" onOk={deleteWallet} onCancel={closeConfirmModal} />

      <WalletModal
        open={!!walletModal}
        account={account}
        wallet={typeof walletModal === 'boolean' ? undefined : walletModal}
        onCancel={() => setWalletModal(false)}
        onSuccess={walletsQuey.refetch}
      />

      <Table
        large
        loading={walletsQuey.isFetching}
        rowData={walletsQuey.data}
        metadata={{
          metadata: getWalletMetadata({ uoms: uomsQuery.data ?? [] }),
          rowActions: (cc) => [cc.edit(setWalletModal), cc.delete(setDeletedWallet)]
        }}
        customBar={{
          right: (cc) => [cc.add({ type: 'primary', children: 'Add Wallet', onClick: () => setWalletModal(true) })]
        }}
        masterDetail
        detailCellRenderer={WalletTransactionTable}
        suppressRowHoverHighlight
      />
    </React.Fragment>
  );
};

const WalletTransactionTable: React.FC<ICellRendererParams> = (params) => {
  // STATES
  const [walletTransactionModal, setWalletTransactionModal] = React.useState<WalletTransaction | boolean>(false);

  const [deletedTransaction, setDeletedTransaction] = React.useState<WalletTransaction>();

  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const walletTransactionsQuery = useGetCrmObjectQuery({
    pathName: `${ApiPathNames.Crm.wallet_transactions_by_walletId}/${params.data.id}`
  });
  const [deleteCrm] = useDeleteCrmObjectMutation();

  // METHODS

  const deleteTransaction = async () => {
    if (!deletedTransaction) return;
    const response: any = await deleteCrm({ pathName: `${ApiPathNames.Crm.wallets}/${deletedTransaction.id}` });
    dispatchResponseMessage({ response, entity: 'wallet', type: 'delete' });
    closeConfirmModal();
  };

  const closeConfirmModal = () => {
    setDeletedTransaction(undefined);
  };

  return (
    <div className="p-6 bg-neutral-50">
      <ConfirmModal open={!!deletedTransaction} action="delete" onOk={deleteTransaction} onCancel={closeConfirmModal} />
      <WalletTransactionModal
        open={!!walletTransactionModal}
        wallet={params.data}
        onCancel={() => setWalletTransactionModal(false)}
        onSuccess={walletTransactionsQuery.refetch}
        walletTransaction={typeof walletTransactionModal === 'boolean' ? undefined : walletTransactionModal}
      />

      <Table
        rowData={walletTransactionsQuery.data}
        loading={walletTransactionsQuery.isFetching}
        metadata={{
          metadata: getWalletTransactionMetadata({ uoms: uomsQuery.data ?? [] }),
          rowActions: (cc) => [cc.edit(setWalletTransactionModal), cc.delete(setDeletedTransaction)]
        }}
        customBar={{
          right: (cc) => [cc.add({ children: 'Wallet transaction', onClick: () => setWalletTransactionModal(true) })]
        }}
      />
    </div>
  );
};
